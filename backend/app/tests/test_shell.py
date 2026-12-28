def test_points_ledger_reflects_activity(client, auth):
    points = client.get("/api/points", headers=auth).json()
    assert points["balance"] >= 0
    assert points["tier"]["label"]
    assert len(points["earn_methods"]) >= 6
    assert 0 <= points["discipline_days"] <= 7

    fits = client.get("/api/assessments", headers=auth).json()
    detail = client.get(f"/api/assessments/{fits[0]['id']}", headers=auth).json()
    answers = {str(q["id"]): "1" for q in detail["questions"] if q["kind"] == "mcq"}
    if answers:
        client.post(f"/api/assessments/{fits[0]['id']}/submit", headers=auth, json={"answers": answers})

    after = client.get("/api/points", headers=auth).json()
    assert after["balance"] >= points["balance"]


def test_daily_plan_has_five_tasks(client, auth):
    plan = client.get("/api/agents/daily-plan", headers=auth).json()
    assert plan["total"] == 5
    assert len(plan["tasks"]) == 5
    assert all({"id", "label", "href", "done"} <= set(task) for task in plan["tasks"])
    assert 0 <= plan["completed"] <= 5


def test_ai_team_catalog_and_alias(client, auth):
    agents = client.get("/api/agents").json()
    keys = {agent["key"] for agent in agents}
    assert {"zaara", "ayan", "veda", "resume-ai", "career-ai", "skill-ai"} <= keys
    assert len(agents) >= 10
    # Legacy keys still resolve for saved conversations.
    assert client.post("/api/agents/interview-prep/chat", headers=auth, json={"message": "hi"}).status_code == 200


def test_change_password_flow(client, auth):
    me = client.get("/api/users/me", headers=auth).json()
    # The shared fixture user's password is password123.
    wrong = client.post(
        "/api/users/me/password",
        headers=auth,
        json={"current_password": "nope", "new_password": "another123"},
    )
    assert wrong.status_code == 400
    updated = client.post(
        "/api/users/me/password",
        headers=auth,
        json={"current_password": "password123", "new_password": "password456"},
    )
    assert updated.status_code == 200
    login = client.post("/api/auth/login", json={"email": me["email"], "password": "password456"})
    assert login.status_code == 200
    # Restore so other tests keep working with the shared fixture.
    client.post(
        "/api/users/me/password",
        headers={"Authorization": f"Bearer {login.json()['access_token']}"},
        json={"current_password": "password456", "new_password": "password123"},
    )
