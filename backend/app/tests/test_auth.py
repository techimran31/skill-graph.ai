def test_health(client):
    assert client.get("/health").json()["status"] == "ok"


def test_register_and_login_flow(client):
    email = "flow@example.com"
    res = client.post("/api/auth/register", json={"email": email, "password": "secret1234", "full_name": "Flow User"})
    if res.status_code == 409:
        res = client.post("/api/auth/login", json={"email": email, "password": "secret1234"})
    assert res.status_code in (200, 201)
    body = res.json()
    assert body["user"]["email"] == email
    assert "access_token" in body


def test_duplicate_email_rejected(client, auth):
    res = client.post(
        "/api/auth/register",
        json={"email": "test@example.com", "password": "password123", "full_name": "Dup"},
    )
    assert res.status_code == 409


def test_me_requires_auth(client):
    assert client.get("/api/users/me").status_code == 401


def test_me(client, auth):
    res = client.get("/api/users/me", headers=auth)
    assert res.status_code == 200
    assert res.json()["plan"] == "free"
