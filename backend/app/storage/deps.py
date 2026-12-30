from fastapi import Depends

from app.auth.deps import get_current_user
from app.core.config import get_settings

from .base import Storage
from .local import LocalStorage


def get_storage(user: str = Depends(get_current_user)) -> Storage:
    # ADLS SWAP POINT: return an ADLS-backed Storage here instead.
    return LocalStorage(get_settings().data_dir, user)
