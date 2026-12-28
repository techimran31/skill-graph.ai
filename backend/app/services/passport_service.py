import secrets
from datetime import UTC, datetime

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.ai.rolefit import compute_role_fit, readiness_label
from app.models.assessment import AssessmentAttempt
from app.models.career import CareerRole
from app.models.job import Application
from app.models.learning import Enrollment
from app.models.user import User
from app.schemas import PassportOut, PassportSkill
from app.services.skill_service import user_scores

STATUS_THRESHOLD_STRONG = 70
STATUS_THRESHOLD_DEVELOPING = 40


def ensure_slug(user: User, db: Session) -> str:
    profile = user.profile
    if profile and profile.passport_slug:
        return profile.passport_slug
    base = "".join(ch for ch in user.full_name.lower().replace(" ", "-") if ch.isalnum() or ch == "-")
    slug = f"{base or 'student'}-{secrets.token_hex(3)}"
    if profile is None:
        return slug
    profile.passport_slug = slug
    db.flush()
    return slug


def build_passport(user: User, db: Session) -> PassportOut:
    scores = user_scores(db, user)
    attempts = db.scalar(
        select(func.count(AssessmentAttempt.id)).where(AssessmentAttempt.user_id == user.id)
    ) or 0
    hours = db.scalar(
        select(func.coalesce(func.sum(Enrollment.progress / 100.0), 0.0))
        .join(Enrollment.course)
        .where(Enrollment.user_id == user.id)
    ) or 0.0

    role = db.get(CareerRole, user.target_role_id) if user.target_role_id else None
    fit = compute_role_fit(role, scores) if role else None

    skills = []
    for skill, score in sorted(scores.items(), key=lambda kv: kv[1], reverse=True):
        if score >= STATUS_THRESHOLD_STRONG:
            status = "strong"
        elif score >= STATUS_THRESHOLD_DEVELOPING:
            status = "developing"
        else:
            status = "gap"
        skills.append(PassportSkill(skill=skill, score=round(score, 1), status=status, source="assessment"))

    overall = round(sum(scores.values()) / len(scores), 1) if scores else 0.0
    readiness = fit["fit_score"] if fit else overall
    gaps = [g["skill"] for g in (fit["gaps"] if fit else [])][:5]
    strengths = (fit["strengths"] if fit else [s.skill for s in skills if s.status == "strong"])[:5]
    recommendations = [
        f"Focus next on {g.replace('_', ' ')} — it carries high weight for {role.title if role else 'your target role'}."
        for g in gaps[:3]
    ] or ["Retake your assessments to refresh this passport after your next course."]

    return PassportOut(
        slug=ensure_slug(user, db),
        name=user.full_name,
        headline=f"{role.title} candidate" if role else "Career explorer",
        generated_at=datetime.now(UTC),
        target_role=role.title if role else None,
        readiness_score=readiness,
        readiness_label=readiness_label(readiness),
        overall_score=overall,
        skills=skills,
        assessments_completed=attempts,
        learning_hours=int(round(float(hours) * 4)),
        strengths=[s.replace("_", " ") for s in strengths],
        gaps=[g.replace("_", " ") for g in gaps],
        recommendations=recommendations,
    )
