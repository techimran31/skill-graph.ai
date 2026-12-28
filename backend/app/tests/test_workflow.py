def test_seeded_catalog(client, auth):
    assessments = client.get("/api/assessments", headers=auth).json()
    assert {"technical", "aptitude", "coding", "communication"} <= {a["type"] for a in assessments}

    roles = client.get("/api/role-fit/roles").json()
    assert any(r["slug"] == "data-analyst" for r in roles)


def test_mcq_assessment_scores_and_updates_skills(client, auth):
    assessment = next(a for a in client.get("/api/assessments", headers=auth).json() if a["type"] == "technical")
    detail = client.get(f"/api/assessments/{assessment['id']}", headers=auth).json()
    # Answer everything with option 0 to assert deterministic (partial) scoring.
    answers = {str(q["id"]): "0" for q in detail["questions"] if q["kind"] == "mcq"}
    res = client.post(f"/api/assessments/{assessment['id']}/submit", headers=auth, json={"answers": answers})
    assert res.status_code == 200
    body = res.json()
    assert 0 <= body["score"] <= 100
    assert body["skill_scores"]
    skills = client.get("/api/skills", headers=auth).json()
    assert skills


def test_coding_assessment_runs_tests(client, auth):
    coding = next(a for a in client.get("/api/assessments", headers=auth).json() if a["type"] == "coding")
    detail = client.get(f"/api/assessments/{coding['id']}", headers=auth).json()
    source = (
        "def two_sum(nums, target):\n"
        "    seen = {}\n"
        "    for i, n in enumerate(nums):\n"
        "        if target - n in seen:\n"
        "            return [seen[target - n], i]\n"
        "        seen[n] = i\n"
        "def clean_emails(values):\n"
        "    return [v.strip().lower() for v in values if '@' in v]\n"
    )
    answers = {str(q["id"]): source for q in detail["questions"]}
    res = client.post(f"/api/assessments/{coding['id']}/submit", headers=auth, json={"answers": answers})
    assert res.status_code == 200
    assert res.json()["score"] == 100.0


def test_coding_runner_endpoint(client, auth):
    res = client.post(
        "/api/coding/run",
        headers=auth,
        json={"language": "python", "code": "print(2 + 2)"},
    )
    assert res.status_code == 200
    assert res.json()["stdout"].strip() == "4"


def test_role_fit_and_recommendations(client, auth):
    roles = client.get("/api/role-fit/roles").json()
    analyst = next(r for r in roles if r["slug"] == "data-analyst")
    assert client.post("/api/users/me/role", headers=auth, json={"role_id": analyst["id"]}).status_code == 200

    fit = client.get("/api/role-fit", headers=auth).json()
    assert 0 <= fit["fit_score"] <= 100
    assert fit["role_slug"] == "data-analyst"

    recs = client.get("/api/learning/recommendations", headers=auth).json()
    assert recs and recs[0]["priority"] == 1
    assert recs[0]["reason"]


def test_passport_and_public_share(client, auth):
    passport = client.get("/api/passport", headers=auth).json()
    assert passport["slug"]
    public = client.get(f"/api/passport/public/{passport['slug']}")
    assert public.status_code == 200
    assert public.json()["name"] == passport["name"]


def test_auto_apply_requires_paid_plan(client, auth):
    assert client.post("/api/applications/auto-apply", headers=auth).status_code == 402
    assert client.post("/api/payments/checkout", headers=auth, json={"plan": "pro"}).status_code == 200
    res = client.post("/api/applications/auto-apply", headers=auth)
    assert res.status_code == 200
    assert isinstance(res.json(), list)


def test_job_matches(client, auth):
    jobs = client.get("/api/jobs/matches", headers=auth).json()
    assert jobs
    scores = [j["match_score"] for j in jobs]
    assert scores == sorted(scores, reverse=True)


def test_agent_chat_fallback(client, auth):
    res = client.post("/api/agents/study-planner/chat", headers=auth, json={"message": "Plan my week"})
    assert res.status_code == 200
    assert len(res.json()["reply"]) > 20
