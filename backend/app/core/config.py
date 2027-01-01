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
    # Azure AI Foundry (Azure OpenAI v1 API) for the profile chatbot.
    azure_openai_endpoint: str | None = None
    azure_openai_api_key: str | None = None
    azure_openai_deployment: str = "gpt-6-luna"
    profile_resume_path: Path = _REPO_ROOT / "data" / "Jaydev_Data& AI_Architect_new.pdf"
    use_system_certs: bool = False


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
    raw_resume = os.environ.get("PROFILE_RESUME_PATH", "").strip()
    resume_path = Path(raw_resume) if raw_resume else data_dir / "Jaydev_Data& AI_Architect_new.pdf"
    if not resume_path.is_absolute():
        resume_path = _REPO_ROOT / resume_path
    return Settings(
        jwt_secret=secret,
        cookie_secure=secure,
        data_dir=data_dir,
        azure_openai_endpoint=os.environ.get("AZURE_OPENAI_ENDPOINT", "").strip() or None,
        azure_openai_api_key=os.environ.get("AZURE_OPENAI_API_KEY", "").strip() or None,
        azure_openai_deployment=os.environ.get("AZURE_OPENAI_DEPLOYMENT", "").strip() or "gpt-6-luna",
        profile_resume_path=resume_path,
        use_system_certs=os.environ.get("USE_SYSTEM_CERTS", "false").strip().lower() in ("1", "true", "yes"),
    )
