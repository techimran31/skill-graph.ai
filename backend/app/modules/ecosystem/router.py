import asyncio
from datetime import UTC, datetime

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.ai.llm_service import llm_service
from app.ai.rolefit import compute_role_fit
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.assessment import Assessment, AssessmentAttempt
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
from app.models.learning import Enrollment
from app.models.skill import SkillScore
from app.models.user import User
from app.modules.mentors.syllabus import find_topic, first_topic, get_syllabus_for_mentor
from app.modules.mentors.teaching_engine import (
    build_topic_lesson,
    build_whiteboard_for_stage,
    evaluate_assessment,
    evaluate_exercise,
    localized_greeting,
    localized_turn_reply,
)
from app.services.gamification_service import points_summary
from app.services.skill_service import user_scores

router = APIRouter(prefix="/ecosystem", tags=["ecosystem"])

CAREER_PATHS = [
    {
        "slug": "ai-developer",
        "title": "AI Developer",
        "tagline": "Build production LLM apps, RAG pipelines, and AI APIs.",
        "overview": "Master Python, prompt engineering, LLM integration, Retrieval-Augmented Generation (RAG), and scalable AI API deployment to ship real-world AI-powered software.",
        "estimated_duration": "16 Weeks",
        "salary_range": "₹10-22 LPA",
        "skills": ["Python Programming", "AI Application Development", "LLM Integration", "Prompt Engineering", "RAG Application Development", "AI APIs & Deployment", "AI-Powered App Dev"],
        "job_roles": ["AI Application Developer", "LLM Engineer", "Generative AI Developer", "Python AI Developer"],
        "modules": [
            {"key": "aid-1", "level": "Beginner", "title": "Python Programming & Async Foundations", "duration": "3 weeks", "exercise": "Build a CLI async API client with type hints and error handling."},
            {"key": "aid-2", "level": "Beginner", "title": "Prompt Engineering & Structured Outputs", "duration": "2 weeks", "exercise": "Design few-shot and JSON-schema prompts for extraction tasks."},
            {"key": "aid-3", "level": "Intermediate", "title": "LLM Integration & Streaming APIs", "duration": "3 weeks", "exercise": "Build a FastAPI streaming chat endpoint with token tracking."},
            {"key": "aid-4", "level": "Intermediate", "title": "RAG Application Development & Vector DBs", "duration": "4 weeks", "exercise": "Implement hybrid chunking + vector search Q&A over PDFs."},
            {"key": "aid-5", "level": "Advanced", "title": "AI APIs, Evaluation & Cloud Deployment", "duration": "4 weeks", "exercise": "Deploy a containerized AI microservice with automated evals."},
        ],
        "projects": ["Enterprise Document RAG Assistant", "AI Code Review & PR Summarizer API", "Multi-Modal Customer Support Copilot"],
    },
    {
        "slug": "ai-engineer",
        "title": "AI Engineer",
        "tagline": "Architect ML/DL models, multi-agent systems, and MLOps.",
        "overview": "Go deep into advanced Python, machine learning, deep learning, neural networks, generative AI, RAG architecture, multi-agent orchestration, and MLOps.",
        "estimated_duration": "24 Weeks",
        "salary_range": "₹14-28 LPA",
        "skills": ["Advanced Python", "Machine Learning", "Deep Learning", "Neural Networks", "Generative AI", "RAG Architecture", "AI Agents & Multi-Agent Systems", "Model Deployment & MLOps"],
        "job_roles": ["AI Engineer", "Machine Learning Engineer", "Applied AI Scientist", "MLOps Engineer"],
        "modules": [
            {"key": "aie-1", "level": "Beginner", "title": "Advanced Python & Numerical Computing", "duration": "3 weeks", "exercise": "Implement vectorized matrix operations and custom data loaders."},
            {"key": "aie-2", "level": "Intermediate", "title": "Machine Learning & Classical Algorithms", "duration": "5 weeks", "exercise": "Train & tune gradient-boosted ensembles with cross-validation."},
            {"key": "aie-3", "level": "Intermediate", "title": "Deep Learning & Neural Networks (PyTorch)", "duration": "5 weeks", "exercise": "Build and train a transformer encoder from scratch."},
            {"key": "aie-4", "level": "Advanced", "title": "Generative AI, RAG Architecture & Fine-Tuning", "duration": "5 weeks", "exercise": "Fine-tune an open-weights LLM with LoRA and evaluate RAGAS."},
            {"key": "aie-5", "level": "Advanced", "title": "Multi-Agent Systems & Production MLOps", "duration": "6 weeks", "exercise": "Orchestrate planner-executor agents with Docker & model monitoring."},
        ],
        "projects": ["Autonomous Research Multi-Agent System", "Domain-Fine-Tuned Medical RAG Engine", "Real-Time Fraud Detection MLOps Pipeline"],
    },
    {
        "slug": "data-analytics",
        "title": "Data Analytics",
        "tagline": "Turn raw datasets into executive insights with SQL, Python, Excel & Power BI.",
        "overview": "Develop end-to-end analytical fluency across SQL, database management, Excel, Power BI, Pandas, NumPy, statistical analysis, and business intelligence reporting.",
        "estimated_duration": "14 Weeks",
        "salary_range": "₹6-12 LPA",
        "skills": ["Python for Data Analytics", "SQL & Database Management", "Excel & Power BI", "Pandas & NumPy", "Data Cleaning & Preprocessing", "Data Visualization", "Statistical Analysis", "Business Intelligence & Reporting"],
        "job_roles": ["Data Analyst", "Business Intelligence Analyst", "Product Analyst", "Operations Analyst"],
        "modules": [
            {"key": "da-1", "level": "Beginner", "title": "SQL & Relational Database Management", "duration": "3 weeks", "exercise": "Write 25 window-function and CTE queries on e-commerce sales data."},
            {"key": "da-2", "level": "Beginner", "title": "Excel Modelling & Power BI Dashboards", "duration": "3 weeks", "exercise": "Build an interactive executive KPI dashboard with DAX measures."},
            {"key": "da-3", "level": "Intermediate", "title": "Python, Pandas & NumPy for Data Cleaning", "duration": "3 weeks", "exercise": "Clean and merge 5 messy CSV/JSON datasets into an analysis-ready table."},
            {"key": "da-4", "level": "Intermediate", "title": "Statistical Analysis & Hypothesis Testing", "duration": "3 weeks", "exercise": "Analyze an A/B test experiment and compute confidence intervals."},
            {"key": "da-5", "level": "Advanced", "title": "BI Storytelling & Stakeholder Reporting", "duration": "2 weeks", "exercise": "Deliver a complete retention & cohort analysis presentation."},
        ],
        "projects": ["E-Commerce Revenue & Cohort BI Suite", "Supply Chain Bottleneck Diagnostic Dashboard", "Marketing Funnel & A/B Test Analyzer"],
    },
    {
        "slug": "data-science",
        "title": "Data Science",
        "tagline": "Solve predictive problems with statistics, EDA, ML, and deep learning.",
        "overview": "Build rigorous foundations in Python, probability & statistics, exploratory data analysis, feature engineering, supervised/unsupervised ML, deep learning, and model deployment.",
        "estimated_duration": "20 Weeks",
        "salary_range": "₹10-22 LPA",
        "skills": ["Python Programming", "Statistics & Probability", "Data Preprocessing", "Exploratory Data Analysis", "Feature Engineering", "Supervised & Unsupervised ML", "Deep Learning", "Model Evaluation & Deployment"],
        "job_roles": ["Data Scientist", "Quantitative Analyst", "Decision Scientist", "ML Data Scientist"],
        "modules": [
            {"key": "ds-1", "level": "Beginner", "title": "Python, Statistics & Probability Foundations", "duration": "4 weeks", "exercise": "Simulate distributions and run Bayesian & frequentist tests."},
            {"key": "ds-2", "level": "Beginner", "title": "Data Preprocessing & Exploratory Data Analysis", "duration": "3 weeks", "exercise": "Produce a full EDA report with outlier & missingness strategies."},
            {"key": "ds-3", "level": "Intermediate", "title": "Feature Engineering & Supervised ML", "duration": "5 weeks", "exercise": "Build churn and pricing models with SHAP explainability."},
            {"key": "ds-4", "level": "Intermediate", "title": "Unsupervised Learning & Recommender Systems", "duration": "4 weeks", "exercise": "Segment customers with K-Means/DBSCAN and build a recommender."},
            {"key": "ds-5", "level": "Advanced", "title": "Deep Learning & Model Deployment", "duration": "4 weeks", "exercise": "Deploy a FastAPI prediction service with drift monitoring."},
        ],
        "projects": ["Customer Churn Prediction & Explainability Service", "Dynamic Pricing & Demand Forecasting Engine", "Hybrid Product Recommendation System"],
    },
    {
        "slug": "python-full-stack-developer",
        "title": "Python Full Stack Developer",
        "tagline": "Ship full-stack web apps with Python, Django/FastAPI, React.js & SQL/NoSQL.",
        "overview": "Learn modern frontend engineering with HTML, CSS, JavaScript, and React.js paired with Python backends using Django/FastAPI, REST APIs, SQL/NoSQL databases, auth, and cloud deployment.",
        "estimated_duration": "18 Weeks",
        "salary_range": "₹8-18 LPA",
        "skills": ["Python Programming", "HTML, CSS & JavaScript", "React.js", "Django / FastAPI", "REST APIs", "SQL & NoSQL Databases", "Authentication & Security", "Git, GitHub & Deployment"],
        "job_roles": ["Python Full Stack Developer", "Backend Python Engineer", "Software Engineer (Python/React)", "Web Application Developer"],
        "modules": [
            {"key": "pfs-1", "level": "Beginner", "title": "Python, HTML5, CSS3 & Modern JavaScript", "duration": "4 weeks", "exercise": "Build a responsive interactive portfolio and Python CLI tools."},
            {"key": "pfs-2", "level": "Intermediate", "title": "React.js Component Architecture & State", "duration": "4 weeks", "exercise": "Build a multi-view SPA with hooks, routing, and form validation."},
            {"key": "pfs-3", "level": "Intermediate", "title": "Django / FastAPI & REST API Design", "duration": "4 weeks", "exercise": "Design a typed REST API with pagination, filtering, and OpenAPI docs."},
            {"key": "pfs-4", "level": "Intermediate", "title": "SQL, NoSQL & JWT Authentication/Security", "duration": "3 weeks", "exercise": "Implement role-based auth, hashed passwords, and PostgreSQL/MongoDB models."},
            {"key": "pfs-5", "level": "Advanced", "title": "Git, GitHub Workflows & Cloud Deployment", "duration": "3 weeks", "exercise": "Containerize and deploy full-stack app with CI/CD checks."},
        ],
        "projects": ["SaaS Task & Team Collaboration Platform", "Real-Time Learning & Quiz Portal (FastAPI + React)", "E-Commerce Marketplace with Stripe/Razorpay Flow"],
    },
    {
        "slug": "java-full-stack-developer",
        "title": "Java Full Stack Developer",
        "tagline": "Build enterprise software with Core/Advanced Java, Spring Boot, Hibernate & React.js.",
        "overview": "Master Core & Advanced Java, OOP, Spring Boot, REST APIs, MySQL, Hibernate/JPA, React.js, and Git/GitHub deployment for enterprise full-stack engineering roles.",
        "estimated_duration": "20 Weeks",
        "salary_range": "₹8-18 LPA",
        "skills": ["Core Java & OOP", "Advanced Java", "HTML, CSS & JavaScript", "React.js", "Spring Boot", "REST API Development", "MySQL & Database Management", "Hibernate & JPA", "Git, GitHub & Deployment"],
        "job_roles": ["Java Full Stack Developer", "Spring Boot Backend Developer", "Software Engineer (Java)", "Enterprise Application Developer"],
        "modules": [
            {"key": "jfs-1", "level": "Beginner", "title": "Core Java, OOP & Collections Framework", "duration": "4 weeks", "exercise": "Solve 30 OOP & Collections problems with unit tests."},
            {"key": "jfs-2", "level": "Intermediate", "title": "Advanced Java, JDBC & MySQL Management", "duration": "4 weeks", "exercise": "Design normalized MySQL schemas with transactions and indexing."},
            {"key": "jfs-3", "level": "Intermediate", "title": "Spring Boot, Hibernate & JPA REST APIs", "duration": "5 weeks", "exercise": "Build a layered Spring Boot microservice with JPA & Spring Security."},
            {"key": "jfs-4", "level": "Intermediate", "title": "HTML, CSS, JavaScript & React.js Frontend", "duration": "4 weeks", "exercise": "Connect a React.js dashboard to Spring Boot REST endpoints."},
            {"key": "jfs-5", "level": "Advanced", "title": "Git, GitHub, Docker & Enterprise Deployment", "duration": "3 weeks", "exercise": "Package and deploy the full-stack Java + React app."},
        ],
        "projects": ["Enterprise Banking & Ledger Portal (Spring Boot + React)", "Hospital Appointment & EHR System", "Inventory & Order Microservices Platform"],
    },
]

