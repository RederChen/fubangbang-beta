from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from src.core.exceptions import AppError
from src.models.forum import ForumPost
from src.models.product import Product
from src.models.report import ContentReport
from src.models.user import User
from src.schemas.report import ReportRead, ReportWrite
from src.models.moderation import ReportDecision, ModerationTarget
from src.services.visibility import ensure_visible


def target_model(kind):
    return Product if kind == "PRODUCT" else ForumPost


def read_report(db: Session, report: ContentReport, exists=None) -> ReportRead:
    # SET NULL tombstones survive deletion and cannot point at a reused SQLite ID.
    exists = report.product_id is not None if report.target_type == "PRODUCT" else report.guide_id is not None
    decision = db.get(ReportDecision, report.id)
    live = ModerationTarget.product_id if report.target_type == "PRODUCT" else ModerationTarget.guide_id
    hidden = exists and db.scalar(select(ModerationTarget.hidden).where(live == report.target_id)) is True
    return ReportRead(
        id=report.id, target_type=report.target_type, target_id=report.target_id,
        target_title=report.target_title, target_exists=exists, reason=report.reason,
        description=report.description, status=decision.decision if decision else report.status, created_at=report.created_at,
        processing_note=decision.note if decision else None, reviewed_at=decision.reviewed_at if decision else None,
        target_hidden=bool(hidden),
    )


def submit_report(db: Session, user: User, payload: ReportWrite):
    model = target_model(payload.target_type)
    owner = model.seller_id if payload.target_type == "PRODUCT" else model.author_id
    target = db.execute(select(model.id, model.title, owner).where(model.id == payload.target_id).with_for_update()).first()
    if target is None:
        raise AppError(404, "举报对象不存在或已删除")
    if target[2] == user.id:
        raise AppError(400, "不能举报自己发布的内容，请使用编辑或删除功能")
    live_column = ContentReport.product_id if payload.target_type == "PRODUCT" else ContentReport.guide_id
    query = select(ContentReport).where(
        ContentReport.reporter_id == user.id,
        live_column == payload.target_id,
    )
    existing = db.scalar(query)
    if existing:
        return existing, False
    ensure_visible(db, payload.target_type, payload.target_id)
    report = ContentReport(reporter_id=user.id, target_type=payload.target_type,
                           target_id=payload.target_id, target_title=target[1],
                           product_id=payload.target_id if payload.target_type == "PRODUCT" else None,
                           guide_id=payload.target_id if payload.target_type == "GUIDE" else None,
                           reason=payload.reason, description=payload.description, status="PENDING")
    db.add(report)
    try:
        db.flush()
        ensure_visible(db, payload.target_type, payload.target_id)
        db.commit()
    except IntegrityError:
        # Concurrent double-clicks converge on the original durable receipt.
        db.rollback()
        existing = db.scalar(query)
        if existing is None:
            raise
        return existing, False
    db.refresh(report)
    return report, True


def own_report(db: Session, user: User, report_id: int) -> ContentReport:
    report = db.scalar(select(ContentReport).where(ContentReport.id == report_id, ContentReport.reporter_id == user.id))
    if report is None:
        raise AppError(404, "举报记录不存在")
    return report


def list_own_reports(db: Session, user: User, page: int, page_size: int):
    condition = ContentReport.reporter_id == user.id
    total = db.scalar(select(func.count()).select_from(ContentReport).where(condition))
    rows = db.scalars(select(ContentReport).where(condition).order_by(ContentReport.created_at.desc(), ContentReport.id.desc())
                      .offset((page - 1) * page_size).limit(page_size)).all()
    return {"items": [read_report(db, row) for row in rows],
            "total": total, "page": page, "page_size": page_size}
