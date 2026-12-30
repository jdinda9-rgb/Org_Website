from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import BinaryIO, Iterator


class StorageError(Exception):
    """Invalid key or storage failure."""


class FileTooLarge(StorageError):
    """Upload exceeded max_bytes."""


@dataclass(frozen=True)
class StoredFile:
    name: str
    size: int


class Storage(ABC):
    """Per-user file storage. Keys are relative POSIX paths like 'documents/identity/a.pdf'."""

    @abstractmethod
    def list(self, prefix: str) -> list[StoredFile]: ...

    @abstractmethod
    def save(self, key: str, stream: BinaryIO, max_bytes: int) -> int:
        """Save stream; raise FileTooLarge if more than max_bytes. Returns bytes written."""

    @abstractmethod
    def read(self, key: str) -> Iterator[bytes]:
        """Yield file chunks; raise FileNotFoundError if missing."""

    @abstractmethod
    def exists(self, key: str) -> bool: ...
