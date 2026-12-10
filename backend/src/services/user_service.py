from sqlalchemy import or_, select
from sqlalchemy import update
from uuid import uuid4
from pathlib import Path
from src.config.settings import settings
from src.core.security import verify_password, hash_password
from src.models.release import UserSecurity
from sqlalchemy.orm import Session

from src.core.exceptions import AppError
from src.models.user import User
from src.schemas.user import SellerContact, UserRead, UserUpdate


def serialize_user(user: User) -> UserRead:
    return UserRead.model_validate(user)


def update_user(db: Session, user: User, payload: UserUpdate) -> User:
    changes = payload.model_dump(exclude_unset=True)
    avatar = changes.get('avatar')
    if avatar:
        if avatar.startswith('/assets/'):
            root = Path(settings.frontend_dist) if settings.frontend_dist else Path(__file__).resolve().parents[3] / 'public'
            if not (root / avatar.lstrip('/')).is_file():
                raise AppError(422, '头像图片不存在，请重新选择')
        elif settings.upload_storage == 'local' and not (Path(settings.upload_dir) / avatar.rsplit('/', 1)[1]).is_file():
            raise AppError(422, '头像图片不存在，请重新上传')

    username = changes.get("username")
    email = changes.get("email")
    if username or email:
        conditions = []
        if username:
            conditions.append(User.username == username)
        if email:
            conditions.append(User.email == email)
        existing = db.scalar(
            select(User).where(or_(*conditions), User.id != user.id)
        )
        if existing:
            if username and existing.username == username:
                raise AppError(409, "用户名已被使用")
            raise AppError(409, "邮箱已被注册")

    for field, value in changes.items():
        setattr(user, field, value)

    db.commit()
    db.refresh(user)
    return user


def change_password(db: Session, user: User, payload) -> None:
    old_hash = user.password_hash
    if not verify_password(payload.current_password, old_hash):
        raise AppError(400, '当前密码不正确')
    changed = db.execute(update(User).where(User.id == user.id, User.password_hash == old_hash)
                         .values(password_hash=hash_password(payload.new_password)))
    if changed.rowcount != 1:
        db.rollback()
        raise AppError(409, '密码已更新，请重新登录后再试')
    security = db.get(UserSecurity, user.id)
    if security is None:
        security = UserSecurity(user_id=user.id, token_version=uuid4().hex)
        db.add(security)
    else:
        security.token_version = uuid4().hex
    db.commit()


def serialize_contact(user: User) -> SellerContact:
    return SellerContact(
        id=user.id,
        name=user.username,
        avatar=user.avatar,
        email=user.email,
        contact=user.contact,
    )

