def test_career_paths_and_module_toggle(client, auth):
    res = client.get("/api/ecosystem/career-paths", headers=auth)
    assert res.status_code == 200
    paths = res.json()["paths"]
    slugs = {p["slug"] for p in paths}
    assert {
        "ai-developer",
        "ai-engineer",
        "data-analytics",
        "data-science",
        "python-full-stack-developer",
        "java-full-stack-developer",
    } <= slugs

    sel = client.post("/api/ecosystem/career-paths/ai-developer/select", headers=auth)
    assert sel.status_code == 200
    assert sel.json()["selected_slug"] == "ai-developer"

    tog = client.post("/api/ecosystem/career-paths/ai-developer/modules/aid-1/toggle", headers=auth)
    assert tog.status_code == 200
    assert tog.json()["completed"] is True


def test_referrals_projects_agents_tools_linkedin_readiness(client, auth):
    ref_get = client.get("/api/ecosystem/referrals", headers=auth)
    assert ref_get.status_code == 200
    assert ref_get.json()["cap_inr"] == 2500

    ref_post = client.post(
        "/api/ecosystem/referrals",
        headers=auth,
        json={"referred_name": "Alex", "referred_email": "alex@example.com"},
    )
    assert ref_post.status_code == 201

    proj = client.post(
        "/api/ecosystem/projects",
        headers=auth,
        json={
            "title": "Test RAG App",
            "category": "AI & LLM",
            "difficulty": "intermediate",
            "role_slug": "ai-developer",
            "description": "RAG demo",
            "tech_stack": ["Python", "FastAPI"],
        },
    )
    assert proj.status_code == 201
    proj_id = proj.json()["id"]
    upd = client.patch(
        f"/api/ecosystem/projects/{proj_id}",
        headers=auth,
        json={"published": True, "github_url": "https://github.com/test/rag"},
    )
    assert upd.status_code == 200
    assert upd.json()["published"] is True

    agent = client.post(
        "/api/ecosystem/custom-agents",
        headers=auth,
        json={
            "name": "SQL Helper",
            "role": "DB Expert",
            "objective": "Optimize SQL",
            "instructions": "Explain query plans clearly.",
            "model": "SkillGraph-LLM-Pro",
            "workflow_type": "single",
            "tools": ["SQL Query Engine"],
            "memory_enabled": True,
        },
    )
    assert agent.status_code == 201
    test_run = client.post(
        f"/api/ecosystem/custom-agents/{agent.json()['id']}/test",
        headers=auth,
        json={"prompt": "Optimize SELECT *"},
    )
    assert test_run.status_code == 200
    assert test_run.json()["runs_count"] == 1

    tool = client.post(
        "/api/ecosystem/ai-tools/run",
        headers=auth,
        json={"tool": "sql-generator", "input_text": "Top 5 customers by spend"},
    )
    assert tool.status_code == 200
    assert tool.json()["output"]

    li = client.post(
        "/api/ecosystem/linkedin/analyze",
        headers=auth,
        json={
            "headline": "AI Developer building LLM & RAG applications",
            "about": "Experienced in Python, FastAPI, SQL, and building production AI apps.",
            "skills": ["Python", "FastAPI", "SQL"],
            "experience_years": 1,
        },
    )
    assert li.status_code == 200
    assert 0 <= li.json()["score"] <= 100

    pr = client.get("/api/ecosystem/placement-readiness", headers=auth)
    assert pr.status_code == 200
    assert len(pr.json()["dimensions"]) == 8


def test_ai_video_mentor_session_lifecycle(client, auth):
    curriculum = client.get("/api/ecosystem/mentor-curriculum", headers=auth)
    assert curriculum.status_code == 200
    curr_data = curriculum.json()
    assert len(curr_data["languages"]) >= 5
    for key in ("technical-mentor", "aptitude-mentor", "softskills-mentor"):
        assert len(curr_data["mentors"][key]["day_plan"]) == 7

    for mentor_key, expected_name, day in [
        ("technical-mentor", "Technical Mentor", 2),
        ("aptitude-mentor", "Aptitude Mentor", 3),
        ("softskills-mentor", "Soft Skills Mentor", 1),
    ]:
        start = client.post(
            "/api/ecosystem/mentor-sessions/start",
            headers=auth,
            json={"mentor_key": mentor_key, "day": day, "language": "Hindi"},
        )
        assert start.status_code == 200
        start_data = start.json()
        assert "greeting" in start_data
        assert start_data["mentor"]["name"] == expected_name
        assert start_data["day"]["day"] == day
        assert start_data["language"] == "Hindi"

        turn = client.post(
            f"/api/ecosystem/mentor-sessions/{mentor_key}/turn",
            headers=auth,
            json={"message": "Explain today's topic with an example", "history": [], "day": day, "language": "Hindi"},
        )
        assert turn.status_code == 200
        assert turn.json()["reply"]
        assert turn.json()["day"] == day
        assert turn.json()["language"] == "Hindi"

        end = client.post(
            "/api/ecosystem/mentor-sessions/end",
            headers=auth,
            json={
                "mentor_key": mentor_key,
                "duration_seconds": 125,
                "day": day,
                "language": "Hindi",
                "transcript": [
                    {"speaker": "student", "text": "Explain today's topic", "timestamp": "2026-12-31T10:00:00Z"},
                    {"speaker": "mentor", "text": turn.json()["reply"], "timestamp": "2026-12-31T10:00:05Z"},
                ],
            },
        )
        assert end.status_code == 201
        assert end.json()["mentor_name"] == expected_name
        assert f"Day {day}:" in end.json()["topics"][0]

    history = client.get("/api/ecosystem/mentor-sessions", headers=auth)
    assert history.status_code == 200
    assert len(history.json()) >= 3
