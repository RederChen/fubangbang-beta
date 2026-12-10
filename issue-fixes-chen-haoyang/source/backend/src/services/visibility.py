"""Shared visibility rule used by all public content and interaction paths."""
from sqlalchemy import exists, select

from src.core.exceptions import AppError
from src.models.moderation import ModerationTarget


def visible(kind, column):
    live = ModerationTarget.product_id if kind == "PRODUCT" else ModerationTarget.guide_id
    return ~exists(select(ModerationTarget.id).where(live == column, ModerationTarget.hidden.is_(True)))


def ensure_visible(db, kind, target_id):
    live = ModerationTarget.product_id if kind == "PRODUCT" else ModerationTarget.guide_id
    if db.scalar(select(ModerationTarget.id).where(live == target_id, ModerationTarget.hidden.is_(True))) is not None:
        raise AppError(404, "内容已下架，暂不可访问")
