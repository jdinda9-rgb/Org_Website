import json
import os
import tempfile
import threading
from datetime import datetime, timezone
from pathlib import Path

# SWAP POINT: this JSON file store is for local/single-user use only.
# Replace it with a real database (same get/create interface) for anything else.


class UserExists(Exception):
    pass


class UserStore:
    def __init__(self, path: Path):
        self.path = Path(path)
        self._lock = threading.Lock()

    def _load(self) -> dict:
        if not self.path.exists():
            return {"users": {}}
        with open(self.path, encoding="utf-8") as f:
            return json.load(f)

    def get(self, username: str) -> dict | None:
        with self._lock:
            return self._load()["users"].get(username.lower())

    def create(self, username: str, password_hash: str) -> None:
        with self._lock:
            data = self._load()
            key = username.lower()
            if key in data["users"]:
                raise UserExists(username)
            data["users"][key] = {
                "username": username,
                "password_hash": password_hash,
                "created_at": datetime.now(timezone.utc).isoformat(),
            }
            self.path.parent.mkdir(parents=True, exist_ok=True)
            fd, tmp = tempfile.mkstemp(dir=self.path.parent, prefix=".users-")
            try:
                with os.fdopen(fd, "w", encoding="utf-8") as f:
                    json.dump(data, f, indent=2)
                os.replace(tmp, self.path)
            except BaseException:
                if os.path.exists(tmp):
                    os.unlink(tmp)
                raise
