"""Authenticated review with immutable decisions, optimistic state and safe retries."""
from sqlalchemy import func, select, update

from src.core.exceptions import AppError
from src.models.forum import ForumPost
from src.models.product import Product
from src.models.report import ContentReport
from src.models.user import User
from src.models.moderation import ModerationTarget, ReportDecision, ModerationAudit
from src.services.activity_service import insert_once, notify
from src.services.report_service import read_report


def live_column(kind):
    return ModerationTarget.product_id if kind == "PRODUCT" else ModerationTarget.guide_id


def report_target(db, report, lock=False):
    key = report.product_id if report.target_type == "PRODUCT" else report.guide_id
    model = Product if report.target_type == "PRODUCT" else ForumPost
    query = select(model).where(model.id == key)
    return db.scalar(query.with_for_update() if lock else query) if key is not None else None


def state_for(db, report, target, create=False):
    if target is None:
        return None
    column = live_column(report.target_type)
    if create:
        insert_once(db, ModerationTarget, dict(target_type=report.target_type, target_id=target.id,
            target_title=target.title, product_id=target.id if report.target_type == "PRODUCT" else None,
            guide_id=target.id if report.target_type == "GUIDE" else None, hidden=False, version=0), [column.key])
    return db.scalar(select(ModerationTarget).where(column == target.id).execution_options(populate_existing=True))


def get_report(db, report_id):
    report = db.get(ContentReport, report_id)
    if report is None:
        raise AppError(404, "举报记录不存在")
    return report


def admin_read(db, report):
    data = read_report(db, report).model_dump()
    target = report_target(db, report)
    state = state_for(db, report, target)
    decision = db.get(ReportDecision, report.id)
    reporter = db.get(User, report.reporter_id)
    owner_id = (target.seller_id if report.target_type == "PRODUCT" else target.author_id) if target else None
    audit_filter = [ModerationAudit.report_id == report.id]
    if state:
        from sqlalchemy import or_
        audit_filter = [or_(ModerationAudit.report_id == report.id, ModerationAudit.moderation_id == state.id)]
    audit = db.scalars(select(ModerationAudit).where(*audit_filter).order_by(ModerationAudit.id.desc())).all()
    data.update(reporter_id=report.reporter_id, reporter_name=reporter.username if reporter else "已注销用户",
        reviewer_name=decision.reviewer_name if decision else None,
        action=decision.action if decision else None,
        moderation_id=state.id if state else None, target_version=state.version if state else 0,
        owner_id=owner_id,
        current_content=dict(title=target.title, text=target.description if report.target_type == "PRODUCT" else target.content,
                             image_url=target.image_url, image_urls=[image.url for image in target.images] or ([target.image_url] if target.image_url else [])) if target else None,
        audit=[dict(id=a.id, report_id=a.report_id, moderation_id=a.moderation_id, actor_name=a.actor_name,
                    action=a.action, note=a.note, hidden_before=a.hidden_before, hidden_after=a.hidden_after,
                    version_before=a.version_before, version_after=a.version_after, created_at=a.created_at) for a in audit])
    return data


def list_reports(db, status, kind, page, page_size):
    filters = []
    if status == "PENDING":
        filters.append(~select(ReportDecision.report_id).where(ReportDecision.report_id == ContentReport.id).exists())
    elif status:
        filters.append(select(ReportDecision.report_id).where(ReportDecision.report_id == ContentReport.id,
                                                            ReportDecision.decision == status).exists())
    if kind:
        filters.append(ContentReport.target_type == kind)
    total = db.scalar(select(func.count()).select_from(ContentReport).where(*filters))
    reports = db.scalars(select(ContentReport).where(*filters).order_by(ContentReport.created_at.desc(), ContentReport.id.desc())
                         .offset((page-1)*page_size).limit(page_size)).all()
    return dict(items=[read_report(db, report) for report in reports], total=total, page=page, page_size=page_size)


def replay_review(db, report, reviewer, payload):
    saved = db.get(ReportDecision, report.id, populate_existing=True)
    if saved and (saved.reviewer_id, saved.decision, saved.action, saved.note) == (reviewer.id, payload.decision, payload.action, payload.note):
        return dict(created=False, report=admin_read(db, report))
    raise AppError(409, "该举报已由其他操作处理，请刷新记录")


