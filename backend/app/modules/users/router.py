from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.ai.resume_analysis import resume_summary
from app.core.database import get_db
from app.core.security import get_current_user, hash_password, verify_password
from app.models.career import CareerRole
from app.models.user import User
from app.repositories import apply_to_user
from app.repositories.user_repository import UserRepository
from app.schemas import ProfileOut, ProfileUpdate, RoleSelection, UserOut
from app.services.skill_service import notify

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user


@router.patch("/me/profile", response_model=UserOut)
def update_profile(
    payload: ProfileUpdate, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    data = payload.model_dump(exclude_unset=True)
    full_name = data.pop("full_name", None)
    if full_name:
        user.full_name = full_name
    apply_to_user(user, data)
    db.commit()
    db.refresh(user)
    return user


@router.post("/me/role", response_model=UserOut)
def select_role(
    payload: RoleSelection, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    role = db.get(CareerRole, payload.role_id)
    if role is None:
        raise HTTPException(status_code=404, detail="Role not found")
    user.target_role_id = role.id
    notify(db, user.id, "Target role set", f"Your roadmap is now tuned for {role.title}.", "/role-fit")
    db.commit()
    db.refresh(user)
    return user


@router.post("/me/resume", response_model=dict)
def analyze_resume(
    payload: ProfileUpdate, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    """Store resume text and return an analysis (skills, score, tips)."""
    text = payload.resume_text or ""
    if len(text.strip()) < 20:
        raise HTTPException(status_code=422, detail="Resume text is too short to analyse")
    user.profile.resume_text = text
    analysis = resume_summary(text)
    db.commit()
    return analysis


@router.post("/me/password", response_model=dict)
def change_password(
    payload: dict, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    current = str(payload.get("current_password", ""))
    new = str(payload.get("new_password", ""))
    if not verify_password(current, user.hashed_password):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    if len(new) < 8:
        raise HTTPException(status_code=422, detail="New password must be at least 8 characters")
    user.hashed_password = hash_password(new)
    db.commit()
    return {"ok": True, "message": "Password updated"}


@router.get("/{user_id}/public", response_model=ProfileOut)
def public_profile(user_id: int, db: Session = Depends(get_db)):
    """Public candidate profile — hides contact details."""
    user = UserRepository(db).by_id(user_id)
    if not user or user.profile is None:
        raise HTTPException(status_code=404, detail="Profile not found")
    profile = ProfileOut.model_validate(user.profile)
    profile.resume_text = None
    return profile
