"""Read current cross-module matches from persisted shared tag IDs."""
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from src.models.forum import ForumPost
from src.models.product import Product, ProductStatus
from src.models.tag import forum_post_tags, product_tags
from src.services.forum_service import get_post, read_post
from src.services.product_service import get_product, serialize_product
from src.services.visibility import visible


def related_guides(db: Session, product_id: int, limit: int):
    source = get_product(db, product_id)
    ids = [tag.id for tag in source.tags]
    if not ids:
        return []
    scores = (
        select(forum_post_tags.c.post_id, func.count().label("matches"))
        .where(forum_post_tags.c.tag_id.in_(ids))
        .group_by(forum_post_tags.c.post_id).subquery()
    )
    posts = db.scalars(
        select(ForumPost).join(scores, scores.c.post_id == ForumPost.id)
        .where(visible("GUIDE", ForumPost.id))
        .options(selectinload(ForumPost.author), selectinload(ForumPost.tags))
        .order_by(scores.c.matches.desc(), ForumPost.created_at.desc(), ForumPost.id.desc())
        .limit(limit)
    ).all()
    return [read_post(db, post) for post in posts]


def related_products(db: Session, post_id: int, limit: int):
    source = get_post(db, post_id)
    ids = [tag.id for tag in source.tags]
    if not ids:
        return []
    scores = (
        select(product_tags.c.product_id, func.count().label("matches"))
        .where(product_tags.c.tag_id.in_(ids))
        .group_by(product_tags.c.product_id).subquery()
    )
    products = db.scalars(
        select(Product).join(scores, scores.c.product_id == Product.id)
        .where(Product.status == ProductStatus.AVAILABLE, visible("PRODUCT", Product.id))
        .options(selectinload(Product.seller), selectinload(Product.tags))
        .order_by(scores.c.matches.desc(), Product.created_at.desc(), Product.id.desc())
        .limit(limit)
    ).all()
    return [serialize_product(product) for product in products]
