import pytest

from app.storage.base import StorageError
from app.storage.local import LocalStorage


@pytest.mark.parametrize("key", ["../x", "/etc/passwd", "a/../../x", "", "."])
def test_rejects_bad_keys(tmp_path, key):
    s = LocalStorage(tmp_path, "alice")
    with pytest.raises(StorageError):
        s.exists(key)
