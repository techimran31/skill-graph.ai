from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.ai.rolefit import compute_role_fit
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.career import CareerRole
from app.models.user import User
from app.schemas import CareerRoleOut, RoleFitOut
from app.services.skill_service import user_scores

router = APIRouter(prefix="/role-fit", tags=["role-fit"])


@router.get("/roles", response_model=list[CareerRoleOut])
def list_roles(db: Session = Depends(get_db)):
    return list(db.scalars(select(CareerRole).order_by(CareerRole.title)))


@router.get("", response_model=RoleFitOut)
def my_role_fit(
    role_id: int | None = None, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    target = role_id or user.target_role_id
    if not target:
        raise HTTPException(status_code=400, detail="Select a target role first")
    role = db.get(CareerRole, target)
    if role is None:
        raise HTTPException(status_code=404, detail="Role not found")
    return compute_role_fit(role, user_scores(db, user))


@router.get("/compare", response_model=list[RoleFitOut])
def compare_roles(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Rank every role by fit for the user's current skill profile."""
    scores = user_scores(db, user)
    results = [compute_role_fit(role, scores) for role in db.scalars(select(CareerRole))]
    return sorted(results, key=lambda r: r["fit_score"], reverse=True)
