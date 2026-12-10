from typing import Annotated

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from src.core.exceptions import AppError
from src.core.security import decode_access_payload
from src.models.release import UserSecurity
from src.database.session import get_db
from src.models.user import User


bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: Annotated[
        HTTPAuthorizationCredentials | None, Depends(bearer_scheme)
    ],
    db: Annotated[Session, Depends(get_db)],
) -> User:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise AppError(401, "请先登录")
    token = credentials.credentials
    payload = decode_access_payload(token)
    user_id = int(payload['sub'])
    user = db.get(User, user_id)
    if user is None or not user.is_active:
        raise AppError(401, "用户不存在或已被停用")
    security = db.get(UserSecurity, user_id)
    if security and payload.get('ver') != security.token_version:
        raise AppError(401, '密码已修改，请重新登录')
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]
DatabaseSession = Annotated[Session, Depends(get_db)]


def get_admin_user(user: CurrentUser) -> User:
    from src.config.settings import settings
    if user.id not in settings.admin_id_set:
        raise AppError(403, "仅平台管理员可以访问举报审核")
    return user


AdminUser = Annotated[User, Depends(get_admin_user)]


def get_optional_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
    db: Annotated[Session, Depends(get_db)],
) -> User | None:
    if credentials is None:
        return None
    return get_current_user(credentials, db)


OptionalUser = Annotated[User | None, Depends(get_optional_user)]

