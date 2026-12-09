"""Private content reports retain their snapshot when the target is deleted."""
from datetime import datetime

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Index, String, Text, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column

from src.database.base import Base


class ContentReport(Base):
    __tablename__ = "content_reports"
    __table_args__ = (
        UniqueConstraint("reporter_id", "product_id", name="uq_reporter_product"),
        UniqueConstraint("reporter_id", "guide_id", name="uq_reporter_guide"),
        CheckConstraint("target_type IN ('PRODUCT', 'GUIDE')", name="ck_report_target_type"),
        CheckConstraint("status = 'PENDING'", name="ck_report_initial_status"),
        CheckConstraint("target_id > 0", name="ck_report_target_positive"),
        Index("ix_reports_owner_created", "reporter_id", "created_at", "id"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    reporter_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    target_type: Mapped[str] = mapped_column(String(7))
    target_id: Mapped[int] = mapped_column()
    product_id: Mapped[int | None] = mapped_column(ForeignKey("products.id", ondelete="SET NULL"), nullable=True)
    guide_id: Mapped[int | None] = mapped_column(ForeignKey("forum_posts.id", ondelete="SET NULL"), nullable=True)
    target_title: Mapped[str] = mapped_column(String(120))
    reason: Mapped[str] = mapped_column(String(20))
    description: Mapped[str] = mapped_column(Text, default="")
    status: Mapped[str] = mapped_column(String(20), default="PENDING", server_default="PENDING")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
