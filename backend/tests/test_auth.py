def test_signup_sets_cookie(client):
    r = client.post("/api/auth/signup", json={"username": "alice", "password": "password123"})
    assert r.status_code == 201
    cookie = r.headers["set-cookie"].lower()
    assert "httponly" in cookie and "samesite=lax" in cookie and "secure" not in cookie


def test_duplicate_username(alice, bob):
    for name in ("alice", "ALICE"):
        r = bob.post("/api/auth/signup", json={"username": name, "password": "password123"})
        assert r.status_code == 409


def test_wrong_password_and_unknown_user_same_message(alice, client):
    client.cookies.clear()
    a = client.post("/api/auth/login", json={"username": "alice", "password": "wrongpass1"})
    b = client.post("/api/auth/login", json={"username": "nobody", "password": "wrongpass1"})
    assert a.status_code == b.status_code == 401
    assert a.json() == b.json()


def test_login_ok(alice, client):
    client.cookies.clear()
    r = client.post("/api/auth/login", json={"username": "alice", "password": "password123"})
    assert r.status_code == 200
    assert client.get("/api/auth/me").json() == {"username": "alice"}


def test_me_requires_cookie(client):
    assert client.get("/api/auth/me").status_code == 401


def test_me_with_cookie(alice):
    r = alice.get("/api/auth/me")
    assert r.status_code == 200 and r.json() == {"username": "alice"}


def test_logout(alice):
    assert alice.post("/api/auth/logout").status_code == 204
    alice.cookies.clear()
    assert alice.get("/api/auth/me").status_code == 401


def test_invalid_input(client):
    assert client.post("/api/auth/signup", json={"username": "a!", "password": "password123"}).status_code == 422
    assert client.post("/api/auth/signup", json={"username": "okname", "password": "short"}).status_code == 422


def test_password_not_plaintext(alice, data_dir):
    text = (data_dir / "users.json").read_text()
    assert "$argon2" in text
    assert "password123" not in text
