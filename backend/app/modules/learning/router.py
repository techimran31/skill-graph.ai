from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.ai.recommendation import recommend_courses
from app.ai.rolefit import compute_role_fit
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.career import CareerRole
from app.models.learning import Course, Enrollment
from app.models.user import User
from app.schemas import CourseOut, EnrollmentOut, ProgressUpdate, RecommendedCourse
from app.services.skill_service import user_scores

router = APIRouter(prefix="/learning", tags=["learning"])


@router.get("/courses", response_model=list[CourseOut])
def list_courses(
    skill: str | None = None, kind: str | None = None, db: Session = Depends(get_db)
):
    stmt = select(Course)
    if skill:
        stmt = stmt.where(Course.skill == skill)
    if kind:
        stmt = stmt.where(Course.kind == kind)
    return list(db.scalars(stmt.order_by(Course.skill, Course.level)))


@router.get("/recommendations", response_model=list[RecommendedCourse])
def recommendations(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    scores = user_scores(db, user)
    gaps: list[dict] = []
    if user.target_role_id:
        role = db.get(CareerRole, user.target_role_id)
        if role:
            gaps = compute_role_fit(role, scores)["gaps"]
    if not gaps:
        gaps = [
            {"skill": s, "current": v, "required": 80, "gap": max(80 - v, 0), "weight": 1}
            for s, v in scores.items()
        ]
    courses = list(db.scalars(select(Course)))
    return recommend_courses(courses, gaps, scores)


@router.post("/enroll/{course_id}", response_model=EnrollmentOut)
def enroll(
    course_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    course = db.get(Course, course_id)
    if course is None:
        raise HTTPException(status_code=404, detail="Course not found")
    existing = db.scalar(
        select(Enrollment).where(Enrollment.user_id == user.id, Enrollment.course_id == course_id)
    )
    if existing:
        return existing
    enrollment = Enrollment(user_id=user.id, course_id=course_id)
    db.add(enrollment)
    db.commit()
    db.refresh(enrollment)
    return enrollment


@router.get("/enrollments", response_model=list[EnrollmentOut])
def my_enrollments(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return list(
        db.scalars(
            select(Enrollment)
            .where(Enrollment.user_id == user.id)
            .order_by(Enrollment.enrolled_at.desc())
        )
    )


@router.patch("/enrollments/{enrollment_id}", response_model=EnrollmentOut)
def update_progress(
    enrollment_id: int,
    payload: ProgressUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    enrollment = db.get(Enrollment, enrollment_id)
    if enrollment is None or enrollment.user_id != user.id:
        raise HTTPException(status_code=404, detail="Enrollment not found")
    enrollment.progress = payload.progress
    enrollment.status = "completed" if payload.progress >= 100 else "in_progress"
    if enrollment.status == "completed":
        # Completing a course lifts the related skill score toward the next band.
        scores = user_scores(db, user)
        from app.services.skill_service import upsert_skill_scores

        skill = enrollment.course.skill
        current = scores.get(skill, 0)
        bumped = min(max(current + 5, 55), 92)
        upsert_skill_scores(db, user, {skill: bumped}, source="learning")
    db.commit()
    db.refresh(enrollment)
    return enrollment
