from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.job import Job


class JobRepository:
    def __init__(self, db: Session):
        self.db = db

    def list(self, role_slug: str | None = None, job_type: str | None = None, q: str | None = None) -> list[Job]:
        stmt = select(Job)
        if role_slug:
            stmt = stmt.where(Job.role_slug == role_slug)
        if job_type:
            stmt = stmt.where(Job.job_type == job_type)
        if q:
            like = f"%{q.lower()}%"
            stmt = stmt.where(Job.title.ilike(like) | Job.company.ilike(like))
        return list(self.db.scalars(stmt.order_by(Job.posted_at.desc())))

    def get(self, job_id: int) -> Job | None:
        return self.db.get(Job, job_id)
