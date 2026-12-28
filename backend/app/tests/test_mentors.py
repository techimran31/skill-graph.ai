"""The three coached mentors: session lifecycle and rubric scoring."""

STRONG = (
    "When I was leading our final-year analytics project, we had a reporting problem: "
    "the weekly deck took four hours to assemble. I built a SQL pipeline and a dashboard, "
    "validated the totals against the source, and shipped it to the team. As a result, "
    "reporting time dropped from four hours to forty minutes and the team used the saved "
    "time for customer calls. I owned the data model and the visual design."
)

WEAK = "um i think i did some work on a project and it was good, like, basically fine."


def test_three_mentors_listed(client, auth):
    mentors = client.get("/api/mentors", headers=auth).json()
    assert [m["key"] for m in mentors] == ["zaara", "ayan", "veda"]
    assert all(m["session_length"] > 0 for m in mentors)
    assert all("progress" in m for m in mentors)


def test_unknown_mentor_404(client, auth):
    assert client.get("/api/mentors/nobody", headers=auth).status_code == 404
    assert client.post("/api/mentors/nobody/start", headers=auth).status_code == 404


def test_zaara_scores_strong_answer_higher(client, auth):
    started = client.post("/api/mentors/zaara/start?reset=true", headers=auth).json()
    assert started["session"]["task"]["index"] == 1

    weak = client.post("/api/mentors/zaara/reply", headers=auth, json={"message": WEAK}).json()
    strong = client.post("/api/mentors/zaara/reply", headers=auth, json={"message": STRONG}).json()

    assert 0 <= weak["feedback"]["score"] < strong["feedback"]["score"] <= 100
    assert len(strong["feedback"]["metrics"]) == 4
    assert strong["feedback"]["model_answer"]
    assert strong["session"]["progress"]["done"] == 2
    assert strong["session"]["task"]["index"] == 3


def test_ayan_mock_loop_and_reset(client, auth):
    client.post("/api/mentors/ayan/start?reset=true", headers=auth)
    result = client.post("/api/mentors/ayan/reply", headers=auth, json={"message": STRONG}).json()
    assert result["feedback"]["score"] > 40
    assert result["session"]["progress"]["done"] == 1
    assert result["task"]["kind"] == "question"
    assert result["task"]["index"] == 2

    # Five answers complete the loop and produce a report.
    for _ in range(4):
        result = client.post("/api/mentors/ayan/reply", headers=auth, json={"message": STRONG}).json()
    assert result["complete"] is True
    assert "Session complete" in result["reply"]
    assert result["session"]["progress"]["done"] == result["session"]["progress"]["total"] == 5

    reset = client.post("/api/mentors/ayan/reset", headers=auth).json()
    assert reset["session"]["progress"]["done"] == 0
    assert reset["session"]["task"]["index"] == 1


def test_veda_plan_tracks_completion(client, auth):
    started = client.post("/api/mentors/veda/start?reset=true", headers=auth).json()
    plan = started["session"]["plan"]
    assert len(plan) == 7
    assert all({"day", "phase", "title", "minutes", "skill"} <= set(task) for task in plan)

    first = client.post("/api/mentors/veda/reply", headers=auth, json={"message": "done"}).json()
    assert first["session"]["progress"]["done"] == 1
    assert first["session"]["plan"][0]["done"] is True
    assert "Logged" in first["reply"]

    nxt = client.post("/api/mentors/veda/reply", headers=auth, json={"message": "what's next?"}).json()
    assert nxt["task"]["day"] == 2

    for _ in range(6):
        final = client.post("/api/mentors/veda/reply", headers=auth, json={"message": "done"}).json()
    assert final["complete"] is True
    assert "Plan complete" in final["reply"]


def test_mentor_chat_is_stored_in_history(client, auth):
    client.post("/api/mentors/zaara/start?reset=true", headers=auth)
    client.post("/api/mentors/zaara/reply", headers=auth, json={"message": STRONG})
    history = client.get("/api/agents/zaara/messages", headers=auth).json()
    contents = [item["content"] for item in history]
    assert any(STRONG in content for content in contents)
