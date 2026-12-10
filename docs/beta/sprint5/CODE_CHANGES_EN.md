# Beta Sprint 5 — Code Changes and Corrective Review

| Issue | Change | Team responsibility |
| --- | --- | --- |
| #18 | Reviewer allow-list, protected decisions, private feedback and notifications | Chen Jiayuan main feature/integration; Chen Haoyang corrective review/materials |
| #19 | Shared visibility, reversible restoration, duplicate/stale/concurrent safety and audit | Corrective-review scope coordinated by Chen Haoyang |
| #20 | Additive backup, regressions, source/export checks and local role setup | Chen Junjie test records; main integration support |

Actual code authorship and automation retain their original identities. This document is prepared material, not proof that a member has already made a Sprint 5 upload.

## 1. Server-only administrator authorization

```python
def get_admin_user(user: CurrentUser) -> User:
    from src.config.settings import settings
    if user.id not in settings.admin_id_set:
        raise AppError(403, "仅平台管理员可以访问举报审核")
    return user


AdminUser = Annotated[User, Depends(get_admin_user)]
```

## 2. Atomic, retry-safe review

```python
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
```

## 3. Shared visibility guard

```python
def visible(kind, column):
    live = ModerationTarget.product_id if kind == "PRODUCT" else ModerationTarget.guide_id
    return ~exists(select(ModerationTarget.id).where(live == column, ModerationTarget.hidden.is_(True)))


def ensure_visible(db, kind, target_id):
    live = ModerationTarget.product_id if kind == "PRODUCT" else ModerationTarget.guide_id
    if db.scalar(select(ModerationTarget.id).where(live == target_id, ModerationTarget.hidden.is_(True))) is not None:
        raise AppError(404, "内容已下架，暂不可访问")
```

## 4. Reversible restoration and UUID retry claim

```python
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
```

## 5. Authenticated database counters

```python
@router.get("/me/stats")
def get_my_stats(current_user: CurrentUser, db: DatabaseSession):
    return success(dict(
        published_count=db.scalar(select(func.count()).select_from(Product).where(Product.seller_id == current_user.id, visible("PRODUCT", Product.id))),
        favorites_count=db.scalar(select(func.count()).select_from(Favorite).join(Product, Favorite.product_id == Product.id).where(Favorite.user_id == current_user.id, visible("PRODUCT", Product.id))),
        post_count=db.scalar(select(func.count()).select_from(ForumPost).where(ForumPost.author_id == current_user.id, visible("GUIDE", ForumPost.id))),
        order_count=db.scalar(select(func.count()).select_from(TransactionRequest).where(
            or_(TransactionRequest.buyer_id == current_user.id, TransactionRequest.seller_id == current_user.id),
            TransactionRequest.status == TransactionStatus.COMPLETED)),
    ))
```

The administrator page uses real native form controls, locks in-flight writes, retains failed input and preserves list filters/page. Old report rows retain PENDING; their current result is read from the additive decision table. Moderation does not rewrite the original product transaction status. Local role configuration writes only the allow-list in private backend/.env, with no shared password.
