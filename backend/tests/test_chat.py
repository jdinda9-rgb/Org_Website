def test_echo(alice):
    r = alice.post("/api/chat", json={"message": "  hello "})
    assert r.status_code == 200 and r.json() == {"reply": "Echo: hello"}


def test_empty_rejected(alice):
    for m in ("", "   "):
        assert alice.post("/api/chat", json={"message": m}).status_code == 422


def test_requires_login(client):
    assert client.post("/api/chat", json={"message": "hi"}).status_code == 401
