from datetime import datetime, timedelta, timezone

import jwt
from jwt.exceptions import InvalidTokenError
from pwdlib import PasswordHash

from src.config.settings import settings
from src.core.exceptions import AppError


password_hash = PasswordHash.recommended()


def hash_password(password: str) -> str:
    return password_hash.hash(password)


def verify_password(password: str, hashed_password: str) -> bool:
    return password_hash.verify(password, hashed_password)


def create_access_token(user_id: int, token_version: str | None = None) -> str:
    expires_at = datetime.now(timezone.utc) + timedelta(
        minutes=settings.access_token_expire_minutes
    )
    payload = {"sub": str(user_id), "exp": expires_at, "type": "access"}
    if token_version is not None:
        payload['ver'] = token_version
    return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)


def decode_access_payload(token: str) -> dict:
    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret_key,
            algorithms=[settings.jwt_algorithm],
        )
        if payload.get("type") != "access" or not payload.get("sub"):
            raise AppError(401, "无效的访问令牌")
        int(payload['sub'])
        return payload
    except (InvalidTokenError, ValueError, TypeError) as exc:
        raise AppError(401, "登录状态已失效，请重新登录") from exc


def decode_access_token(token: str) -> int:
    return int(decode_access_payload(token)['sub'])

