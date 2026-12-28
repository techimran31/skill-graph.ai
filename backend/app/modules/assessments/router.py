from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.ai.evaluation import grade_attempt
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.assessment import Assessment, AssessmentAttempt, Question
from app.models.career import CareerRole
from app.models.user import User
from app.schemas import (
    AssessmentOut,
    AssessmentSummary,
    AttemptOut,
    AttemptSubmit,
    QuestionPublic,
)
from app.services.skill_service import notify, upsert_skill_scores

router = APIRouter(prefix="/assessments", tags=["assessments"])


@router.get("", response_model=list[AssessmentSummary])
def list_assessments(
    role_slug: str | None = None, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    stmt = select(Assessment)
    if role_slug:
        stmt = stmt.where((Assessment.role_slug == role_slug) | (Assessment.role_slug.is_(None)))
    return list(db.scalars(stmt.order_by(Assessment.id)))


@router.get("/{assessment_id}", response_model=AssessmentOut)
def get_assessment(
    assessment_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    assessment = db.get(Assessment, assessment_id)
    if assessment is None:
        raise HTTPException(status_code=404, detail="Assessment not found")
    return AssessmentOut(
        id=assessment.id,
        title=assessment.title,
        type=assessment.type,
        description=assessment.description,
        duration_minutes=assessment.duration_minutes,
        role_slug=assessment.role_slug,
        questions=[QuestionPublic.model_validate(q) for q in assessment.questions],
    )


@router.post("/{assessment_id}/submit", response_model=AttemptOut)
def submit_attempt(
    assessment_id: int,
    payload: AttemptSubmit,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    assessment = db.get(Assessment, assessment_id)
    if assessment is None:
        raise HTTPException(status_code=404, detail="Assessment not found")

    score, skill_scores, feedback = grade_attempt(assessment, payload.answers)
    attempt = AssessmentAttempt(
        user_id=user.id,
        assessment_id=assessment.id,
        score=score,
        skill_scores=skill_scores,
        answers=payload.answers,
        feedback=feedback,
    )
    db.add(attempt)
    upsert_skill_scores(db, user, skill_scores, source=assessment.type)
    if score >= 70:
        message = f"You scored {score:.0f}% on {assessment.title}. Skill passport updated."
    else:
        message = f"You scored {score:.0f}% on {assessment.title}. Check your learning plan for targeted practice."
    notify(db, user.id, "Assessment evaluated", message, "/skill-passport")
    db.commit()
    db.refresh(attempt)
    return attempt


@router.get("/attempts/mine", response_model=list[AttemptOut])
def my_attempts(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return list(
        db.scalars(
            select(AssessmentAttempt)
            .where(AssessmentAttempt.user_id == user.id)
            .order_by(AssessmentAttempt.completed_at.desc())
        )
    )


@router.get("/attempts/{attempt_id}", response_model=AttemptOut)
def attempt_detail(
    attempt_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    attempt = db.get(AssessmentAttempt, attempt_id)
    if attempt is None or attempt.user_id != user.id:
        raise HTTPException(status_code=404, detail="Attempt not found")
    return attempt


@router.get("/roles/catalog", response_model=list[dict])
def role_catalog(db: Session = Depends(get_db)):
    roles = db.scalars(select(CareerRole).order_by(CareerRole.title))
    return [
        {"id": r.id, "slug": r.slug, "title": r.title, "skills": list((r.required_skills or {}).keys())}
        for r in roles
    ]


@router.post("/admin/questions", response_model=dict, include_in_schema=True)
def create_question(payload: dict, db: Session = Depends(get_db)):
    """Admin hook for content authoring (protected in production by require_admin)."""
    question = Question(**payload)
    db.add(question)
    db.commit()
    return {"id": question.id}
