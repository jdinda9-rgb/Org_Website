import os
import tempfile
from pathlib import Path
from typing import BinaryIO, Iterator

from .base import FileTooLarge, Storage, StorageError, StoredFile

CHUNK = 64 * 1024

# ADLS SWAP POINT: to move to Azure Data Lake, implement the Storage interface
# (list, save, read, exists) with azure-storage-file-datalake and return it from
# get_storage() in storage/deps.py. Routes do not need to change.


class LocalStorage(Storage):
    """Files under {data_dir}/users/{username}/..."""

    def __init__(self, data_dir: Path, username: str):
        self.root = (Path(data_dir) / "users" / username).resolve()

    def _resolve(self, key: str) -> Path:
        if not key or "\x00" in key or key.startswith(("/", "\\")) or Path(key).is_absolute():
            raise StorageError("Invalid key")
        path = (self.root / key).resolve()
        if path == self.root or not path.is_relative_to(self.root):
            raise StorageError("Invalid key")
        return path

    def list(self, prefix: str) -> list[StoredFile]:
        folder = self._resolve(prefix)
        if not folder.is_dir():
            return []
        return sorted(
            (StoredFile(p.name, p.stat().st_size) for p in folder.iterdir() if p.is_file() and not p.name.startswith(".")),
            key=lambda f: f.name,
        )

    def save(self, key: str, stream: BinaryIO, max_bytes: int) -> int:
        path = self._resolve(key)
        path.parent.mkdir(parents=True, exist_ok=True)
        fd, tmp = tempfile.mkstemp(dir=path.parent, prefix=".upload-")
        total = 0
        try:
            with os.fdopen(fd, "wb") as out:
                while chunk := stream.read(CHUNK):
                    total += len(chunk)
                    if total > max_bytes:
                        raise FileTooLarge(f"File exceeds {max_bytes} bytes")
                    out.write(chunk)
            os.replace(tmp, path)
        except BaseException:
            if os.path.exists(tmp):
                os.unlink(tmp)
            raise
        return total

    def read(self, key: str) -> Iterator[bytes]:
        path = self._resolve(key)
        if not path.is_file():
            raise FileNotFoundError(key)
        return self._chunks(path)

    @staticmethod
    def _chunks(path: Path) -> Iterator[bytes]:
        with open(path, "rb") as f:
            while chunk := f.read(CHUNK):
                yield chunk

    def exists(self, key: str) -> bool:
        return self._resolve(key).is_file()
