from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.schemas import PassportOut
from app.services.passport_service import build_passport, ensure_slug

router = APIRouter(prefix="/passport", tags=["passport"])


@router.get("", response_model=PassportOut)
def my_passport(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    passport = build_passport(user, db)
    db.commit()
    return passport


@router.post("/share", response_model=dict)
def share_passport(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    slug = ensure_slug(user, db)
    db.commit()
    return {"slug": slug, "url": f"/skill-passport/{slug}"}


@router.get("/public/{slug}", response_model=PassportOut)
def public_passport(slug: str, db: Session = Depends(get_db)):
    user = UserRepository(db).by_passport_slug(slug)
    if user is None:
        raise HTTPException(status_code=404, detail="Passport not found")
    return build_passport(user, db)
