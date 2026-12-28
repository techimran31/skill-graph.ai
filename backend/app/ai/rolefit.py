"""Deterministic role-fit scoring: compare user skill scores to a role's requirements."""

from app.models.career import CareerRole
from app.models.skill import SkillScore


def compute_role_fit(role: CareerRole, scores: dict[str, float]) -> dict:
    requirements = role.required_skills or {}
    total_weight = sum(float(r.get("weight", 1)) for r in requirements.values()) or 1.0

    matched: list[float] = []
    gaps = []
    weighted = 0.0
    for skill, req in requirements.items():
        required = float(req.get("level", 60))
        weight = float(req.get("weight", 1))
        current = float(scores.get(skill, 0))
        ratio = min(current / required, 1.0) if required else 1.0
        weighted += ratio * weight
        matched.append(ratio)
        if current + 5 < required:
            gaps.append(
                {
                    "skill": skill,
                    "current": round(current, 1),
                    "required": required,
                    "gap": round(required - current, 1),
                    "weight": weight,
                }
            )

    fit = round(weighted / total_weight * 100, 1)
    gaps.sort(key=lambda g: g["gap"] * g["weight"], reverse=True)
    strengths = [s for s, r in requirements.items() if scores.get(s, 0) >= float(r.get("level", 60))]
    return {
        "role_slug": role.slug,
        "role_title": role.title,
        "fit_score": fit,
        "readiness": readiness_label(fit),
        "matched_skills": strengths,
        "gaps": gaps,
        "strengths": strengths,
    }


def readiness_label(score: float) -> str:
    if score >= 80:
        return "interview_ready"
    if score >= 60:
        return "near_ready"
    if score >= 35:
        return "developing"
    return "exploring"


def aggregate_scores(skill_rows: list[SkillScore]) -> dict[str, float]:
    return {row.skill: row.score for row in skill_rows}
