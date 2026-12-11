"""Additive release features; existing user/product rows need no new columns."""
from sqlalchemy import ForeignKey, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column
from src.database.base import Base


class ProductImage(Base):
    __tablename__ = 'product_images'
    __table_args__ = (UniqueConstraint('product_id', 'position'),)
    id: Mapped[int] = mapped_column(primary_key=True)
    product_id: Mapped[int] = mapped_column(ForeignKey('products.id', ondelete='CASCADE'), index=True)
    position: Mapped[int] = mapped_column()
    url: Mapped[str] = mapped_column(String(500))


class UserSecurity(Base):
    __tablename__ = 'user_security'
    user_id: Mapped[int] = mapped_column(ForeignKey('users.id', ondelete='CASCADE'), primary_key=True)
    token_version: Mapped[str] = mapped_column(String(32))


class ForumPostImage(Base):
    __tablename__ = 'forum_post_images'
    __table_args__ = (UniqueConstraint('post_id', 'position'),)
    id: Mapped[int] = mapped_column(primary_key=True)
    post_id: Mapped[int] = mapped_column(ForeignKey('forum_posts.id', ondelete='CASCADE'), index=True)
    position: Mapped[int] = mapped_column()
    url: Mapped[str] = mapped_column(String(500))
