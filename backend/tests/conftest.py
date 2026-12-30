import pytest
from fastapi.testclient import TestClient

from app.main import create_app


@pytest.fixture
def data_dir(tmp_path, monkeypatch):
    monkeypatch.setenv("DATA_DIR", str(tmp_path))
    monkeypatch.setenv("JWT_SECRET", "test-secret-test-secret-test-secret")
    return tmp_path


@pytest.fixture
def client(data_dir):
    with TestClient(create_app()) as c:
        yield c


def _signup(app_client, name):
    r = app_client.post("/api/auth/signup", json={"username": name, "password": "password123"})
    assert r.status_code == 201
    return app_client


@pytest.fixture
def alice(client):
    return _signup(client, "alice")


@pytest.fixture
def bob(data_dir):
    with TestClient(create_app()) as c:
        yield _signup(c, "bob")
