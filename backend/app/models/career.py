from sqlalchemy import JSON, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class CareerRole(Base):
    """A target job role, e.g. Data Analyst.

    ``required_skills`` maps skill key -> {"level": 0-100, "weight": float}.
    """

    __tablename__ = "career_roles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    slug: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text, default="")
    required_skills: Mapped[dict] = mapped_column(JSON, default=dict)
    avg_salary: Mapped[str | None] = mapped_column(String(100), nullable=True)
