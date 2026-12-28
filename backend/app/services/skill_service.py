from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.misc import Notification
from app.models.skill import SkillScore
from app.models.user import User


def upsert_skill_scores(
    db: Session, user: User, scores: dict[str, float], source: str = "assessment"
) -> None:
    """Store the best-known score per skill (latest assessment wins)."""
    if not scores:
        return
    existing = {
        row.skill: row
        for row in db.scalars(select(SkillScore).where(SkillScore.user_id == user.id))
    }
    for skill, score in scores.items():
        row = existing.get(skill)
        if row is None:
            db.add(SkillScore(user_id=user.id, skill=skill, score=score, source=source))
        else:
            row.score = score
            row.source = source
    db.flush()


def user_scores(db: Session, user: User) -> dict[str, float]:
    rows = db.scalars(select(SkillScore).where(SkillScore.user_id == user.id))
    return {row.skill: row.score for row in rows}


def notify(db: Session, user_id: int, title: str, message: str, link: str | None = None) -> None:
    db.add(Notification(user_id=user_id, title=title, message=message, link=link))
    db.flush()