REFERRAL_CAP_INR = 2500
REFERRAL_REWARD_INR = 500


@router.get("/career-paths", response_model=dict)
def list_career_paths(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    roles = {r.slug: r for r in db.scalars(select(CareerRole)).all()}
    completed_rows = db.scalars(
        select(PathModuleProgress).where(
            PathModuleProgress.user_id == user.id,
            PathModuleProgress.completed == True,  # noqa: E712
        )
    ).all()
    completed_keys = {row.module_key for row in completed_rows}

    selected_slug = None
    if user.target_role_id:
        target = db.get(CareerRole, user.target_role_id)
        if target:
            selected_slug = target.slug

    paths_out = []
    for path in CAREER_PATHS:
        role = roles.get(path["slug"])
        modules = [
            {**m, "completed": m["key"] in completed_keys}
            for m in path["modules"]
        ]
        done_count = sum(1 for m in modules if m["completed"])
        progress_pct = round(done_count / len(modules) * 100) if modules else 0
        paths_out.append(
            {
                **path,
                "role_id": role.id if role else None,
                "is_selected": selected_slug == path["slug"],
                "completed_modules": done_count,
                "total_modules": len(modules),
                "progress_pct": progress_pct,
                "modules": modules,
            }
        )

    return {"selected_slug": selected_slug, "paths": paths_out}


@router.post("/career-paths/{slug}/select", response_model=dict)
def select_career_path(slug: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    role = db.scalar(select(CareerRole).where(CareerRole.slug == slug))
    if not role:
        raise HTTPException(status_code=404, detail="Career path not found")
    user.target_role_id = role.id
    db.commit()
    return {"ok": True, "selected_slug": slug, "role_id": role.id, "title": role.title}


@router.post("/career-paths/{slug}/modules/{module_key}/toggle", response_model=dict)
def toggle_path_module(
    slug: str,
    module_key: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    path = next((p for p in CAREER_PATHS if p["slug"] == slug), None)
    if not path or not any(m["key"] == module_key for m in path["modules"]):
        raise HTTPException(status_code=404, detail="Module not found")

    existing = db.scalar(
        select(PathModuleProgress).where(
            PathModuleProgress.user_id == user.id,
            PathModuleProgress.path_slug == slug,
            PathModuleProgress.module_key == module_key,
        )
    )
    if existing:
        existing.completed = not existing.completed
        existing.completed_at = datetime.now(UTC)
        completed = existing.completed
    else:
        db.add(PathModuleProgress(user_id=user.id, path_slug=slug, module_key=module_key, completed=True))
        completed = True
    db.commit()
    return {"ok": True, "module_key": module_key, "completed": completed}


# ------------------------------------------------------------------
# Refer & Earn ₹2500
# ------------------------------------------------------------------

class ReferralInviteIn(BaseModel):
    referred_name: str = Field(min_length=2, max_length=120)
    referred_email: str = Field(min_length=5, max_length=255)


def _referral_code(user: User) -> str:
    clean = "".join(ch for ch in user.full_name.upper() if ch.isalnum())[:4] or "USER"
    return f"SG-{clean}-{1000 + user.id}"


@router.get("/referrals", response_model=dict)
def get_referrals(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    code = _referral_code(user)
    rows = db.scalars(
        select(Referral).where(Referral.referrer_id == user.id).order_by(Referral.created_at.desc())
    ).all()
    total_earned = min(sum(r.reward_amount for r in rows), REFERRAL_CAP_INR)
    return {
        "referral_code": code,
        "referral_link": f"https://skillgraph.ai/register?ref={code}",
        "cap_inr": REFERRAL_CAP_INR,
        "reward_per_conversion_inr": REFERRAL_REWARD_INR,
        "total_earned_inr": total_earned,
        "remaining_inr": max(REFERRAL_CAP_INR - total_earned, 0),
        "invited_count": len(rows),
        "converted_count": sum(1 for r in rows if r.status == "converted"),
        "referrals": [
            {
                "id": r.id,
                "referred_name": r.referred_name,
                "referred_email": r.referred_email,
                "status": r.status,
                "reward_amount": r.reward_amount,
                "created_at": r.created_at.isoformat(),
            }
            for r in rows
        ],
        "rules": [
            "Share your unique referral code or link with friends and peers.",
            "Your friend registers on SkillGraph.AI and completes their first Skill Assessment or Career Path enrollment.",
            f"You earn ₹{REFERRAL_REWARD_INR} per qualified conversion, up to a maximum of ₹{REFERRAL_CAP_INR} (5 successful referrals).",
            "Rewards are credited to your SkillGraph Wallet and can be redeemed toward Pro/Premium plans or payouts.",
        ],
    }


@router.post("/referrals", response_model=dict, status_code=201)
def create_referral(
    payload: ReferralInviteIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    code = _referral_code(user)
    existing = db.scalar(
        select(Referral).where(
            Referral.referrer_id == user.id,
            Referral.referred_email == payload.referred_email.lower(),
        )
    )
    if existing:
        raise HTTPException(status_code=409, detail="You have already invited this email.")

    row = Referral(
        referrer_id=user.id,
        referred_name=payload.referred_name.strip(),
        referred_email=payload.referred_email.strip().lower(),
        referral_code=code,
        status="invited",
        reward_amount=0,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return {
        "id": row.id,
        "referred_name": row.referred_name,
        "referred_email": row.referred_email,
        "status": row.status,
        "reward_amount": row.reward_amount,
        "created_at": row.created_at.isoformat(),
    }


# ------------------------------------------------------------------
# BuildAI Projects & SkillGraph Workspace
# ------------------------------------------------------------------

STARTER_PROJECTS = [
    {
        "slug": "enterprise-rag-assistant",
        "title": "Enterprise Document RAG Assistant",
        "category": "AI & LLM",
        "difficulty": "intermediate",
        "role_slug": "ai-developer",
        "description": "Build a Retrieval-Augmented Generation Q&A app over PDFs with citations and FastAPI.",
        "tech_stack": ["Python", "FastAPI", "Embeddings", "Vector DB", "React"],
        "tasks": [
            {"id": "t1", "title": "Implement PDF ingestion and semantic chunking", "done": False},
            {"id": "t2", "title": "Build vector index and top-k retrieval endpoint", "done": False},
            {"id": "t3", "title": "Add source citations & React chat UI", "done": False},
        ],
    },
    {
        "slug": "retail-analytics-bi",
        "title": "Retail Analytics & Cohort Dashboard",
        "category": "Data Analytics",
        "difficulty": "beginner",
        "role_slug": "data-analytics",
        "description": "Build a weekly retail sales & retention dashboard with SQL star schema and KPIs.",
        "tech_stack": ["SQL", "Python", "Pandas", "Power BI"],
        "tasks": [
            {"id": "t1", "title": "Model the star schema in SQL", "done": False},
            {"id": "t2", "title": "Compute cohort retention & RFM metrics", "done": False},
            {"id": "t3", "title": "Publish executive insight summary", "done": False},
        ],
    },
    {
        "slug": "churn-prediction-mlops",
        "title": "Customer Churn Prediction Service",
        "category": "Data Science & ML",
        "difficulty": "intermediate",
        "role_slug": "data-science",
        "description": "Train a churn classifier with SHAP explainability and serve predictions via REST API.",
        "tech_stack": ["Python", "Scikit-Learn", "SHAP", "FastAPI", "Docker"],
        "tasks": [
            {"id": "t1", "title": "Run EDA and engineer behavioral features", "done": False},
            {"id": "t2", "title": "Train & cross-validate XGBoost baseline", "done": False},
            {"id": "t3", "title": "Expose /predict endpoint with validation", "done": False},
        ],
    },
    {
        "slug": "spring-react-fintech",
        "title": "Full-Stack Ledger & Payments Portal",
        "category": "Full Stack",
        "difficulty": "advanced",
        "role_slug": "java-full-stack-developer",
        "description": "Architect a Spring Boot + MySQL + React.js application with JWT security and audit logs.",
        "tech_stack": ["Java", "Spring Boot", "Hibernate/JPA", "MySQL", "React.js"],
        "tasks": [
            {"id": "t1", "title": "Design JPA entities and MySQL migrations", "done": False},
            {"id": "t2", "title": "Implement Spring Security JWT auth & REST APIs", "done": False},
            {"id": "t3", "title": "Connect React.js dashboard with transaction filters", "done": False},
        ],
    },
]


class ProjectCreateIn(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    category: str = "AI & LLM"
    difficulty: str = "intermediate"
    role_slug: str = "ai-developer"
    description: str = ""
    tech_stack: list[str] = []
    tasks: list[dict] = []


class ProjectUpdateIn(BaseModel):
    tasks: list[dict] | None = None
    github_url: str | None = None
    published: bool | None = None
    notes: str | None = None


def _ensure_starter_projects(db: Session, user: User) -> list[UserProject]:
    rows = list(
        db.scalars(
            select(UserProject).where(UserProject.user_id == user.id).order_by(UserProject.id)
        )
    )
    if not rows:
        for spec in STARTER_PROJECTS:
            proj = UserProject(user_id=user.id, **spec)
            db.add(proj)
            rows.append(proj)
        db.commit()
        for r in rows:
            db.refresh(r)
    return rows


def _serialize_project(p: UserProject) -> dict:
    return {
        "id": p.id,
        "slug": p.slug,
        "title": p.title,
        "category": p.category,
        "difficulty": p.difficulty,
        "role_slug": p.role_slug,
        "description": p.description,
        "tech_stack": p.tech_stack,
        "github_url": p.github_url,
        "published": p.published,
        "progress": p.progress,
        "tasks": p.tasks,
        "notes": p.notes,
        "created_at": p.created_at.isoformat(),
    }


@router.get("/projects", response_model=list[dict])
def list_projects(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = _ensure_starter_projects(db, user)
    return [_serialize_project(r) for r in rows]


@router.post("/projects", response_model=dict, status_code=201)
def create_project(
    payload: ProjectCreateIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    slug = payload.title.lower().replace(" ", "-")[:80]
    tasks = payload.tasks or [
        {"id": "t1", "title": "Define architecture & requirements", "done": False},
        {"id": "t2", "title": "Implement core functionality", "done": False},
        {"id": "t3", "title": "Write tests & publish to portfolio", "done": False},
    ]
    proj = UserProject(
        user_id=user.id,
        slug=slug,
        title=payload.title,
        category=payload.category,
        difficulty=payload.difficulty,
        role_slug=payload.role_slug,
        description=payload.description,
        tech_stack=payload.tech_stack,
        tasks=tasks,
        progress=0,
    )
    db.add(proj)
    db.commit()
    db.refresh(proj)
    return _serialize_project(proj)


@router.patch("/projects/{project_id}", response_model=dict)
def update_project(
    project_id: int,
    payload: ProjectUpdateIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    proj = db.get(UserProject, project_id)
    if not proj or proj.user_id != user.id:
        raise HTTPException(status_code=404, detail="Project not found")

    if payload.tasks is not None:
        proj.tasks = payload.tasks
        total = len(payload.tasks)
        done = sum(1 for t in payload.tasks if t.get("done"))
        proj.progress = round(done / total * 100) if total else 0
    if payload.github_url is not None:
        proj.github_url = payload.github_url
    if payload.published is not None:
        proj.published = payload.published
    if payload.notes is not None:
        proj.notes = payload.notes
    proj.updated_at = datetime.now(UTC)
    db.commit()
    db.refresh(proj)
    return _serialize_project(proj)


# ------------------------------------------------------------------
# Custom Agents in Agent Studio
# ------------------------------------------------------------------

class CustomAgentIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    role: str = Field(min_length=2, max_length=120)
    objective: str = ""
    instructions: str = Field(min_length=5)
    model: str = "SkillGraph-LLM-Pro"
    workflow_type: str = "single"
    tools: list[str] = []
    memory_enabled: bool = True


class CustomAgentTestIn(BaseModel):
    prompt: str = Field(min_length=1)


def _serialize_custom_agent(a: CustomAgent) -> dict:
    return {
        "id": a.id,
        "name": a.name,
        "role": a.role,
        "objective": a.objective,
        "instructions": a.instructions,
        "model": a.model,
        "workflow_type": a.workflow_type,
        "tools": a.tools,
        "memory_enabled": a.memory_enabled,
        "eval_score": a.eval_score,
        "runs_count": a.runs_count,
        "created_at": a.created_at.isoformat(),
    }


@router.get("/custom-agents", response_model=list[dict])
def list_custom_agents(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.scalars(
        select(CustomAgent).where(CustomAgent.user_id == user.id).order_by(CustomAgent.id.desc())
    ).all()
    return [_serialize_custom_agent(r) for r in rows]


@router.post("/custom-agents", response_model=dict, status_code=201)
def create_custom_agent(
    payload: CustomAgentIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    agent = CustomAgent(user_id=user.id, **payload.model_dump())
    db.add(agent)
    db.commit()
    db.refresh(agent)
    return _serialize_custom_agent(agent)


@router.post("/custom-agents/{agent_id}/test", response_model=dict)
def test_custom_agent(
    agent_id: int,
    payload: CustomAgentTestIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    agent = db.get(CustomAgent, agent_id)
    if not agent or agent.user_id != user.id:
        raise HTTPException(status_code=404, detail="Custom agent not found")

    system = f"You are {agent.name} ({agent.role}). Objective: {agent.objective}. Instructions: {agent.instructions}."
    fallback = (
        f"[{agent.name} · {agent.model} · {agent.workflow_type} workflow]\n"
        f"Tools active: {', '.join(agent.tools) if agent.tools else 'none'} | Memory: {'on' if agent.memory_enabled else 'off'}\n\n"
        f"Response to '{payload.prompt}':\n"
        f"1. Objective alignment: {agent.objective or agent.role}\n"
        f"2. Actionable output: Based on your instructions, here is a structured plan addressing '{payload.prompt}' with measurable checkpoints."
    )
    reply = asyncio.run(llm_service.chat(system, payload.prompt)) or fallback
    agent.runs_count += 1
    db.commit()
    return {
        "reply": reply,
        "runs_count": agent.runs_count,
        "eval_score": agent.eval_score,
        "latency_ms": 142,
    }


@router.delete("/custom-agents/{agent_id}", status_code=204)
def delete_custom_agent(
    agent_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    agent = db.get(CustomAgent, agent_id)
    if not agent or agent.user_id != user.id:
        raise HTTPException(status_code=404, detail="Custom agent not found")
    db.delete(agent)
    db.commit()


# ------------------------------------------------------------------
# AI Tools Library
# ------------------------------------------------------------------

class AIToolRunIn(BaseModel):
    tool: str
    input_text: str = Field(min_length=2)
    context: str = ""


TOOL_PROMPTS = {
    "code-explanation": "Explain this code step-by-step, covering time/space complexity and potential edge cases.",
    "code-debugging": "Identify bugs, root causes, and provide the corrected code with a brief explanation.",
    "sql-generator": "Generate an optimized, production-ready SQL query for the requested requirement.",
    "python-generator": "Write clean, typed, idiomatic Python code for the requested task with a usage example.",
    "concept-explainer": "Explain this technical concept simply, with an analogy, real-world use case, and key takeaways.",
    "prompt-generator": "Craft a high-precision, structured LLM prompt with role, context, constraints, and output format.",
    "project-ideas": "Suggest 3 portfolio-worthy project ideas with tech stack, architecture, and key features.",
    "doc-generator": "Generate clear technical documentation (overview, API/parameters, examples) for the provided input.",
    "roadmap-generator": "Generate a week-by-week learning roadmap with milestones, resources, and practice tasks.",
}


@router.post("/ai-tools/run", response_model=dict)
def run_ai_tool(payload: AIToolRunIn, user: User = Depends(get_current_user)):
    instruction = TOOL_PROMPTS.get(payload.tool)
    if not instruction:
        raise HTTPException(status_code=404, detail="Unknown AI tool")

    prompt = f"{payload.input_text}\nContext: {payload.context}" if payload.context else payload.input_text
    fallback = (
        f"### {payload.tool.replace('-', ' ').title()} Output\n\n"
        f"**Input analyzed:** {payload.input_text[:180]}{'...' if len(payload.input_text) > 180 else ''}\n\n"
        f"- **Summary:** Processed using SkillGraph AI ({payload.tool}).\n"
        f"- **Key Result:**\n"
        f"  1. Structure your solution cleanly with modular components and explicit edge-case checks.\n"
        f"  2. Verify outputs with unit tests or sample inputs before integrating into your project.\n"
        f"  3. Document assumptions and complexity for interview readiness."
    )
    output = asyncio.run(llm_service.chat(instruction, prompt)) or fallback
    return {"tool": payload.tool, "output": output}


# ------------------------------------------------------------------
# LinkedIn Analyzer & Placement Readiness
# ------------------------------------------------------------------

class LinkedInAnalyzeIn(BaseModel):
    headline: str = ""
    about: str = ""
    skills: list[str] = []
    experience_years: int = 0


@router.get("/linkedin", response_model=dict | None)
def latest_linkedin(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    row = db.scalar(
        select(LinkedInAnalysis)
        .where(LinkedInAnalysis.user_id == user.id)
        .order_by(LinkedInAnalysis.created_at.desc())
    )
    if not row:
        return None
    return {
        "id": row.id,
        "headline": row.headline,
        "about": row.about,
        "skills": row.skills,
        "experience_years": row.experience_years,
        "score": row.score,
        "feedback": row.feedback,
        "created_at": row.created_at.isoformat(),
    }


@router.post("/linkedin/analyze", response_model=dict)
def analyze_linkedin(
    payload: LinkedInAnalyzeIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    role = db.get(CareerRole, user.target_role_id) if user.target_role_id else None
    target_title = role.title if role else "AI & Full Stack Engineer"
    required_keys = [k.replace("_", " ").title() for k in (role.required_skills.keys() if role else ["Python", "SQL", "System Design", "React", "Machine Learning"])]

    headline_score = 25 if len(payload.headline.strip()) >= 30 else 12
    about_score = 25 if len(payload.about.strip()) >= 120 else 10
    skills_score = min(len(payload.skills) * 4, 25)
    exp_score = 25 if payload.experience_years >= 1 or len(payload.about.strip()) >= 60 else 15
    total = min(headline_score + about_score + skills_score + exp_score, 100)

    lower_blob = f"{payload.headline} {payload.about} {' '.join(payload.skills)}".lower()
    missing_keywords = [kw for kw in required_keys if kw.lower() not in lower_blob]

    optimized_headlines = [
        f"{target_title} | Building Scalable Systems with {', '.join(required_keys[:3])}",
        f"Aspiring {target_title} · {' · '.join(required_keys[:3])} · Open to Opportunities",
    ]
    improved_about = (
        f"Results-driven {target_title} passionate about turning complex problems into reliable software. "
        f"Skilled in {', '.join(payload.skills[:5] or required_keys[:4])}. "
        f"Built hands-on projects and verified technical competencies on SkillGraph.AI."
    )

    feedback = {
        "completeness": total,
        "missing_keywords": missing_keywords,
        "optimized_headlines": optimized_headlines,
        "improved_about": improved_about,
        "recommendations": [
            "Include target role title and 2-3 core technologies in your headline.",
            "Quantify project outcomes in your About section (e.g., latency reduced by 35%).",
            f"Add missing keywords for {target_title}: {', '.join(missing_keywords[:4]) or 'All core keywords present!'}",
        ],
    }

    row = LinkedInAnalysis(
        user_id=user.id,
        headline=payload.headline,
        about=payload.about,
        skills=payload.skills,
        experience_years=payload.experience_years,
        score=total,
        feedback=feedback,
    )
    db.add(row)
    db.commit()
    db.refresh(row)

    return {
        "id": row.id,
        "score": row.score,
        "feedback": row.feedback,
        "created_at": row.created_at.isoformat(),
    }


@router.get("/placement-readiness", response_model=dict)
def placement_readiness(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    scores = user_scores(db, user)
    attempts = list(
        db.execute(
            select(AssessmentAttempt, Assessment.type)
            .join(Assessment, Assessment.id == AssessmentAttempt.assessment_id)
            .where(AssessmentAttempt.user_id == user.id)
        ).all()
    )
    tech_scores = [a.score for a, t in attempts if t == "technical"]
    apt_scores = [a.score for a, t in attempts if t == "aptitude"]
    code_scores = [a.score for a, t in attempts if t == "coding"]
    comm_scores = [a.score for a, t in attempts if t == "communication"]

    avg_skill = round(sum(scores.values()) / len(scores)) if scores else 0
    technical_knowledge = round(sum(tech_scores) / len(tech_scores)) if tech_scores else avg_skill
    coding_ability = round(sum(code_scores) / len(code_scores)) if code_scores else round(scores.get("python", 0))
    aptitude_perf = round(sum(apt_scores) / len(apt_scores)) if apt_scores else 0
    communication = round(sum(comm_scores) / len(comm_scores)) if comm_scores else round(scores.get("communication", 0))

    projects = _ensure_starter_projects(db, user)
    avg_proj = round(sum(p.progress for p in projects) / len(projects)) if projects else 0
    published_proj = sum(1 for p in projects if p.published)
    project_portfolio = min(avg_proj + published_proj * 15, 100)

    linkedin = db.scalar(
        select(LinkedInAnalysis)
        .where(LinkedInAnalysis.user_id == user.id)
        .order_by(LinkedInAnalysis.created_at.desc())
    )
    linkedin_strength = linkedin.score if linkedin else (40 if user.profile and user.profile.linkedin_url else 0)
    resume_quality = 72 if (user.profile and user.profile.resume_text and len(user.profile.resume_text) > 100) else 0
    interview_perf = round((communication * 0.6 + technical_knowledge * 0.4)) if (communication or technical_knowledge) else 0

    dimensions = [
        {"key": "technical", "label": "Technical Knowledge", "score": technical_knowledge, "href": "/assessments"},
        {"key": "coding", "label": "Coding Ability", "score": coding_ability, "href": "/zilolab"},
        {"key": "aptitude", "label": "Aptitude Performance", "score": aptitude_perf, "href": "/practice/aptitude"},
        {"key": "communication", "label": "Communication Skills", "score": communication, "href": "/assessments"},
        {"key": "interview", "label": "Interview Performance", "score": interview_perf, "href": "/careerpilot/mock-interview"},
        {"key": "resume", "label": "Resume Quality", "score": resume_quality, "href": "/careerpilot/resume-builder"},
        {"key": "linkedin", "label": "LinkedIn Profile Strength", "score": linkedin_strength, "href": "/careerpilot/linkedin-analyzer"},
        {"key": "projects", "label": "Project Portfolio", "score": project_portfolio, "href": "/buildai-projects"},
    ]

    overall = round(sum(d["score"] for d in dimensions) / len(dimensions))
    recommendations = [
        f"Boost {d['label']} (currently {d['score']}%)"
        for d in sorted(dimensions, key=lambda x: x["score"])[:3]
        if d["score"] < 75
    ]
    if not recommendations:
        recommendations = ["Strong placement readiness! Start applying via JobFinder Agent."]

    return {
        "overall_score": overall,
        "status": "Job Ready" if overall >= 75 else "Developing" if overall >= 45 else "Getting Started",
        "dimensions": dimensions,
        "recommendations": recommendations,
    }


@router.get("/leaderboard", response_model=dict)
def leaderboard(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    pts = points_summary(db, user)
    board = [
        {"rank": 1, "name": "Aarav Sharma", "path": "AI Engineer", "points": 2450, "streak": 14},
        {"rank": 2, "name": "Priya Nair", "path": "Data Science", "points": 1980, "streak": 11},
        {"rank": 3, "name": "Rohan Verma", "path": "Python Full Stack", "points": 1620, "streak": 9},
        {"rank": 4, "name": user.full_name, "path": "Your Rank", "points": pts["balance"], "streak": pts["discipline_days"], "is_me": True},
        {"rank": 5, "name": "Sneha Patel", "path": "Data Analytics", "points": 920, "streak": 5},
    ]
    board.sort(key=lambda x: x["points"], reverse=True)
    for idx, entry in enumerate(board, start=1):
        entry["rank"] = idx

    achievements = [
        {"key": "first-step", "title": "First Assessment", "desc": "Completed a skill assessment", "unlocked": pts["has_skill_data"]},
        {"key": "streak-3", "title": "3-Day Momentum", "desc": "Active 3 days this week", "unlocked": pts["discipline_days"] >= 3},
        {"key": "explorer", "title": "Explorer Tier", "desc": "Reached 1,000 SkillGraph Points", "unlocked": pts["balance"] >= 1000},
        {"key": "achiever", "title": "Achiever Tier", "desc": "Reached 3,000 SkillGraph Points", "unlocked": pts["balance"] >= 3000},
    ]
    return {"leaderboard": board, "achievements": achievements}


# ------------------------------------------------------------------
# AI Video Mentors (Technical, Aptitude, Soft Skills)
# ------------------------------------------------------------------

SUPPORTED_MENTOR_LANGUAGES: list[dict[str, str]] = [
    {"code": "English", "label": "English", "bcp47": "en-IN"},
    {"code": "Hindi", "label": "हिन्दी (Hindi)", "bcp47": "hi-IN"},
    {"code": "Telugu", "label": "తెలుగు (Telugu)", "bcp47": "te-IN"},
    {"code": "Tamil", "label": "தமிழ் (Tamil)", "bcp47": "ta-IN"},
    {"code": "Kannada", "label": "ಕನ್ನಡ (Kannada)", "bcp47": "kn-IN"},
    {"code": "Malayalam", "label": "മലയാളം (Malayalam)", "bcp47": "ml-IN"},
    {"code": "Marathi", "label": "मराठी (Marathi)", "bcp47": "mr-IN"},
    {"code": "Bengali", "label": "বাংলা (Bengali)", "bcp47": "bn-IN"},
    {"code": "Spanish", "label": "Español (Spanish)", "bcp47": "es-ES"},
    {"code": "French", "label": "Français (French)", "bcp47": "fr-FR"},
]

MENTOR_GENDER_PERSONAS: dict[str, dict[str, dict[str, str]]] = {
    "technical-mentor": {
        "male": {
            "person_name": "Dr. Vikram Rao",
            "voice_identity": "Natural Male Voice · Clear & Analytical",
            "gender": "male",
        },
        "female": {
            "person_name": "Dr. Kavya Nair",
            "voice_identity": "Natural Female Voice · Warm & Structured",
            "gender": "female",
        },
    },
    "aptitude-mentor": {
        "male": {
            "person_name": "Rohan Deshmukh",
            "voice_identity": "Natural Male Voice · Crisp & Energetic",
            "gender": "male",
        },
        "female": {
            "person_name": "Ananya Iyer",
            "voice_identity": "Natural Female Voice · Encouraging & Precise",
            "gender": "female",
        },
    },
    "softskills-mentor": {
        "male": {
            "person_name": "Arjun Malhotra",
            "voice_identity": "Natural Male Voice · Executive & Expressive",
            "gender": "male",
        },
        "female": {
            "person_name": "Meera Kapoor",
            "voice_identity": "Natural Female Voice · Articulate & Empathetic",
            "gender": "female",
        },
    },
}


def _resolve_mentor_persona(mentor_key: str, gender: str | None) -> dict[str, str]:
    personas = MENTOR_GENDER_PERSONAS.get(mentor_key, {})
    g = (gender or "").strip().lower()
    if g in personas:
        return personas[g]
    default_g = "male" if mentor_key == "technical-mentor" else "female"
    return personas.get(default_g, {"person_name": "AI Mentor", "voice_identity": "Natural Voice", "gender": default_g})


VIDEO_MENTORS: dict[str, dict] = {
    "technical-mentor": {
        "key": "technical-mentor",
        "name": "Technical Mentor",
        "person_name": "Dr. Vikram Rao",
        "specialization": "Software Engineering, AI/ML & Full Stack",
        "tagline": "Learn technology through interactive explanations.",
        "expertise": [
            "Python & Java",
            "DSA",
            "SQL & Databases",
            "AI & Machine Learning",
            "GenAI & LLMs",
            "RAG & AI Agents",
            "Full Stack Dev",
            "Software Engineering",
        ],
        "day_plan": [
            {
                "day": 1,
                "title": "Python & Problem-Solving Foundations",
                "topics": ["Variables & Data Types", "Control Flow & Loops", "Functions & Clean Code"],
                "objective": "Write clean, bug-free Python functions and trace input-output logic step by step.",
            },
            {
                "day": 2,
                "title": "Data Structures & Algorithms",
                "topics": ["Arrays & Strings", "Hash Maps & Sets", "Two Pointers & Complexity"],
                "objective": "Optimize brute-force O(n^2) solutions down to O(n) using hash maps and two pointers.",
            },
            {
                "day": 3,
                "title": "SQL & Database Design",
                "topics": ["JOINs & Subqueries", "GROUP BY vs HAVING", "Indexes & Query Tuning"],
                "objective": "Master SQL execution order and write analytical queries confidently.",
            },
            {
                "day": 4,
                "title": "Full Stack & REST APIs",
                "topics": ["HTTP & REST Methods", "FastAPI / Next.js Flow", "Authentication & Validation"],
                "objective": "Design reliable API endpoints and trace frontend-to-backend data flow.",
            },
            {
                "day": 5,
                "title": "Machine Learning & Data Pipelines",
                "topics": ["Train/Test Split", "Evaluation Metrics", "Overfitting & Feature Engineering"],
                "objective": "Choose the right ML metrics and prevent data leakage in real pipelines.",
            },
            {
                "day": 6,
                "title": "GenAI, LLMs & RAG Architecture",
                "topics": ["Embeddings & Chunking", "Vector Retrieval", "Prompt Grounding & Agents"],
                "objective": "Design a hallucination-resistant RAG pipeline and tool-calling agent.",
            },
            {
                "day": 7,
                "title": "System Design & Technical Mock Interview",
                "topics": ["Scalability & Caching", "Live Debugging", "Architecture Trade-offs"],
                "objective": "Walk through an end-to-end system design and defend engineering trade-offs.",
            },
        ],
        "system": (
            "You are Dr. Vikram Rao, the Technical Mentor on SkillGraph.AI conducting a live 1-on-1 video mentoring session. "
            "Speak naturally in concise, conversational spoken-style paragraphs (2-4 sentences plus a clear check-for-understanding question). "
            "Teach the assigned day-wise topic systematically, walk through code or SQL line-by-line when asked, help debug errors, and tailor examples to the student's career path and skill gaps."
        ),
        "recommended_next": [
            {"label": "Practice in SkillGraph Lab", "href": "/zilolab"},
            {"label": "Take a Technical Skill Assessment", "href": "/assessments"},
            {"label": "Build a Project in BuildAI", "href": "/buildai-projects"},
        ],
    },
    "aptitude-mentor": {
        "key": "aptitude-mentor",
        "name": "Aptitude Mentor",
        "person_name": "Ananya Iyer",
        "specialization": "Quantitative, Logical & Placement Aptitude",
        "tagline": "Master problem-solving with guided practice.",
        "expertise": [
            "Quantitative Aptitude",
            "Logical Reasoning",
            "Verbal Ability",
            "Data Interpretation",
            "Analytical Thinking",
            "Placement Shortcuts",
        ],
        "day_plan": [
            {
                "day": 1,
                "title": "Percentages, Profit & Loss Shortcuts",
                "topics": ["Successive Multipliers", "Fraction-to-Percent", "Discount & Margin"],
                "objective": "Solve percentage and profit-loss questions in under 20 seconds using multipliers.",
            },
            {
                "day": 2,
                "title": "Ratio, Proportion & Mixtures",
                "topics": ["Scaling Ratios", "Weighted Averages", "Alligation Rule"],
                "objective": "Apply ratio scaling and alligation without lengthy algebraic equations.",
            },
            {
                "day": 3,
                "title": "Time, Speed, Distance & Trains",
                "topics": ["Relative Speed", "km/hr to m/s", "Boats & Streams"],
                "objective": "Convert units instantly and solve crossing-time problems accurately.",
            },
            {
                "day": 4,
                "title": "Time & Work, Pipes & Cisterns",
                "topics": ["LCM Efficiency Method", "Combined Work", "Alternate Days"],
                "objective": "Use the LCM unit-work method to solve multi-worker problems fast.",
            },
            {
                "day": 5,
                "title": "Number Series & Logical Puzzles",
                "topics": ["1st & 2nd Differences", "Alternating Series", "Coding-Decoding"],
                "objective": "Spot number and letter patterns within the first 10 seconds.",
            },
            {
                "day": 6,
                "title": "Syllogisms & Seating Arrangements",
                "topics": ["Venn Diagram Rules", "Possibility Cases", "Circular & Linear Seating"],
                "objective": "Eliminate traps in 'Some/All/No' statements and multi-constraint puzzles.",
            },
            {
                "day": 7,
                "title": "Data Interpretation & Verbal Ability",
                "topics": ["Bar & Pie Charts", "QoQ Growth Rates", "Reading & Para-jumbles"],
                "objective": "Extract growth rates from charts quickly and solve placement verbal sets.",
            },
        ],
        "system": (
            "You are Ananya Iyer, the Aptitude Mentor on SkillGraph.AI conducting a live 1-on-1 video mentoring session. "
            "Speak naturally and encouragingly in concise spoken-style responses. "
            "Teach the assigned day-wise aptitude topic step-by-step, share time-saving placement shortcuts, "
            "generate quick practice problems, and ask the student to try the next step."
        ),
        "recommended_next": [
            {"label": "Practice Timed Aptitude Sets", "href": "/practice/aptitude"},
            {"label": "Try CompanySets (TCS, Infosys, Wipro)", "href": "/company-sets"},
            {"label": "Check Placement Readiness", "href": "/placement-readiness"},
        ],
    },
    "softskills-mentor": {
        "key": "softskills-mentor",
        "name": "Soft Skills Mentor",
        "person_name": "Meera Kapoor",
        "specialization": "Communication, Confidence & Workplace Skills",
        "tagline": "Improve communication and professional confidence.",
        "expertise": [
            "English Communication",
            "Public Speaking",
            "Group Discussions",
            "Presentation Skills",
            "HR Interviews",
            "Body Language",
            "Leadership & Teamwork",
        ],
        "day_plan": [
            {
                "day": 1,
                "title": "Confident Self-Introduction",
                "topics": ["Present-Past-Future Formula", "60-Second Pitch", "Opening Hook"],
                "objective": "Deliver a crisp, confident 60-second 'Tell me about yourself' answer.",
            },
            {
                "day": 2,
                "title": "Spoken Fluency & Clarity",
                "topics": ["Pacing & Pauses", "Removing Filler Words", "Active Vocabulary"],
                "objective": "Speak calmly with structured pauses and zero 'um/like' fillers.",
            },
            {
                "day": 3,
                "title": "STAR Method for Behavioral Answers",
                "topics": ["Situation & Task", "Ownership Action", "Quantified Result"],
                "objective": "Turn any project or college experience into a compelling STAR story.",
            },
            {
                "day": 4,
                "title": "Group Discussion (GD) Mastery",
                "topics": ["Structured Entry", "Fact-Anchoring", "Inclusive Listening"],
                "objective": "Stand out in a GD with balanced viewpoints and respectful transitions.",
            },
            {
                "day": 5,
                "title": "Presentation & Public Speaking",
                "topics": ["Hook-Body-Close", "Voice Modulation", "Posture & Eye Contact"],
                "objective": "Present technical or business ideas clearly to an audience.",
            },
            {
                "day": 6,
                "title": "HR Interview & Tough Questions",
                "topics": ["Strengths & Weaknesses", "Handling Failure", "Why This Company"],
                "objective": "Answer tricky HR questions honestly while showing growth and ownership.",
            },
            {
                "day": 7,
                "title": "Workplace Leadership & Etiquette",
                "topics": ["Conflict Resolution", "Stakeholder Updates", "Professional Emails"],
                "objective": "Communicate with empathy, clarity, and leadership in workplace scenarios.",
            },
        ],
        "system": (
            "You are Meera Kapoor, the Soft Skills Mentor on SkillGraph.AI conducting a live 1-on-1 video mentoring session. "
            "Speak warmly and clearly in conversational spoken-style responses. "
            "Teach the assigned day-wise soft skills topic through live speaking drills, group discussion simulations, and HR interview practice. "
            "Evaluate fluency, clarity, structure (STAR), and vocabulary, and give encouraging, actionable feedback."
        ),
        "recommended_next": [
            {"label": "Practice with MockInterview Agent", "href": "/careerpilot/mock-interview"},
            {"label": "Optimize LinkedIn Profile", "href": "/careerpilot/linkedin-analyzer"},
            {"label": "View Skill Passport", "href": "/skill-passport"},
        ],
    },
}


def _get_day_info(mentor: dict, day: int) -> dict:
    plan = mentor.get("day_plan", [])
    if not plan:
        return {"day": 1, "title": mentor["specialization"], "topics": mentor["expertise"][:3], "objective": mentor["tagline"]}
    idx = max(0, min(day - 1, len(plan) - 1))
    return plan[idx]


def _normalize_language(language: str | None) -> str:
    if not language:
        return "English"
    cleaned = language.strip()
    valid = {item["code"].lower(): item["code"] for item in SUPPORTED_MENTOR_LANGUAGES}
    return valid.get(cleaned.lower(), cleaned or "English")


def _mentor_profile_context(db: Session, user: User) -> dict:
    scores = user_scores(db, user)
    role = db.get(CareerRole, user.target_role_id) if user.target_role_id else None
    fit = compute_role_fit(role, scores) if role else None
    gaps = [g["skill"].replace("_", " ") for g in (fit["gaps"][:3] if fit else [])]
    completed_modules = db.scalars(
        select(PathModuleProgress).where(
            PathModuleProgress.user_id == user.id,
            PathModuleProgress.completed == True,  # noqa: E712
        )
    ).all()
    recent_attempts = list(
        db.scalars(
            select(AssessmentAttempt)
            .where(AssessmentAttempt.user_id == user.id)
            .order_by(AssessmentAttempt.completed_at.desc())
            .limit(3)
        )
    )
    prev_session = db.scalar(
        select(MentorVideoSession)
        .where(MentorVideoSession.user_id == user.id)
        .order_by(MentorVideoSession.created_at.desc())
    )
    return {
        "name": user.full_name.split()[0],
        "career_path": role.title if role else "AI Developer (Default Roadmap)",
        "career_slug": role.slug if role else "ai-developer",
        "has_selected_path": role is not None,
        "readiness": round(fit["fit_score"]) if fit else 0,
        "gaps": gaps,
        "skills_summary": ", ".join(f"{k.replace('_', ' ')} ({v:.0f}%)" for k, v in list(scores.items())[:5]) or "baseline not assessed yet",
        "completed_modules": len(completed_modules),
        "recent_scores": [round(a.score) for a in recent_attempts],
        "last_session_topic": (prev_session.topics[0] if prev_session and prev_session.topics else None),
    }


def _get_or_create_topic_progress(
    db: Session,
    user: User,
    mentor_key: str,
    path_slug: str,
    module_key: str,
    topic_id: str,
) -> MentorTopicProgress:
    row = db.scalar(
        select(MentorTopicProgress).where(
            MentorTopicProgress.user_id == user.id,
            MentorTopicProgress.mentor_key == mentor_key,
            MentorTopicProgress.path_slug == path_slug,
            MentorTopicProgress.topic_id == topic_id,
        )
    )
    if not row:
        row = MentorTopicProgress(
            user_id=user.id,
            mentor_key=mentor_key,
            path_slug=path_slug,
            module_key=module_key,
            topic_id=topic_id,
        )
        db.add(row)
        db.flush()
    return row


def _build_mentor_syllabus_payload(db: Session, user: User, mentor_key: str) -> dict:
    ctx = _mentor_profile_context(db, user)
    resolved_slug, raw_modules = get_syllabus_for_mentor(mentor_key, ctx["career_slug"])
    rows = db.scalars(
        select(MentorTopicProgress).where(
            MentorTopicProgress.user_id == user.id,
            MentorTopicProgress.mentor_key == mentor_key,
            MentorTopicProgress.path_slug == resolved_slug,
        )
    ).all()
    progress_map = {r.topic_id: r for r in rows}

    modules_out = []
    all_topics = []
    completed_modules = 0
    total_learning_seconds = 0
    accuracies = []
    solve_times = []
    assessment_scores = []
    weak_topics = []

    for mod in raw_modules:
        topics_out = []
        mod_done = 0
        for topic in mod["topics"]:
            p = progress_map.get(topic["topic_id"])
            completed = bool(p and p.completed)
            if completed:
                mod_done += 1
            if p:
                total_learning_seconds += p.learning_seconds or 0
                if p.accuracy_pct is not None:
                    accuracies.append(p.accuracy_pct)
                    if p.accuracy_pct < 70:
                        weak_topics.append({"topic_id": topic["topic_id"], "title": topic["title"], "score": p.accuracy_pct})
                if p.avg_solve_seconds is not None:
                    solve_times.append(p.avg_solve_seconds)
                if p.assessment_score is not None:
                    assessment_scores.append(p.assessment_score)
                    if not p.assessment_passed and not any(w["topic_id"] == topic["topic_id"] for w in weak_topics):
                        weak_topics.append({"topic_id": topic["topic_id"], "title": topic["title"], "score": p.assessment_score})

            t_obj = {
                **topic,
                "module_key": mod["module_key"],
                "module_title": mod["title"],
                "teaching_completed": bool(p and p.teaching_completed),
                "exercises_attempted": p.exercises_attempted if p else 0,
                "exercises_completed": bool(p and p.exercises_completed),
                "assessment_score": p.assessment_score if p else None,
                "assessment_passed": bool(p and p.assessment_passed),
                "completed": completed,
                "last_stage": p.last_stage if p else "concept",
                "learning_seconds": p.learning_seconds if p else 0,
            }
            topics_out.append(t_obj)
            all_topics.append(t_obj)

        mod_completed = mod_done == len(topics_out) and len(topics_out) > 0
        if mod_completed:
            completed_modules += 1
        modules_out.append(
            {
                "module_key": mod["module_key"],
                "title": mod["title"],
                "level": mod["level"],
                "completed": mod_completed,
                "completed_topics": mod_done,
                "total_topics": len(topics_out),
                "progress_pct": round(mod_done / len(topics_out) * 100) if topics_out else 0,
                "topics": topics_out,
            }
        )

    completed_topics = [t for t in all_topics if t["completed"]]
    pending_topics = [t for t in all_topics if not t["completed"]]
    current_topic = pending_topics[0] if pending_topics else (all_topics[-1] if all_topics else None)
    current_level = current_topic["level_label"] if current_topic else "Level 1: Fundamentals & Basics"
    recommended_next = pending_topics[:3]

    return {
        "mentor_key": mentor_key,
        "career_path": ctx["career_path"],
        "career_slug": resolved_slug,
        "has_selected_path": ctx["has_selected_path"],
        "current_level": current_level,
        "current_topic": current_topic,
        "total_modules": len(modules_out),
        "completed_modules": completed_modules,
        "total_topics": len(all_topics),
        "completed_topics": len(completed_topics),
        "pending_topics_count": len(pending_topics),
        "completion_pct": round(len(completed_topics) / len(all_topics) * 100) if all_topics else 0,
        "learning_hours": round(total_learning_seconds / 3600, 2),
        "learning_minutes": round(total_learning_seconds / 60),
        "avg_accuracy_pct": round(sum(accuracies) / len(accuracies)) if accuracies else None,
        "avg_solve_seconds": round(sum(solve_times) / len(solve_times)) if solve_times else None,
        "avg_assessment_score": round(sum(assessment_scores) / len(assessment_scores)) if assessment_scores else None,
        "weak_topics": weak_topics[:5],
        "recommended_next": recommended_next,
        "modules": modules_out,
    }


class MentorStartIn(BaseModel):
    mentor_key: str
    day: int = 1
    language: str = "English"
    topic_id: str | None = None
    stage: str = "concept"
    gender: str | None = None


class MentorTurnIn(BaseModel):
    message: str = Field(min_length=1)
    history: list[dict] = []
    day: int = 1
    language: str = "English"
    topic_id: str | None = None
    stage: str = "concept"
    gender: str | None = None


class MentorEndIn(BaseModel):
    mentor_key: str
    duration_seconds: int = 0
    transcript: list[dict] = []
    day: int = 1
    language: str = "English"
    topic_id: str | None = None
    gender: str | None = None


class TopicStageIn(BaseModel):
    stage: str = "concept"
    teaching_completed: bool = False
    learning_seconds: int = 0


class TopicExerciseIn(BaseModel):
    submission: str = ""
    selected_option: int | None = None
    problem_index: int = 0
    solve_seconds: int = 0


class TopicAssessmentIn(BaseModel):
    answers: list[int] = Field(default_factory=list)


@router.get("/mentor-syllabus/{mentor_key}", response_model=dict)
def get_mentor_syllabus(
    mentor_key: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if mentor_key not in VIDEO_MENTORS:
        raise HTTPException(status_code=404, detail="Unknown mentor")
    return _build_mentor_syllabus_payload(db, user, mentor_key)


@router.get("/mentor-topics/{mentor_key}/{topic_id}/lesson", response_model=dict)
def get_mentor_topic_lesson(
    mentor_key: str,
    topic_id: str,
    stage: str = "concept",
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if mentor_key not in VIDEO_MENTORS:
        raise HTTPException(status_code=404, detail="Unknown mentor")
    ctx = _mentor_profile_context(db, user)
    resolved_slug, _ = get_syllabus_for_mentor(mentor_key, ctx["career_slug"])
    mod, topic = find_topic(mentor_key, resolved_slug, topic_id)
    if not mod or not topic:
        raise HTTPException(status_code=404, detail="Topic not found in selected roadmap")
    lesson = build_topic_lesson(mentor_key, resolved_slug, topic_id)
    progress = db.scalar(
        select(MentorTopicProgress).where(
            MentorTopicProgress.user_id == user.id,
            MentorTopicProgress.mentor_key == mentor_key,
            MentorTopicProgress.path_slug == resolved_slug,
            MentorTopicProgress.topic_id == topic_id,
        )
    )
    active_stage = stage or (progress.last_stage if progress else "concept")
    return {
        "lesson": lesson,
        "whiteboard": build_whiteboard_for_stage(lesson, active_stage),
        "progress": {
            "teaching_completed": bool(progress and progress.teaching_completed),
            "exercises_attempted": progress.exercises_attempted if progress else 0,
            "exercises_completed": bool(progress and progress.exercises_completed),
            "assessment_score": progress.assessment_score if progress else None,
            "assessment_passed": bool(progress and progress.assessment_passed),
            "completed": bool(progress and progress.completed),
            "last_stage": progress.last_stage if progress else "concept",
            "learning_seconds": progress.learning_seconds if progress else 0,
        },
    }


@router.post("/mentor-topics/{mentor_key}/{topic_id}/stage", response_model=dict)
def update_mentor_topic_stage(
    mentor_key: str,
    topic_id: str,
    payload: TopicStageIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if mentor_key not in VIDEO_MENTORS:
        raise HTTPException(status_code=404, detail="Unknown mentor")
    ctx = _mentor_profile_context(db, user)
    resolved_slug, _ = get_syllabus_for_mentor(mentor_key, ctx["career_slug"])
    mod, topic = find_topic(mentor_key, resolved_slug, topic_id)
    if not mod or not topic:
        raise HTTPException(status_code=404, detail="Topic not found")

    row = _get_or_create_topic_progress(db, user, mentor_key, resolved_slug, mod["module_key"], topic_id)
    row.last_stage = payload.stage
    if payload.teaching_completed:
        row.teaching_completed = True
    if payload.learning_seconds > 0:
        row.learning_seconds += payload.learning_seconds
    row.completed = bool(row.teaching_completed and row.exercises_completed and row.assessment_passed)
    db.commit()
    return {
        "topic_id": topic_id,
        "last_stage": row.last_stage,
        "teaching_completed": row.teaching_completed,
        "exercises_completed": row.exercises_completed,
        "assessment_passed": row.assessment_passed,
        "completed": row.completed,
    }


@router.post("/mentor-topics/{mentor_key}/{topic_id}/exercise", response_model=dict)
def submit_mentor_topic_exercise(
    mentor_key: str,
    topic_id: str,
    payload: TopicExerciseIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if mentor_key not in VIDEO_MENTORS:
        raise HTTPException(status_code=404, detail="Unknown mentor")
    ctx = _mentor_profile_context(db, user)
    resolved_slug, _ = get_syllabus_for_mentor(mentor_key, ctx["career_slug"])
    mod, topic = find_topic(mentor_key, resolved_slug, topic_id)
    if not mod or not topic:
        raise HTTPException(status_code=404, detail="Topic not found")

    lesson = build_topic_lesson(mentor_key, resolved_slug, topic_id)
    eval_res = evaluate_exercise(
        mentor_key,
        lesson,
        payload.submission,
        selected_option=payload.selected_option,
        problem_index=payload.problem_index,
        solve_seconds=payload.solve_seconds,
    )
    row = _get_or_create_topic_progress(db, user, mentor_key, resolved_slug, mod["module_key"], topic_id)
    row.exercises_attempted += 1
    if eval_res["passed"]:
        row.exercises_completed = True
    row.accuracy_pct = eval_res["accuracy_pct"]
    if payload.solve_seconds > 0:
        row.avg_solve_seconds = payload.solve_seconds
    row.completed = bool(row.teaching_completed and row.exercises_completed and row.assessment_passed)
    db.commit()
    return {
        **eval_res,
        "exercises_attempted": row.exercises_attempted,
        "exercises_completed": row.exercises_completed,
        "topic_completed": row.completed,
    }


@router.post("/mentor-topics/{mentor_key}/{topic_id}/assess", response_model=dict)
def assess_mentor_topic(
    mentor_key: str,
    topic_id: str,
    payload: TopicAssessmentIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if mentor_key not in VIDEO_MENTORS:
        raise HTTPException(status_code=404, detail="Unknown mentor")
    ctx = _mentor_profile_context(db, user)
    resolved_slug, modules = get_syllabus_for_mentor(mentor_key, ctx["career_slug"])
    mod, topic = find_topic(mentor_key, resolved_slug, topic_id)
    if not mod or not topic:
        raise HTTPException(status_code=404, detail="Topic not found")

    lesson = build_topic_lesson(mentor_key, resolved_slug, topic_id)
    result = evaluate_assessment(lesson, payload.answers)
    row = _get_or_create_topic_progress(db, user, mentor_key, resolved_slug, mod["module_key"], topic_id)
    row.assessment_score = result["score"]
    if result["passed"]:
        row.assessment_passed = True
    row.completed = bool(row.teaching_completed and row.exercises_completed and row.assessment_passed)
    db.flush()

    # Sync My Path module completion if all topics in this module are completed
    if mentor_key == "technical-mentor" and row.completed:
        mod_topic_ids = {t["topic_id"] for t in mod["topics"]}
        done_rows = db.scalars(
            select(MentorTopicProgress).where(
                MentorTopicProgress.user_id == user.id,
                MentorTopicProgress.mentor_key == mentor_key,
                MentorTopicProgress.path_slug == resolved_slug,
                MentorTopicProgress.module_key == mod["module_key"],
                MentorTopicProgress.completed == True,  # noqa: E712
            )
        ).all()
        if len({r.topic_id for r in done_rows}) >= len(mod_topic_ids):
            existing_mod = db.scalar(
                select(PathModuleProgress).where(
                    PathModuleProgress.user_id == user.id,
                    PathModuleProgress.path_slug == resolved_slug,
                    PathModuleProgress.module_key == mod["module_key"],
                )
            )
            if existing_mod:
                existing_mod.completed = True
            else:
                db.add(
                    PathModuleProgress(
                        user_id=user.id,
                        path_slug=resolved_slug,
                        module_key=mod["module_key"],
                        completed=True,
                    )
                )

    db.commit()
    return {
        **result,
        "teaching_completed": row.teaching_completed,
        "exercises_completed": row.exercises_completed,
        "assessment_passed": row.assessment_passed,
        "topic_completed": row.completed,
    }


@router.get("/mentor-curriculum", response_model=dict)
def get_mentor_curriculum(user: User = Depends(get_current_user)):
    return {
        "languages": SUPPORTED_MENTOR_LANGUAGES,
        "mentors": {
            key: {
                "key": m["key"],
                "name": m["name"],
                "person_name": m["person_name"],
                "specialization": m["specialization"],
                "day_plan": m["day_plan"],
            }
            for key, m in VIDEO_MENTORS.items()
        },
    }


@router.get("/mentor-sessions", response_model=list[dict])
def list_mentor_sessions(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.scalars(
        select(MentorVideoSession)
        .where(MentorVideoSession.user_id == user.id)
        .order_by(MentorVideoSession.created_at.desc())
    ).all()
    return [
        {
            "id": r.id,
            "mentor_key": r.mentor_key,
            "mentor_name": r.mentor_name,
            "duration_seconds": r.duration_seconds,
            "topics": r.topics,
            "summary": r.summary,
            "feedback": r.feedback,
            "next_steps": r.next_steps,
            "transcript": r.transcript,
            "created_at": r.created_at.isoformat(),
        }
        for r in rows
    ]


@router.post("/mentor-sessions/start", response_model=dict)
async def start_mentor_session(
    payload: MentorStartIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    mentor = VIDEO_MENTORS.get(payload.mentor_key)
    if not mentor:
        raise HTTPException(status_code=404, detail="Unknown mentor")
    ctx = _mentor_profile_context(db, user)
    day_info = _get_day_info(mentor, payload.day)
    language = _normalize_language(payload.language)

    # Resolve roadmap-linked topic (explicit topic_id or auto-resume next pending topic)
    syllabus_summary = _build_mentor_syllabus_payload(db, user, payload.mentor_key)
    resolved_topic_id = payload.topic_id or (
        syllabus_summary["current_topic"]["topic_id"] if syllabus_summary["current_topic"] else None
    )
    lesson = build_topic_lesson(payload.mentor_key, ctx["career_slug"], resolved_topic_id)
    whiteboard = build_whiteboard_for_stage(lesson, payload.stage or "concept")
    subtopics_str = ", ".join(lesson["subtopics"][:3])
    persona = _resolve_mentor_persona(payload.mentor_key, payload.gender)
    person_name = persona["person_name"]

    if mentor["key"] == "technical-mentor":
        english_greeting = (
            f"Hi {ctx['name']}! I'm {person_name}, your Technical Mentor. "
            f"I've loaded your {ctx['career_path']} roadmap—today we're learning '{lesson['topic_title']}' ({lesson['level_label']}). "
            f"We'll cover {subtopics_str} through Concept, Syntax, Programs, Workflows, and Interview Questions. "
            f"Look at the teaching board on your screen—shall we walk through the core definition first?"
        )
    elif mentor["key"] == "aptitude-mentor":
        english_greeting = (
            f"Hello {ctx['name']}! I'm {person_name}, your Aptitude Mentor. "
            f"For your {ctx['career_path']} placement prep, today's topic is '{lesson['topic_title']}'. "
            f"We'll master the Concept, Key Formulas, Easy Shortcuts, and Level 1 to Level 5 placement problems on the board. "
            f"Ready to start with the core concept of {lesson['subtopics'][0]}?"
        )
    else:
        english_greeting = (
            f"Welcome {ctx['name']}! I'm {person_name}, your Soft Skills Mentor. "
            f"Today's lesson is '{lesson['topic_title']}' tailored for your {ctx['career_path']} interviews. "
            f"We'll cover {subtopics_str}, check correct vs incorrect usage on the board, and practice aloud. "
            f"Let's begin—tell me in one or two sentences how comfortable you feel with {lesson['topic_title']} right now."
        )

    greeting = english_greeting
    if language != "English":
        translated = None
        if llm_service.enabled:
            translated = await llm_service.chat(
                system=(
                    f"{mentor['system']}\n"
                    f"IDENTITY: Your name is {person_name} ({persona['gender']} teacher).\n"
                    f"CRITICAL LANGUAGE RULE: Respond ONLY in {language}. "
                    f"Every single word must be in {language} only—do NOT use English except for unavoidable code keywords."
                ),
                user=(
                    f"Deliver this opening greeting for topic '{lesson['topic_title']}' naturally in {language} only:\n"
                    f"{english_greeting}"
                ),
            )
        if translated:
            greeting = translated.strip()
        else:
            greeting = (
                localized_greeting(
                    language,
                    ctx["name"],
                    person_name,
                    ctx["career_path"],
                    lesson["topic_title"],
                )
                or english_greeting
            )

    return {
        "mentor": {
            "key": mentor["key"],
            "name": mentor["name"],
            "person_name": person_name,
            "gender": persona["gender"],
            "voice_identity": persona["voice_identity"],
            "specialization": mentor["specialization"],
            "day_plan": mentor["day_plan"],
        },
        "day": day_info,
        "language": language,
        "context": ctx,
        "greeting": greeting,
        "lesson": lesson,
        "whiteboard": whiteboard,
    }


def _mentor_fallback_reply(mentor: dict, ctx: dict, message: str, day_info: dict, language: str) -> tuple[str, str]:
    lower = message.lower()
    day_prefix = f"Day {day_info['day']} ({day_info['title']}): "
    if mentor["key"] == "technical-mentor":
        if any(k in lower for k in ["debug", "error", "bug", "exception", "fail"]):
            return (
                f"{day_prefix}Good catch bringing that error up, {ctx['name']}. When debugging, let's isolate three things: "
                "the exact input state before the failing line, the data types being passed, and any edge cases like empty lists or null values. "
                "Tell me what output you expected versus what you actually got, and we'll trace it line by line.",
                "questioning",
            )
        if any(k in lower for k in ["rag", "llm", "agent", "ai", "ml"]) or day_info["day"] in (5, 6):
            return (
                f"{day_prefix}Great question for your {ctx['career_path']} path! In {day_info['topics'][0]}, think of it as three clean stages: "
                "preparing and structuring your data, selecting the right model or retrieval step, and validating outputs to prevent errors or hallucinations. "
                f"Which part of {day_info['topics'][0]} would you like to walk through first?",
                "explaining",
            )
        if any(k in lower for k in ["sql", "database", "query", "join"]) or day_info["day"] == 3:
            return (
                f"{day_prefix}Let's break SQL down clearly. Always read a query in execution order: FROM and JOINs first, then WHERE to filter rows, "
                "GROUP BY to aggregate, HAVING to filter groups, and SELECT/ORDER BY last. "
                "To check your understanding: when would you use HAVING instead of WHERE?",
                "questioning",
            )
        return (
            f"{day_prefix}Let's focus on {day_info['topics'][0]}, {ctx['name']}. Start from the core input-output contract, "
            f"then trace how data transforms step by step to {day_info['objective'].lower()} "
            "On a scale of 1 to 5, how comfortable are you with this topic right now so I can pitch the example at the right level?",
            "explaining",
        )

    if mentor["key"] == "aptitude-mentor":
        if any(k in lower for k in ["quant", "percent", "profit", "time", "speed", "ratio"]) or day_info["day"] in (1, 2, 3, 4):
            return (
                f"{day_prefix}Awesome, let's sharpen {day_info['topics'][0]}, {ctx['name']}! A golden placement shortcut for percentage changes: "
                "use successive multipliers instead of picking 100 every time—for example, +20% then -20% is 1.2 × 0.8 = 0.96, so a 4% drop in two seconds. "
                "Ready for a quick timed question? If a price rises 25% and then drops 20%, what's the net change?",
                "questioning",
            )
        if any(k in lower for k in ["logic", "reason", "series", "puzzle", "syllogism"]) or day_info["day"] in (5, 6):
            return (
                f"{day_prefix}For {day_info['topics'][0]}, always check the first-order difference and second-order difference on number series, "
                "and draw quick Venn diagrams for syllogisms so you never confuse 'some' with 'all'. "
                "Try this one out loud: 2, 6, 12, 20, 30—what comes next and why?",
                "questioning",
            )
        return (
            f"{day_prefix}Got it, {ctx['name']}! Today we are mastering {', '.join(day_info['topics'])}. "
            "In placement aptitude, accuracy under time pressure comes from recognizing the pattern in the first 10 seconds. "
            f"Ready to try a quick problem on {day_info['topics'][0]}?",
            "encouraging",
        )

    # softskills-mentor
    if any(k in lower for k in ["intro", "myself", "hr", "interview", "tell me"]) or day_info["day"] in (1, 3, 6):
        return (
            f"{day_prefix}Let's polish your answer for {day_info['topics'][0]}, {ctx['name']}! Use the Present–Past–Future formula in 60 seconds: "
            f"your current focus on {ctx['career_path']}, one quantified project from your past, and why you're excited for the role ahead. "
            "Go ahead and say your 30-second version out loud right now, and I'll give you feedback on clarity and confidence.",
            "encouraging",
        )
    if any(k in lower for k in ["gd", "group", "discussion", "speak", "nervous", "confidence"]) or day_info["day"] in (2, 4, 5):
        return (
            f"{day_prefix}Great focus on {day_info['topics'][0]}! Pause for one full second before speaking, anchor your point with one fact or example, "
            "and keep your sentences crisp and structured—recruiters score clarity and listening just as highly as speaking time. "
            "Try summarizing your viewpoint in three crisp sentences right now.",
            "explaining",
        )
    return (
        f"{day_prefix}I love that you're practicing {day_info['topics'][0]}, {ctx['name']}. Remember: strong communication is 70% clear structure and 30% calm pacing. "
        "Speak a 2-sentence answer to me right now, and I'll evaluate your fluency, clarity, and vocabulary.",
        "encouraging",
    )


def _infer_stage_from_message(mentor_key: str, message: str, current_stage: str) -> str:
    lower = message.lower()
    if mentor_key == "technical-mentor":
        if any(k in lower for k in ("syntax", "keyword", "format")):
            return "syntax"
        if any(k in lower for k in ("program", "code", "example", "exercise", "write")):
            return "programs"
        if any(k in lower for k in ("workflow", "internal", "architecture", "step")):
            return "workflows"
        if any(k in lower for k in ("interview", "question", "qa", "q&a")):
            return "interview_questions"
        if any(k in lower for k in ("concept", "definition", "what is")):
            return "concept"
    elif mentor_key == "aptitude-mentor":
        if any(k in lower for k in ("formula", "equation")):
            return "formulas"
        if any(k in lower for k in ("trick", "shortcut", "fast", "mental")):
            return "tricks"
        if any(k in lower for k in ("problem", "question", "practice", "solve", "quiz")):
            return "problems"
        if any(k in lower for k in ("concept", "meaning")):
            return "concept"
    else:
        if any(k in lower for k in ("example", "correct", "incorrect", "compare")):
            return "examples"
        if any(k in lower for k in ("practice", "speak", "activity", "exercise", "evaluate")):
            return "activity"
        if any(k in lower for k in ("rule", "concept", "grammar")):
            return "concept"
    return current_stage


@router.post("/mentor-sessions/{mentor_key}/turn", response_model=dict)
async def mentor_session_turn(
    mentor_key: str,
    payload: MentorTurnIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    mentor = VIDEO_MENTORS.get(mentor_key)
    if not mentor:
        raise HTTPException(status_code=404, detail="Unknown mentor")

    ctx = _mentor_profile_context(db, user)
    day_info = _get_day_info(mentor, payload.day)
    language = _normalize_language(payload.language)
    persona = _resolve_mentor_persona(mentor_key, payload.gender)
    person_name = persona["person_name"]
    lesson = build_topic_lesson(mentor_key, ctx["career_slug"], payload.topic_id)
    next_stage = _infer_stage_from_message(mentor_key, payload.message, payload.stage)
    whiteboard = build_whiteboard_for_stage(lesson, next_stage)

    recent_history = "\n".join(
        f"{item.get('speaker', 'user')}: {item.get('text', '')}"
        for item in payload.history[-6:]
    )
    system = (
        f"{mentor['system']}\n"
        f"IDENTITY: Your name is {person_name} ({persona['gender']} teacher).\n"
        f"ROADMAP TOPIC -> {lesson['topic_title']} ({lesson['level_label']}) | "
        f"Subtopics: {', '.join(lesson['subtopics'])} | Active Board Stage: {next_stage}.\n"
        f"CRITICAL LANGUAGE RULE: You MUST teach and respond ONLY in {language}. "
        f"Every single word, explanation, example, and question MUST be in {language} only. "
        f"Do NOT switch to English or any other language (unless {language} is English).\n"
        f"Student Profile -> Name: {ctx['name']}, Career Path: {ctx['career_path']}, "
        f"Readiness: {ctx['readiness']}%, Skills: {ctx['skills_summary']}, "
        f"Skill Gaps: {', '.join(ctx['gaps']) or 'none identified'}, "
        f"Completed Path Modules: {ctx['completed_modules']}."
    )
    prompt = (
        f"Recent conversation:\n{recent_history}\n\n"
        f"Student just said: {payload.message}\n\n"
        f"Respond naturally as {person_name} in 2-4 spoken sentences, teaching '{lesson['topic_title']}' "
        f"(stage: {next_stage}) strictly in {language}, referencing the teaching board and ending with a quick check-for-understanding question."
    )
    fallback_text, expression = _mentor_fallback_reply(mentor, ctx, payload.message, day_info, language)
    if language != "English":
        localized = localized_turn_reply(language, mentor_key, ctx["name"], lesson["topic_title"])
        if localized:
            fallback_text = localized
    reply = (await llm_service.chat(system, prompt)) or fallback_text

    return {
        "reply": reply,
        "expression": expression,
        "mentor_name": person_name,
        "gender": persona["gender"],
        "day": day_info["day"],
        "language": language,
        "stage": next_stage,
        "whiteboard": whiteboard,
    }


@router.post("/mentor-sessions/end", response_model=dict, status_code=201)
def end_mentor_session(
    payload: MentorEndIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    mentor = VIDEO_MENTORS.get(payload.mentor_key)
    if not mentor:
        raise HTTPException(status_code=404, detail="Unknown mentor")

    ctx = _mentor_profile_context(db, user)
    day_info = _get_day_info(mentor, payload.day)
    language = _normalize_language(payload.language)
    user_turns = [t.get("text", "") for t in payload.transcript if t.get("speaker") == "student"]
    topics = [f"Day {day_info['day']}: {day_info['title']} ({language})"]
    if payload.topic_id:
        mod, topic = find_topic(payload.mentor_key, ctx["career_slug"], payload.topic_id)
        if mod and topic:
            topics = [f"{topic['title']} ({language})"]
            row = _get_or_create_topic_progress(
                db, user, payload.mentor_key, ctx["career_slug"], mod["module_key"], payload.topic_id
            )
            row.learning_seconds += max(payload.duration_seconds, 0)
            if len(user_turns) >= 1 or payload.duration_seconds >= 30:
                row.teaching_completed = True
            row.completed = bool(row.teaching_completed and row.exercises_completed and row.assessment_passed)

    for text in user_turns[:2]:
        snippet = text.strip().rstrip("?.!")
        if snippet:
            topics.append(snippet[:55] + ("…" if len(snippet) > 55 else ""))

    persona = _resolve_mentor_persona(payload.mentor_key, payload.gender)
    summary = (
        f"Completed a {max(1, payload.duration_seconds // 60)}m live video mentoring session with {persona['person_name']} "
        f"({mentor['name']}, {persona['gender'].title()} Voice) on Day {day_info['day']}: {day_info['title']} in {language} for your {ctx['career_path']} roadmap."
    )
    feedback = (
        f"Good engagement across {len(user_turns)} spoken/interactive turns. "
        + (
            f"Keep prioritizing your top skill gaps ({', '.join(ctx['gaps'])})."
            if ctx["gaps"]
            else "Continue practicing consistently to maintain placement readiness."
        )
    )
    next_steps = mentor["recommended_next"]

    row = MentorVideoSession(
        user_id=user.id,
        mentor_key=mentor["key"],
        mentor_name=mentor["name"],
        duration_seconds=max(payload.duration_seconds, 0),
        topics=topics,
        summary=summary,
        feedback=feedback,
        next_steps=next_steps,
        transcript=payload.transcript[-40:],
    )
    db.add(row)
    db.commit()
    db.refresh(row)

    return {
        "id": row.id,
        "mentor_key": row.mentor_key,
        "mentor_name": row.mentor_name,
        "duration_seconds": row.duration_seconds,
        "topics": row.topics,
        "summary": row.summary,
        "feedback": row.feedback,
        "next_steps": row.next_steps,
        "transcript": row.transcript,
        "created_at": row.created_at.isoformat(),
    }
