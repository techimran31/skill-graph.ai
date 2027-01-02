from datetime import datetime

from sqlalchemy import JSON, Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.models.user import utcnow


class PathModuleProgress(Base):
    __tablename__ = "path_module_progress"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    path_slug: Mapped[str] = mapped_column(String(100), index=True)
    module_key: Mapped[str] = mapped_column(String(120), index=True)
    completed: Mapped[bool] = mapped_column(Boolean, default=True)
    completed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class Referral(Base):
    __tablename__ = "referrals"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    referrer_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    referred_name: Mapped[str] = mapped_column(String(255))
    referred_email: Mapped[str] = mapped_column(String(255), index=True)
    referral_code: Mapped[str] = mapped_column(String(64), index=True)
    status: Mapped[str] = mapped_column(String(30), default="invited")  # invited | registered | converted
    reward_amount: Mapped[int] = mapped_column(Integer, default=0)  # INR
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class UserProject(Base):
    __tablename__ = "user_projects"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    slug: Mapped[str] = mapped_column(String(120), index=True)
    title: Mapped[str] = mapped_column(String(255))
    category: Mapped[str] = mapped_column(String(100), default="AI & ML")
    difficulty: Mapped[str] = mapped_column(String(30), default="intermediate")
    role_slug: Mapped[str] = mapped_column(String(100), default="ai-developer")
    description: Mapped[str] = mapped_column(Text, default="")
    tech_stack: Mapped[list] = mapped_column(JSON, default=list)
    github_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    published: Mapped[bool] = mapped_column(Boolean, default=False)
    progress: Mapped[int] = mapped_column(Integer, default=0)
    tasks: Mapped[list] = mapped_column(JSON, default=list)
    notes: Mapped[str] = mapped_column(Text, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class CustomAgent(Base):
    __tablename__ = "custom_agents"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String(120))
    role: Mapped[str] = mapped_column(String(120))
    objective: Mapped[str] = mapped_column(Text, default="")
    instructions: Mapped[str] = mapped_column(Text, default="")
    model: Mapped[str] = mapped_column(String(80), default="SkillGraph-LLM-Pro")
    workflow_type: Mapped[str] = mapped_column(String(30), default="single")  # single | multi-agent
    tools: Mapped[list] = mapped_column(JSON, default=list)
    memory_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    eval_score: Mapped[int] = mapped_column(Integer, default=88)
    runs_count: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class LinkedInAnalysis(Base):
    __tablename__ = "linkedin_analyses"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    headline: Mapped[str] = mapped_column(String(500), default="")
    about: Mapped[str] = mapped_column(Text, default="")
    skills: Mapped[list] = mapped_column(JSON, default=list)
    experience_years: Mapped[int] = mapped_column(Integer, default=0)
    score: Mapped[int] = mapped_column(Integer, default=0)
    feedback: Mapped[dict] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class MentorVideoSession(Base):
    __tablename__ = "mentor_video_sessions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    mentor_key: Mapped[str] = mapped_column(String(60), index=True)
    mentor_name: Mapped[str] = mapped_column(String(120))
    duration_seconds: Mapped[int] = mapped_column(Integer, default=0)
    topics: Mapped[list] = mapped_column(JSON, default=list)
    summary: Mapped[str] = mapped_column(Text, default="")
    feedback: Mapped[str] = mapped_column(Text, default="")
    next_steps: Mapped[list] = mapped_column(JSON, default=list)
    transcript: Mapped[list] = mapped_column(JSON, default=list)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class MentorTopicProgress(Base):
    """Per-user, per-mentor, per-topic learning & assessment progress.

    A topic is marked ``completed=True`` only after:
    1. ``teaching_completed`` is True,
    2. ``exercises_completed`` is True, and
    3. ``assessment_passed`` is True.
    """

    __tablename__ = "mentor_topic_progress"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    mentor_key: Mapped[str] = mapped_column(String(60), index=True)
    path_slug: Mapped[str] = mapped_column(String(100), index=True, default="general")
    module_key: Mapped[str] = mapped_column(String(120), index=True)
    topic_id: Mapped[str] = mapped_column(String(160), index=True)
    teaching_completed: Mapped[bool] = mapped_column(Boolean, default=False)
    exercises_attempted: Mapped[int] = mapped_column(Integer, default=0)
    exercises_completed: Mapped[bool] = mapped_column(Boolean, default=False)
    assessment_score: Mapped[int | None] = mapped_column(Integer, nullable=True)
    assessment_passed: Mapped[bool] = mapped_column(Boolean, default=False)
    completed: Mapped[bool] = mapped_column(Boolean, default=False)
    learning_seconds: Mapped[int] = mapped_column(Integer, default=0)
    accuracy_pct: Mapped[int | None] = mapped_column(Integer, nullable=True)
    avg_solve_seconds: Mapped[int | None] = mapped_column(Integer, nullable=True)
    weak_areas: Mapped[list] = mapped_column(JSON, default=list)
    last_stage: Mapped[str] = mapped_column(String(60), default="concept")
    notes: Mapped[dict] = mapped_column(JSON, default=dict)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)
