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
