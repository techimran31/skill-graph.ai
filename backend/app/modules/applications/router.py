from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.permissions import require_plan
from app.core.security import get_current_user
from app.models.job import APPLICATION_STATUSES, Application, Job
from app.models.user import User
from app.schemas import ApplicationCreate, ApplicationOut, ApplicationUpdate
from app.services.skill_service import notify, user_scores

router = APIRouter(prefix="/applications", tags=["applications"])


def _match_score(job: Job, scores: dict[str, float]) -> float:
    required = job.required_skills or []
    if not required:
        return 0.0
    total = sum(min(scores.get(s, 0) / 70, 1.0) for s in required)
    return round(total / len(required) * 100, 1)


@router.get("", response_model=list[ApplicationOut])
def my_applications(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return list(
        db.scalars(
            select(Application)
            .where(Application.user_id == user.id)
            .order_by(Application.updated_at.desc())
        )
    )


@router.post("", response_model=ApplicationOut, status_code=201)
def create_application(
    payload: ApplicationCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    job = db.get(Job, payload.job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")
    existing = db.scalar(
        select(Application).where(Application.user_id == user.id, Application.job_id == job.id)
    )
    if existing:
        raise HTTPException(status_code=409, detail="Already tracking this job")
    application = Application(
        user_id=user.id,
        job_id=job.id,
        match_score=_match_score(job, user_scores(db, user)),
        notes=payload.notes,
        status="applied",
    )
    db.add(application)
    notify(db, user.id, "Application tracked", f"{job.title} at {job.company}.", "/auto-apply")
    db.commit()
    db.refresh(application)
    return application


@router.patch("/{application_id}", response_model=ApplicationOut)
def update_application(
    application_id: int,
    payload: ApplicationUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    application = db.get(Application, application_id)
    if application is None or application.user_id != user.id:
        raise HTTPException(status_code=404, detail="Application not found")
    if payload.status not in APPLICATION_STATUSES:
        raise HTTPException(status_code=422, detail=f"status must be one of {APPLICATION_STATUSES}")
    application.status = payload.status
    if payload.notes is not None:
        application.notes = payload.notes
    db.commit()
    db.refresh(application)
    return application


@router.delete("/{application_id}", status_code=204)
def delete_application(
    application_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    application = db.get(Application, application_id)
    if application is None or application.user_id != user.id:
        raise HTTPException(status_code=404, detail="Application not found")
    db.delete(application)
    db.commit()


@router.post("/auto-apply", response_model=list[ApplicationOut])
def auto_apply(
    min_match: int = 70,
    limit: int = 5,
    user: User = Depends(require_plan("pro")),
    db: Session = Depends(get_db),
):
    """Queue applications for the best-matching, not-yet-tracked jobs."""
    scores = user_scores(db, user)
    tracked = {a.job_id for a in db.scalars(select(Application).where(Application.user_id == user.id))}
    candidates = []
    for job in db.scalars(select(Job)):
        if job.id in tracked:
            continue
        score = _match_score(job, scores)
        if score >= min_match:
            candidates.append((score, job))
    candidates.sort(key=lambda pair: pair[0], reverse=True)

    created = []
    for score, job in candidates[:limit]:
        application = Application(
            user_id=user.id,
            job_id=job.id,
            match_score=score,
            auto_applied=True,
            status="applied",
            notes="Auto-applied by SkillGraph.AI Agent",
        )
        db.add(application)
        created.append(application)
    if created:
        notify(
            db,
            user.id,
            "Auto-Apply completed",
            f"{len(created)} application(s) submitted for roles matching {min_match}%+.",
            "/auto-apply",
        )
    db.commit()
    for application in created:
        db.refresh(application)
    return created
