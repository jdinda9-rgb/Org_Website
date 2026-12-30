import logging
import os
import secrets
from dataclasses import dataclass
from pathlib import Path

logger = logging.getLogger(__name__)

_REPO_ROOT = Path(__file__).resolve().parents[3]
_dev_secret: str | None = None


@dataclass(frozen=True)
class Settings:
    jwt_secret: str
    cookie_secure: bool
    data_dir: Path
    jwt_expire_minutes: int = 480


def _dev_jwt_secret() -> str:
    global _dev_secret
    if _dev_secret is None:
        _dev_secret = secrets.token_urlsafe(32)
        logger.warning("JWT_SECRET not set; generated a temporary dev secret. Sessions reset on restart.")
    return _dev_secret


def get_settings() -> Settings:
    secret = os.environ.get("JWT_SECRET", "").strip() or _dev_jwt_secret()
    secure = os.environ.get("COOKIE_SECURE", "false").strip().lower() in ("1", "true", "yes")
    raw_dir = os.environ.get("DATA_DIR", "").strip()
    data_dir = Path(raw_dir) if raw_dir else _REPO_ROOT / "data"
    if not data_dir.is_absolute():
        data_dir = _REPO_ROOT / data_dir
    return Settings(jwt_secret=secret, cookie_secure=secure, data_dir=data_dir)
