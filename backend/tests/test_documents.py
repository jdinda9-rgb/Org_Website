import pytest

PDF = b"%PDF-1.4 hello"


def upload(c, category="identity", name="aadhar.pdf", data=PDF):
    return c.post("/api/documents", data={"category": category}, files={"file": (name, data)})


def test_round_trip(alice):
    r = upload(alice)
    assert r.status_code == 201 and r.json()["filename"] == "aadhar.pdf"
    listing = alice.get("/api/documents").json()
    assert listing["identity"] == [{"filename": "aadhar.pdf", "size": len(PDF)}]
    assert listing["academic"] == [] and listing["other"] == []
    d = alice.get("/api/documents/identity/aadhar.pdf")
    assert d.status_code == 200 and d.content == PDF
    assert "attachment" in d.headers["content-disposition"]


def test_requires_login(client):
    assert client.get("/api/documents").status_code == 401
    assert upload(client).status_code == 401
    assert client.get("/api/documents/identity/a.pdf").status_code == 401


@pytest.mark.parametrize("name", ["../evil.pdf", "..\\evil.pdf", "/etc/passwd.pdf", "a/../../b.pdf"])
def test_upload_traversal_is_sanitized(alice, data_dir, name):
    r = upload(alice, name=name)
    assert r.status_code in (201, 400)
    root = data_dir / "users" / "alice"
    for p in data_dir.rglob("*"):
        if p.is_file() and p.name != "users.json":
            assert root in p.parents


@pytest.mark.parametrize("path", ["..%2f..%2fusers.json", "%2e%2e/x.pdf", "..%5cx.pdf", "%2fetc%2fpasswd"])
def test_download_traversal_rejected(alice, path):
    r = alice.get(f"/api/documents/identity/{path}")
    assert r.status_code in (400, 404)
    assert b"argon2" not in r.content


def test_bad_category(alice):
    assert upload(alice, category="secret").status_code == 400
    assert alice.get("/api/documents/secret/a.pdf").status_code == 400


def test_disallowed_extension(alice):
    assert upload(alice, name="a.exe").status_code == 415


def test_too_large(alice):
    r = upload(alice, data=b"0" * (10 * 1024 * 1024 + 1))
    assert r.status_code == 413
    assert alice.get("/api/documents").json()["identity"] == []


def test_missing_file(alice):
    assert alice.get("/api/documents/identity/none.pdf").status_code == 404


def test_cross_user_isolation(alice, bob):
    upload(alice)
    assert bob.get("/api/documents").json()["identity"] == []
    assert bob.get("/api/documents/identity/aadhar.pdf").status_code == 404
