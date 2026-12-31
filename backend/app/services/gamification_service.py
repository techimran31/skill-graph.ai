"""Ziro Points: a transparent, activity-derived rewards ledger.

Points are computed from verified activity rather than stored counters, so the
wallet can never drift from what the student actually did.
"""

from datetime import UTC, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.assessment import Assessment, AssessmentAttempt
from app.models.job import Application
from app.models.learning import Enrollment
from app.models.skill import SkillScore
from app.models.user import User

TIERS = [
    {"key": "starter", "label": "Starter Tier", "min": 0},
    {"key": "explorer", "label": "Explorer Tier", "min": 1000},
    {"key": "achiever", "label": "Achiever Tier", "min": 3000},
]

POINTS = {"assessment": 5, "coding": 10, "course": 15, "application": 3, "communication": 5}

EARN_METHODS = [
    {"key": "mock_interview", "label": "MockInterview Agent", "desc": "Score-tiered reward per completed mock interview", "points": "5-25 ZP", "href": "/careerpilot/mock-interview"},
    {"key": "assignment", "label": "Complete Learning Module", "desc": "Complete a module in My Path", "points": "+15 ZP", "href": "/my-path"},
    {"key": "rolefit", "label": "RoleFit Exam", "desc": "Once per role exam", "points": "+25 ZP", "href": "/role-fit"},
    {"key": "buildai", "label": "BuildAI Project Milestone", "desc": "Complete project milestones", "points": "10-30 ZP", "href": "/buildai-projects"},
    {"key": "zilolab", "label": "SkillGraph Lab Practice", "desc": "Per coding submission", "points": "Up to 50 ZP / day", "href": "/zilolab"},
    {"key": "aptitude", "label": "Aptitude Practice Set", "desc": "Once daily", "points": "5 ZP / day", "href": "/practice/aptitude"},
    {"key": "referral", "label": "Refer & Earn ₹2500", "desc": "Invite friends to SkillGraph.AI", "points": "+100 ZP", "href": "/refer-earn"},
    {"key": "attendance", "label": "Learning Streak Milestones", "desc": "7 / 14 / 30 day streaks", "points": "10 / 25 / 150 ZP", "href": "/dashboard"},
]


def _activity(db: Session, user: User) -> list[tuple[datetime, int, str]]:
    """(occurred_at, points, source) tuples for every earning event."""
    events: list[tuple[datetime, int, str]] = []

    attempts = db.execute(
        select(AssessmentAttempt, Assessment.type)
        .join(Assessment, Assessment.id == AssessmentAttempt.assessment_id)
        .where(AssessmentAttempt.user_id == user.id)
    ).all()
    for attempt, assessment_type in attempts:
        points = POINTS["coding"] if assessment_type == "coding" else POINTS["assessment"]
        events.append((attempt.completed_at, points, f"assessment_{assessment_type}"))

    enrollments = db.scalars(
        select(Enrollment).where(Enrollment.user_id == user.id, Enrollment.status == "completed")
    )
    for enrollment in enrollments:
        events.append((enrollment.enrolled_at, POINTS["course"], "course_completed"))

    applications = db.scalars(select(Application).where(Application.user_id == user.id))
    for application in applications:
        events.append((application.created_at, POINTS["application"], "application"))

    return events


def _as_utc(value: datetime) -> datetime:
    return value if value.tzinfo else value.replace(tzinfo=UTC)


def points_summary(db: Session, user: User) -> dict:
    now = datetime.now(UTC)
    events = [( _as_utc(when), pts, source) for when, pts, source in _activity(db, user)]
    events.sort(key=lambda e: e[0], reverse=True)

    lifetime = sum(pts for _, pts, _ in events)
    today = sum(pts for when, pts, _ in events if when.date() == now.date())
    week = sum(pts for when, pts, _ in events if when >= now - timedelta(days=7))

    active_days = {when.date() for when, _, _ in events if when >= now - timedelta(days=6)}
    discipline_days = len(active_days)

    tier = TIERS[0]
    for candidate in TIERS:
        if lifetime >= candidate["min"]:
            tier = candidate
    next_tier = next((t for t in TIERS if t["min"] > lifetime), None)
    next_tier_at = next_tier["min"] if next_tier else None
    tier_progress = 100 if next_tier_at is None else round(lifetime / next_tier_at * 100, 1)

    skills = db.scalar(select(SkillScore).where(SkillScore.user_id == user.id).limit(1))

    return {
        "balance": lifetime,
        "lifetime": lifetime,
        "today": today,
        "week": week,
        "tier": tier,
        "next_tier": next_tier,
        "next_tier_at": next_tier_at,
        "points_to_next_tier": max((next_tier_at or lifetime) - lifetime, 0),
        "tier_progress": tier_progress,
        "discipline_days": discipline_days,
        "has_skill_data": skills is not None,
        "earn_methods": EARN_METHODS,
        "recent": [
            {"when": when.isoformat(), "points": pts, "source": source}
            for when, pts, source in events[:8]
        ],
    }
