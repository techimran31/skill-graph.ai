from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.services.gamification_service import points_summary

router = APIRouter(prefix="/points", tags=["gamification"])


@router.get("", response_model=dict)
def my_points(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Balance, tier progress, discipline streak and ways to earn Ziro Points."""
    return points_summary(db, user)
