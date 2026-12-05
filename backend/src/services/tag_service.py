from sqlalchemy import select
from sqlalchemy.orm import Session

from src.core.exceptions import AppError
from src.models.tag import Tag


DEFAULT_TAG_NAMES = (
    "高等数学", "大学英语", "计算机", "考研", "四六级",
    "新生入学", "宿舍生活", "毕业季", "运动健身", "数码设备",
)


def seed_tags(engine) -> None:
    # Stable persisted IDs are shared by products and guides. On-conflict insert
    # also allows multiple application workers to start against the same DB.
    if engine.dialect.name == "sqlite":
        from sqlalchemy.dialects.sqlite import insert
    elif engine.dialect.name == "postgresql":
        from sqlalchemy.dialects.postgresql import insert
    else:
        raise RuntimeError("Shared tags support SQLite and PostgreSQL")
    with engine.begin() as connection:
        for name in DEFAULT_TAG_NAMES:
            connection.execute(insert(Tag).values(name=name).on_conflict_do_nothing(index_elements=["name"]))


def list_tags(db: Session) -> list[Tag]:
    return list(db.scalars(select(Tag).order_by(Tag.id)).all())


def resolve_tags(db: Session, ids: list[int]) -> list[Tag]:
    if not ids:
        return []
    tags = list(db.scalars(select(Tag).where(Tag.id.in_(ids)).order_by(Tag.id)).all())
    if len(tags) != len(ids):
        raise AppError(422, "所选标签不存在，请刷新标签列表后重试")
    return tags
