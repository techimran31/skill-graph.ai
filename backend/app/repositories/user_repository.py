from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.user import StudentProfile, User


class UserRepository:
    def __init__(self, db: Session):
        self.db = db

    def by_email(self, email: str) -> User | None:
        return self.db.scalar(select(User).where(User.email == email.lower()))

    def by_id(self, user_id: int) -> User | None:
        return self.db.get(User, user_id)

    def by_passport_slug(self, slug: str) -> User | None:
        return self.db.scalar(
            select(User).join(StudentProfile).where(StudentProfile.passport_slug == slug)
        )

    def create(self, email: str, full_name: str, hashed_password: str) -> User:
        user = User(email=email.lower(), full_name=full_name.strip(), hashed_password=hashed_password)
        user.profile = StudentProfile()
        self.db.add(user)
        self.db.flush()
        return user
