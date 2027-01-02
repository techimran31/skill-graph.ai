"""Import all models so SQLAlchemy metadata (and Alembic) can discover them."""

from app.models.assessment import Assessment, AssessmentAttempt, Question
from app.models.career import CareerRole
from app.models.ecosystem import (
    CustomAgent,
    LinkedInAnalysis,
    MentorTopicProgress,
    MentorVideoSession,
    PathModuleProgress,
    Referral,
    UserProject,
)
from app.models.job import Application, Job
from app.models.learning import Course, Enrollment
from app.models.mentor import MentorSession
from app.models.misc import AgentMessage, ContactMessage, Notification, Payment
from app.models.skill import SkillScore
from app.models.user import StudentProfile, User

__all__ = [
    "AgentMessage",
    "Application",
    "Assessment",
    "AssessmentAttempt",
    "CareerRole",
    "ContactMessage",
    "Course",
    "CustomAgent",
    "Enrollment",
    "Job",
    "LinkedInAnalysis",
    "MentorSession",
    "MentorTopicProgress",
    "MentorVideoSession",
    "Notification",
    "PathModuleProgress",
    "Payment",
    "Question",
    "Referral",
    "SkillScore",
    "StudentProfile",
    "User",
    "UserProject",
]