def review_report(db, report_id, reviewer, payload):
    report = get_report(db, report_id)
    target = report_target(db, report, lock=True)
    owner_id = (target.seller_id if report.target_type == "PRODUCT" else target.author_id) if target else None
    if reviewer.id in {report.reporter_id, owner_id}:
        raise AppError(403, "不能审核自己提交或涉及自己内容的举报，请交由其他管理员")
    if db.get(ReportDecision, report.id):
        return replay_review(db, report, reviewer, payload)
    if target is None and payload.action == "HIDE":
        raise AppError(404, "原内容已删除，可填写说明后选择仅记录处理结果")
    # A primary-key claim serializes even SQLite reviewers; rollback also removes
    # the claim if any subsequent content/version check fails.
    if db.get_bind().dialect.name == "postgresql":
        from sqlalchemy.dialects.postgresql import insert
    else:
        from sqlalchemy.dialects.sqlite import insert
    claimed = db.execute(insert(ReportDecision).values(report_id=report.id, reviewer_id=reviewer.id,
        reviewer_name=reviewer.username, decision=payload.decision, action=payload.action, note=payload.note)
        .on_conflict_do_nothing(index_elements=["report_id"]).returning(ReportDecision.report_id)).scalar_one_or_none()
    if claimed is None:
        return replay_review(db, report, reviewer, payload)
    # SQLite obtains its writer lock at the claim; re-read live foreign keys so
    # a deletion/ID reuse that won the race cannot attach to a replacement.
    db.refresh(report)
    target = report_target(db, report, lock=True)
    if target is None and payload.action == "HIDE":
        db.rollback()
        raise AppError(404, "原内容已删除，可填写说明后选择仅记录处理结果")
    state = state_for(db, report, target, create=True)
    before = state.hidden if state else False
    version = state.version if state else 0
    after = before or payload.action == "HIDE"
    if version != payload.expected_version:
        db.rollback()
        raise AppError(409, "内容状态已变化，请刷新后重新审核")
    if state:
        changed = db.execute(update(ModerationTarget).where(ModerationTarget.id == state.id,
            ModerationTarget.version == version).values(hidden=after, version=version+1),
            execution_options={"synchronize_session": False})
        if changed.rowcount != 1:
            db.rollback()
            raise AppError(409, "内容状态已变化，请刷新后重新审核")
    db.add(ModerationAudit(request_key=f"review:{report.id}", report_id=report.id,
        moderation_id=state.id if state else None, actor_id=reviewer.id, actor_name=reviewer.username,
        action=payload.decision+"_"+payload.action, note=payload.note, hidden_before=before,
        hidden_after=after, version_before=version, version_after=version+1 if state else 0))
    label = "举报成立" if payload.decision == "UPHELD" else "举报已驳回"
    notify(db, recipient_id=report.reporter_id, actor_id=reviewer.id, event_key=f"review:{report.id}",
        kind="report_review", message=f"你提交的举报 #{report.id} 已处理：{label}，请查看处理说明",
        target_type="report", target_id=report.id)
    db.commit()
    db.expire_all()
    return dict(created=True, report=admin_read(db, get_report(db, report_id)))


def restore_target(db, moderation_id, reviewer, payload):
    key = "restore:"+str(payload.request_id)
    existing = db.scalar(select(ModerationAudit).where(ModerationAudit.request_key == key))
    if existing:
        if (existing.moderation_id, existing.actor_id, existing.note, existing.version_before) != (moderation_id, reviewer.id, payload.note, payload.expected_version):
            raise AppError(409, "恢复请求编号已使用，请刷新后重试")
        return dict(created=False, audit_id=existing.id)
    state = db.get(ModerationTarget, moderation_id)
    if state is None:
        raise AppError(404, "内容审核记录不存在")
    live_id = state.product_id if state.target_type == "PRODUCT" else state.guide_id
    model = Product if state.target_type == "PRODUCT" else ForumPost
    target = db.scalar(select(model).where(model.id == live_id).with_for_update()) if live_id is not None else None
    if target is None:
        raise AppError(404, "原内容已删除，不能恢复")
    owner = target.seller_id if state.target_type == "PRODUCT" else target.author_id
    if owner == reviewer.id:
        raise AppError(403, "不能恢复自己被下架的内容，请交由其他管理员")
    claimed = insert_once(db, ModerationAudit, dict(request_key=key, moderation_id=state.id,
        actor_id=reviewer.id, actor_name=reviewer.username, action="RESTORE", note=payload.note,
        hidden_before=True, hidden_after=False, version_before=payload.expected_version,
        version_after=payload.expected_version+1), ["request_key"])
    if not claimed:
        return restore_target(db, moderation_id, reviewer, payload)
    db.refresh(state)
    live_id = state.product_id if state.target_type == "PRODUCT" else state.guide_id
    if live_id is None or db.scalar(select(model.id).where(model.id == live_id)) is None:
        db.rollback()
        raise AppError(404, "原内容已删除，不能恢复")
    changed = db.execute(update(ModerationTarget).where(ModerationTarget.id == state.id,
        ModerationTarget.version == payload.expected_version, ModerationTarget.hidden.is_(True))
        .values(hidden=False, version=payload.expected_version+1), execution_options={"synchronize_session": False})
    if changed.rowcount != 1:
        db.rollback()
        raise AppError(409, "内容状态已变化或已恢复，请刷新记录")
    db.commit()
    audit = db.scalar(select(ModerationAudit).where(ModerationAudit.request_key == key))
    return dict(created=True, audit_id=audit.id)
