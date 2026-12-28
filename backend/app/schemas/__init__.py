from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ---------- auth / users ----------
class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=2, max_length=255)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserOut"


class ProfileUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=255)
    phone: str | None = None
    college: str | None = None
    degree: str | None = None
    graduation_year: int | None = Field(default=None, ge=1990, le=2100)
    location: str | None = None
    bio: str | None = None
    linkedin_url: str | None = None
    github_url: str | None = None
    resume_text: str | None = None
    self_reported_skills: list[str] | None = None


class ProfileOut(ORMModel):
    phone: str | None = None
    college: str | None = None
    degree: str | None = None
    graduation_year: int | None = None
    location: str | None = None
    bio: str | None = None
    linkedin_url: str | None = None
    github_url: str | None = None
    resume_text: str | None = None
    self_reported_skills: list = []
    passport_slug: str | None = None


class UserOut(ORMModel):
    id: int
    email: EmailStr
    full_name: str
    role: str
    plan: str
    target_role_id: int | None = None
    created_at: datetime
    profile: ProfileOut | None = None


class RoleSelection(BaseModel):
    role_id: int


# ---------- careers ----------
class CareerRoleOut(ORMModel):
    id: int
    slug: str
    title: str
    description: str
    required_skills: dict
    avg_salary: str | None = None


# ---------- assessments ----------
class QuestionPublic(ORMModel):
    id: int
    kind: str
    prompt: str
    skill: str
    difficulty: str
    options: list | None = None
    starter_code: str | None = None
    function_name: str | None = None
    test_cases: list | None = None


class AssessmentOut(ORMModel):
    id: int
    title: str
    type: str
    description: str
    duration_minutes: int
    role_slug: str | None = None
    questions: list[QuestionPublic] = []


class AssessmentSummary(ORMModel):
    id: int
    title: str
    type: str
    description: str
    duration_minutes: int
    role_slug: str | None = None


class AttemptSubmit(BaseModel):
    # question_id -> answer (option index, source code, or free text)
    answers: dict[str, str] = Field(default_factory=dict)


class AttemptOut(ORMModel):
    id: int
    assessment_id: int
    score: float
    skill_scores: dict
    feedback: dict
    completed_at: datetime


# ---------- skills / role fit ----------
class SkillScoreOut(ORMModel):
    skill: str
    score: float
    source: str
    updated_at: datetime


class SkillGap(BaseModel):
    skill: str
    current: float
    required: float
    gap: float
    weight: float


class RoleFitOut(BaseModel):
    role_slug: str
    role_title: str
    fit_score: float
    readiness: str
    matched_skills: list[str]
    gaps: list[SkillGap]
    strengths: list[str]


# ---------- learning ----------
class CourseOut(ORMModel):
    id: int
    title: str
    skill: str
    level: str
    kind: str
    provider: str
    url: str | None = None
    duration_hours: int
    description: str


class RecommendedCourse(CourseOut):
    reason: str
    priority: int


class EnrollmentOut(ORMModel):
    id: int
    course_id: int
    progress: int
    status: str
    enrolled_at: datetime
    course: CourseOut


class ProgressUpdate(BaseModel):
    progress: int = Field(ge=0, le=100)


# ---------- passport ----------
class PassportSkill(BaseModel):
    skill: str
    score: float
    status: str  # strong | developing | gap
    source: str


class PassportOut(BaseModel):
    slug: str
    name: str
    headline: str
    generated_at: datetime
    target_role: str | None
    readiness_score: float
    readiness_label: str
    overall_score: float
    skills: list[PassportSkill]
    assessments_completed: int
    learning_hours: int
    strengths: list[str]
    gaps: list[str]
    recommendations: list[str]


# ---------- jobs ----------
class JobOut(ORMModel):
    id: int
    title: str
    company: str
    location: str
    job_type: str
    role_slug: str
    required_skills: list
    salary: str | None = None
    description: str
    apply_url: str | None = None
    posted_at: datetime


class JobMatch(JobOut):
    match_score: float
    missing_skills: list[str]


class ApplicationCreate(BaseModel):
    job_id: int
    notes: str | None = None


class ApplicationUpdate(BaseModel):
    status: str
    notes: str | None = None


class ApplicationOut(ORMModel):
    id: int
    job_id: int
    status: str
    match_score: float
    auto_applied: bool
    notes: str | None = None
    created_at: datetime
    updated_at: datetime
    job: JobOut


# ---------- misc ----------
class NotificationOut(ORMModel):
    id: int
    title: str
    message: str
    link: str | None = None
    is_read: bool
    created_at: datetime


class ContactCreate(BaseModel):
    name: str = Field(min_length=2, max_length=255)
    email: EmailStr
    subject: str = ""
    message: str = Field(min_length=5)


class CheckoutRequest(BaseModel):
    plan: str  # pro | premium


class PaymentOut(ORMModel):
    id: int
    plan: str
    amount: int
    currency: str
    status: str
    provider_ref: str
    created_at: datetime


class AgentChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)


class AgentChatResponse(BaseModel):
    agent_key: str
    reply: str


class AgentMessageOut(ORMModel):
    id: int
    agent_key: str
    sender: str
    content: str
    created_at: datetime


class MentorReplyRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)


class CodingRunRequest(BaseModel):
    language: str = "python"
    code: str
    question_id: int | None = None


class CodingRunResult(BaseModel):
    passed: int
    total: int
    results: list[dict]
    stdout: str
    stderr: str


TokenResponse.model_rebuild()
