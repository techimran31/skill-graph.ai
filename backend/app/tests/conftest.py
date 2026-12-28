import os

import pytest

os.environ["DATABASE_URL"] = "sqlite:///./test_lms.db"
os.environ["SEED_DATA"] = "true"

from fastapi.testclient import TestClient  # noqa: E402

from app.core.database import engine  # noqa: E402
from app.main import app  # noqa: E402


@pytest.fixture(scope="session")
def client():
    with TestClient(app) as test_client:
        yield test_client
    engine.dispose()
    if os.path.exists("test_lms.db"):
        try:
            os.remove("test_lms.db")
        except PermissionError:  # Windows may hold the file briefly
            pass


@pytest.fixture(scope="session")
def auth(client):
    res = client.post(
        "/api/auth/register",
        json={"email": "test@example.com", "password": "password123", "full_name": "Test Student"},
    )
    assert res.status_code in (201, 409), res.text
    if res.status_code == 409:
        res = client.post(
            "/api/auth/login", json={"email": "test@example.com", "password": "password123"}
        )
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}
