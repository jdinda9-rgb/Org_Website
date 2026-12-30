from fastapi import Cookie, HTTPException

from app.core.config import get_settings

from .security import COOKIE_NAME, decode_token
from .store import UserStore


def get_user_store() -> UserStore:
    return UserStore(get_settings().data_dir / "users.json")


def get_current_user(session: str | None = Cookie(default=None, alias=COOKIE_NAME)) -> str:
    username = decode_token(session) if session else None
    user = get_user_store().get(username) if username else None
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user["username"]
