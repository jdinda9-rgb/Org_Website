from pathlib import Path

SAMPLE = (Path(__file__).resolve().parents[1] / "sample" / "portfolio.csv").read_bytes()


def put(c, data=SAMPLE, name="portfolio.csv"):
    return c.put("/api/finance/portfolio", files={"file": (name, data)})


def test_round_trip(alice):
    r = put(alice)
    assert r.status_code == 200 and r.json() == {"rows": 5, "columns": 4}
    d = alice.get("/api/finance/portfolio")
    assert d.status_code == 200 and d.content == SAMPLE
    p = alice.get("/api/finance/portfolio/preview").json()
    assert p["headers"] == ["ticker", "quantity", "buy_price", "current_price"]
    assert len(p["rows"]) == 5 and p["truncated"] is False


def test_preview_cap(alice):
    data = b"a,b\n" + b"1,2\n" * 250
    put(alice, data)
    p = alice.get("/api/finance/portfolio/preview").json()
    assert len(p["rows"]) == 200 and p["truncated"] is True


def test_404_before_upload(alice):
    assert alice.get("/api/finance/portfolio").status_code == 404
    assert alice.get("/api/finance/portfolio/preview").status_code == 404


def test_invalid_csv(alice):
    assert put(alice, b"").status_code == 422
    assert put(alice, b",,\n1,2,3\n").status_code == 422
    assert put(alice, b"\xff\xfe\x00bad").status_code == 422


def test_non_csv(alice):
    assert put(alice, name="p.txt").status_code == 415


def test_requires_login(client):
    assert put(client).status_code == 401
    assert client.get("/api/finance/portfolio").status_code == 401
    assert client.get("/api/finance/portfolio/preview").status_code == 401
