"""Additive review, visibility and immutable audit records; legacy rows stay intact."""
from datetime import datetime

from sqlalchemy import Boolean, CheckConstraint, DateTime, ForeignKey, String, Text, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column

from src.database.base import Base


class ModerationTarget(Base):
    __tablename__ = "moderation_targets"
    __table_args__ = (
        UniqueConstraint("product_id", name="uq_moderation_product"),
        UniqueConstraint("guide_id", name="uq_moderation_guide"),
        CheckConstraint("version >= 0", name="ck_moderation_version"),
    )
    id: Mapped[int] = mapped_column(primary_key=True)
    target_type: Mapped[str] = mapped_column(String(7))
    target_id: Mapped[int] = mapped_column()
    target_title: Mapped[str] = mapped_column(String(120))
    product_id: Mapped[int | None] = mapped_column(ForeignKey("products.id", ondelete="SET NULL"), nullable=True)
    guide_id: Mapped[int | None] = mapped_column(ForeignKey("forum_posts.id", ondelete="SET NULL"), nullable=True)
    hidden: Mapped[bool] = mapped_column(Boolean, default=False)
    version: Mapped[int] = mapped_column(default=0)


class ReportDecision(Base):
    __tablename__ = "report_decisions"
    __table_args__ = (
        CheckConstraint("decision IN ('UPHELD', 'DISMISSED')", name="ck_review_decision"),
        CheckConstraint("action IN ('KEEP', 'HIDE')", name="ck_review_action"),
    )
    report_id: Mapped[int] = mapped_column(ForeignKey("content_reports.id", ondelete="CASCADE"), primary_key=True)
    reviewer_id: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    reviewer_name: Mapped[str] = mapped_column(String(50))
    decision: Mapped[str] = mapped_column(String(20))
    action: Mapped[str] = mapped_column(String(10))
    note: Mapped[str] = mapped_column(Text)
    reviewed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class ModerationAudit(Base):
    __tablename__ = "moderation_audit"
    id: Mapped[int] = mapped_column(primary_key=True)
    request_key: Mapped[str] = mapped_column(String(60), unique=True)
    report_id: Mapped[int | None] = mapped_column(ForeignKey("content_reports.id", ondelete="SET NULL"), nullable=True)
    moderation_id: Mapped[int | None] = mapped_column(ForeignKey("moderation_targets.id", ondelete="SET NULL"), nullable=True)
    actor_id: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    actor_name: Mapped[str] = mapped_column(String(50))
    action: Mapped[str] = mapped_column(String(20))
    note: Mapped[str] = mapped_column(Text)
    hidden_before: Mapped[bool] = mapped_column(Boolean)
    hidden_after: Mapped[bool] = mapped_column(Boolean)
    version_before: Mapped[int] = mapped_column()
    version_after: Mapped[int] = mapped_column()
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
