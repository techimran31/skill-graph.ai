from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.ai.resume_analysis import explain_match
from app.ai.rolefit import compute_role_fit
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.career import CareerRole
from app.models.job import Job
from app.models.user import User
from app.repositories.job_repository import JobRepository
from app.schemas import JobMatch, JobOut
from app.services.skill_service import user_scores

router = APIRouter(prefix="/jobs", tags=["jobs"])


def _match(job: Job, scores: dict[str, float]) -> tuple[float, list[str], list[str]]:
    required = [s for s in (job.required_skills or [])]
    if not required:
        return 0.0, [], []
    matched, missing, total = [], [], 0.0
    for skill in required:
        current = scores.get(skill, 0)
        total += min(current / 70, 1.0)
        if current >= 55:
            matched.append(skill)
        else:
            missing.append(skill)
    return round(total / len(required) * 100, 1), matched, missing


@router.get("", response_model=list[JobOut])
def list_jobs(
    role_slug: str | None = None,
    job_type: str | None = None,
    q: str | None = Query(default=None, max_length=100),
    limit: int = Query(default=50, le=200),
    db: Session = Depends(get_db),
):
    return JobRepository(db).list(role_slug, job_type, q)[:limit]


@router.get("/matches", response_model=list[JobMatch])
def matches(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    scores = user_scores(db, user)
    result = []
    for job in JobRepository(db).list():
        score, _, missing = _match(job, scores)
        result.append(
            JobMatch(
                **JobOut.model_validate(job).model_dump(),
                match_score=score,
                missing_skills=missing,
            )
        )
    return sorted(result, key=lambda j: j.match_score, reverse=True)


@router.get("/{job_id}", response_model=JobMatch)
def job_detail(job_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    job = JobRepository(db).get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")
    scores = user_scores(db, user)
    score, matched, missing = _match(job, scores)
    return JobMatch(
        **JobOut.model_validate(job).model_dump(),
        match_score=score,
        missing_skills=missing,
        description=job.description + "\n\n" + explain_match(job.title, matched, missing, score),
    )


@router.get("/careers/overview", response_model=list[dict])
def career_overview(db: Session = Depends(get_db)):
    roles = list(db.scalars(CareerRole.__table__.select()))
    return roles
