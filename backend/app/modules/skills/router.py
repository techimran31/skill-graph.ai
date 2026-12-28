from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.skill import SkillScore
from app.models.user import User
from app.schemas import SkillScoreOut

router = APIRouter(prefix="/skills", tags=["skills"])


@router.get("", response_model=list[SkillScoreOut])
def my_skills(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return list(
        db.scalars(
            select(SkillScore).where(SkillScore.user_id == user.id).order_by(SkillScore.score.desc())
        )
    )


@router.get("/taxonomy", response_model=dict)
def taxonomy():
    from app.ai.resume_analysis import SKILL_KEYWORDS

    return {skill: keywords for skill, keywords in SKILL_KEYWORDS.items()}
