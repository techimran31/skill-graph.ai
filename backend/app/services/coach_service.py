"""The "Today's plan" that powers the AI Career Coach card on the dashboard."""

from datetime import UTC, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.ai.rolefit import compute_role_fit
from app.models.assessment import Assessment, AssessmentAttempt
from app.models.career import CareerRole
from app.models.job import Application, Job
from app.models.learning import Enrollment
from app.models.user import User
from app.services.skill_service import user_scores


def _recent(db: Session, model, user_id: int, since: datetime):
    stmt = select(model).where(model.user_id == user_id)
    if model is AssessmentAttempt:
        stmt = stmt.where(AssessmentAttempt.completed_at >= since)
    elif model is Application:
        stmt = stmt.where(Application.created_at >= since)
    else:
        stmt = stmt.where(Enrollment.enrolled_at >= since)
    return list(db.scalars(stmt))


def daily_plan(db: Session, user: User) -> dict:
    now = datetime.now(UTC)
    day_ago = now - timedelta(hours=24)
    two_days = now - timedelta(hours=48)

    scores = user_scores(db, user)
    role = db.get(CareerRole, user.target_role_id) if user.target_role_id else None
    fit = compute_role_fit(role, scores) if role else None

    attempts_24h = _recent(db, AssessmentAttempt, user.id, day_ago)
    applications_48h = _recent(db, Application, user.id, two_days)
    enrollments_48h = _recent(db, Enrollment, user.id, two_days)

    recent_activity = bool(attempts_24h or applications_48h or enrollments_48h)

    tasks: list[dict] = []
    if fit and fit["gaps"]:
        gap = fit["gaps"][0]
        tasks.append(
            {
                "id": "close-gap",
                "label": f"Close your {gap['skill'].replace('_', ' ')} gap",
                "hint": f"{gap['current']:.0f} → {gap['required']:.0f} required",
                "href": "/my-path",
                "done": bool(enrollments_48h),
            }
        )
    else:
        tasks.append(
            {
                "id": "take-assessment",
                "label": "Take a baseline skill assessment",
                "hint": "Unlocks role fit and your Skill Passport",
                "href": "/assessments",
                "done": bool(attempts_24h),
            }
        )

    tasks.append(
        {
            "id": "aptitude",
            "label": "Sharpen your aptitude & reasoning",
            "hint": "One timed aptitude set",
            "href": "/practice/aptitude",
            "done": any(
                getattr(a, "assessment_id", None) and a.assessment.type == "aptitude"
                for a in attempts_24h
            )
            if attempts_24h
            else False,
        }
    )
    tasks.append(
        {
            "id": "coding",
            "label": "Solve a coding challenge",
            "hint": "SkillGraph Lab · 20 minutes",
            "href": "/zilolab",
            "done": any(a.assessment.type == "coding" for a in attempts_24h) if attempts_24h else False,
        }
    )
    tasks.append(
        {
            "id": "communication",
            "label": "Practice a Mock Interview session",
            "hint": "CareerPilot MockInterview Agent",
            "href": "/careerpilot/mock-interview",
            "done": any(a.assessment.type == "communication" for a in attempts_24h)
            if attempts_24h
            else False,
        }
    )
    tasks.append(
        {
            "id": "apply",
            "label": "Apply to a matched role",
            "hint": "JobFinder Agent · 70%+ match",
            "href": "/careerpilot/job-finder",
            "done": bool(applications_48h),
        }
    )

    completed = sum(1 for task in tasks if task["done"])
    summary = (
        "You're on pace — here are the highest-impact actions for today."
        if recent_activity
        else "No activity was recorded in the last 24 hours, so ZAssist has prioritized the actions that will get you back on track."
    )

    activity_count = len(attempts_24h) + len(applications_48h) + len(enrollments_48h)
    last_48h = (
        f"{activity_count} {'activity' if activity_count == 1 else 'activities'} logged"
        if recent_activity
        else "No recent activity"
    )

    return {
        "completed": completed,
        "total": len(tasks),
        "tasks": tasks,
        "summary": summary,
        "last_48h": last_48h,
        "role_title": role.title if role else None,
        "readiness": fit["fit_score"] if fit else 0,
        "generated_at": now.isoformat(),
    }
