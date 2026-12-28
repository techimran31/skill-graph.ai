"""Course recommendation ranked by weighted skill gap."""

from app.models.learning import Course

LEVEL_ORDER = {"beginner": 0, "intermediate": 1, "advanced": 2}


def level_for_score(score: float) -> str:
    if score < 40:
        return "beginner"
    if score < 70:
        return "intermediate"
    return "advanced"


def recommend_courses(
    courses: list[Course],
    gaps: list[dict],
    scores: dict[str, float],
    limit: int = 6,
) -> list[dict]:
    """Returns course payloads plus a reason and priority (1 = highest)."""
    gap_map = {g["skill"]: g for g in gaps}
    scored: list[tuple[float, Course, str]] = []

    for course in courses:
        gap = gap_map.get(course.skill)
        if gap:
            urgency = (gap["gap"] / 100) * gap["weight"]
            target_level = level_for_score(scores.get(course.skill, 0))
            level_fit = 1.0 - abs(LEVEL_ORDER[course.level] - LEVEL_ORDER[target_level]) * 0.25
            score = urgency * max(level_fit, 0.1) * (2.0 if course.kind == "practice" else 1.0)
            reason = (
                f"Closes a {gap['gap']:.0f}-point gap in {course.skill.replace('_', ' ')} "
                f"(target {gap['required']:.0f})."
            )
        elif course.skill in scores and scores[course.skill] < 85:
            score = 0.08
            reason = f"Strengthens {course.skill.replace('_', ' ')} beyond your current {scores[course.skill]:.0f}."
        else:
            continue
        scored.append((score, course, reason))

    scored.sort(key=lambda item: item[0], reverse=True)
    result = []
    seen_skills: dict[str, int] = {}
    for _, course, reason in scored:
        # Cap two recommendations per skill to keep the plan varied.
        if seen_skills.get(course.skill, 0) >= 2:
            continue
        seen_skills[course.skill] = seen_skills.get(course.skill, 0) + 1
        result.append((course, reason))
        if len(result) >= limit:
            break

    return [
        {
            "id": c.id,
            "title": c.title,
            "skill": c.skill,
            "level": c.level,
            "kind": c.kind,
            "provider": c.provider,
            "url": c.url,
            "duration_hours": c.duration_hours,
            "description": c.description,
            "reason": reason,
            "priority": idx + 1,
        }
        for idx, (c, reason) in enumerate(result)
    ]
