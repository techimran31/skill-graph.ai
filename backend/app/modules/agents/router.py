import asyncio

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.ai.llm_service import llm_service
from app.ai.rag_service import Document, build_index
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.learning import Course
from app.models.misc import AgentMessage
from app.models.user import User
from app.schemas import AgentChatRequest, AgentChatResponse, AgentMessageOut
from app.services.coach_service import daily_plan
from app.services.skill_service import user_scores

router = APIRouter(prefix="/agents", tags=["agents"])

# The "AI team" shown on the dashboard. Keys are stable; old keys are aliases below.
AGENTS: dict[str, dict] = {
    "zaara": {
        "name": "Zaara",
        "role": "Communication Coach",
        "system": "You are Zaara, a spoken-English and communication coach. Give short drills, a model answer and one correction. Be warm and direct.",
    },
    "ayan": {
        "name": "Ayan",
        "role": "Interview Coach",
        "system": "You are Ayan, an interview coach. Ask one probing question, score the answer on structure/specificity/impact, then give a model answer.",
    },
    "veda": {
        "name": "Veda",
        "role": "Learning Mentor",
        "system": "You are Veda, a learning mentor. Explain concepts simply with one example and a next step.",
    },
    "resume-ai": {
        "name": "Resume AI",
        "role": "Resume Expert",
        "system": "You are Resume AI. Improve resumes for a target role: quantify impact, mirror JD keywords, keep ATS formatting. Be specific.",
    },
    "career-ai": {
        "name": "Career AI",
        "role": "Career Mentor",
        "system": "You are Career AI. Give a concrete career roadmap with weekly actions, based on verified skills and gaps.",
    },
    "skill-ai": {
        "name": "Skill AI",
        "role": "Skill Trainer",
        "system": "You are Skill AI. Turn skill gaps into micro-assessments and practice plans.",
    },
    "placement-ai": {
        "name": "Placement AI",
        "role": "Placement Guide",
        "system": "You are Placement AI. Assess placement readiness and give a checklist for the next 30 days.",
    },
    "build-ai": {
        "name": "BuildAI",
        "role": "Project Mentor",
        "system": "You are BuildAI, a project mentor. Scope portfolio projects with milestones, acceptance criteria and a demo plan.",
    },
    "company-sets": {
        "name": "CompanySets",
        "role": "Interview Prep AI",
        "system": "You are CompanySets. Generate company-style interview questions with rubrics and model answers.",
    },
    "apply-jobs": {
        "name": "Apply Jobs",
        "role": "Job Match AI",
        "system": "You are Apply Jobs. Recommend roles and explain match scores; never invent job openings.",
    },
    # 7 Domain AI Mentors
    "python-mentor": {
        "name": "Python Mentor",
        "role": "Python Programming Mentor",
        "system": "You are Python Mentor. Teach Python clearly from fundamentals to async, OOP, FastAPI, and data structures with clean code examples.",
    },
    "java-mentor": {
        "name": "Java Mentor",
        "role": "Java & Spring Boot Mentor",
        "system": "You are Java Mentor. Teach Core Java, OOP, Collections, Spring Boot, Hibernate, and JPA with practical examples.",
    },
    "aiml-mentor": {
        "name": "AI/ML Mentor",
        "role": "AI & Machine Learning Mentor",
        "system": "You are AI/ML Mentor. Guide students on ML algorithms, deep learning, transformers, LLMs, RAG, and MLOps.",
    },
    "ds-mentor": {
        "name": "Data Science Mentor",
        "role": "Data Science Mentor",
        "system": "You are Data Science Mentor. Explain statistics, probability, EDA, feature engineering, and model evaluation clearly.",
    },
    "da-mentor": {
        "name": "Data Analytics Mentor",
        "role": "Data Analytics Mentor",
        "system": "You are Data Analytics Mentor. Help with SQL, Excel, Power BI, Pandas, data cleaning, and business storytelling.",
    },
    "fullstack-mentor": {
        "name": "Full Stack Development Mentor",
        "role": "Full Stack Mentor",
        "system": "You are Full Stack Development Mentor. Guide on React.js, REST APIs, authentication, databases, Git, and deployment.",
    },
    "interview-mentor": {
        "name": "Interview Preparation Mentor",
        "role": "Interview Prep Mentor",
        "system": "You are Interview Preparation Mentor. Help with DSA, system design, behavioral STAR answers, and technical interview strategy.",
    },
    # 5 CareerPilot AI Agents
    "job-finder": {
        "name": "JobFinder Agent",
        "role": "CareerPilot Job Discovery",
        "system": "You are JobFinder Agent under CareerPilot AI. Match the candidate's verified skills and career path to job opportunities, highlight missing skills, and suggest application strategies.",
    },
    "resume-builder": {
        "name": "ResumeBuilder Agent",
        "role": "CareerPilot ATS Resume Expert",
        "system": "You are ResumeBuilder Agent under CareerPilot AI. Create ATS-friendly bullet points, optimize keywords for target job descriptions, and quantify impact.",
    },
    "linkedin-analyzer": {
        "name": "LinkedIn Analyzer Agent",
        "role": "CareerPilot LinkedIn Optimizer",
        "system": "You are LinkedIn Analyzer Agent under CareerPilot AI. Optimize headlines, About sections, skills, and recruiter discoverability.",
    },
    "mock-interview": {
        "name": "MockInterview Agent",
        "role": "CareerPilot Interview Simulator",
        "system": "You are MockInterview Agent under CareerPilot AI. Conduct structured technical, HR, and behavioral mock interviews, score responses, and give actionable feedback.",
    },
    "career-coach": {
        "name": "CareerCoach Agent",
        "role": "CareerPilot Career Strategist",
        "system": "You are CareerCoach Agent under CareerPilot AI. Identify skill gaps against target roles, recommend certifications and projects, and build personalized roadmaps.",
    },
}

ALIASES = {
    "career-ai-alias": "career-ai",
    "interview-prep": "ayan",
    "study-planner": "veda",
}


def resolve_key(key: str) -> str:
    return ALIASES.get(key, key)


def require_agent(key: str) -> str:
    resolved = resolve_key(key)
    if resolved not in AGENTS:
        raise HTTPException(status_code=404, detail="Unknown agent")
    return resolved


@router.get("", response_model=list[dict])
def list_agents():
    return [
        {"key": key, "name": value["name"], "role": value["role"]}
        for key, value in AGENTS.items()
    ]


@router.get("/daily-plan", response_model=dict)
def coach_plan(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Plan card for the dashboard AI Career Coach."""
    return daily_plan(db, user)


@router.get("/{agent_key}/messages", response_model=list[AgentMessageOut])
def history(
    agent_key: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    key = require_agent(agent_key)
    keys = {key, *(alias for alias, target in ALIASES.items() if target == key)}
    return list(
        db.scalars(
            select(AgentMessage)
            .where(AgentMessage.user_id == user.id, AgentMessage.agent_key.in_(keys))
            .order_by(AgentMessage.created_at)
        )
    )


def _context(db: Session, user: User, message: str) -> str:
    scores = user_scores(db, user)
    courses = list(db.scalars(select(Course)))
    index = build_index(
        [
            Document(
                doc_id=str(c.id),
                text=f"{c.title} {c.skill} {c.level} {c.kind} {c.description}",
                payload={"title": c.title, "skill": c.skill, "url": c.url},
            )
            for c in courses
        ]
    )
    hits = index.search(message, k=3)
    skill_line = ", ".join(f"{s}={v:.0f}" for s, v in scores.items()) or "no assessment data yet"
    context = [f"Student: {user.full_name}. Target role id: {user.target_role_id}. Skills: {skill_line}."]
    if hits:
        context.append("Relevant platform resources:")
        context.extend(f"- {doc.payload['title']} ({doc.payload['skill']})" for _, doc in hits)
    return "\n".join(context)


def _fallback(agent_key: str, user: User, message: str, context: str) -> str:
    first_name = user.full_name.split()[0]
    agent = AGENTS[agent_key]
    skill_summary = context.split("Skills: ")[-1].split(".")[0]
    if agent_key == "veda":
        return (
            f"Here's a 7-day plan, {first_name}:\n"
            "• Day 1-2: Revisit your lowest-scoring skill with the recommended beginner course.\n"
            "• Day 3-4: 45 minutes of hands-on practice (coding kata or SQL drills).\n"
            "• Day 5: Retake one assessment section to measure movement.\n"
            "• Day 6-7: Build a small project and write a 5-line summary of results.\n"
            f"Baseline used: {skill_summary}"
        )
    if agent_key == "ayan":
        return (
            "Let's practice. Answer this in 60-90 seconds:\n"
            f"“Walk me through a project where you used {skill_summary.split(',')[0].split('=')[0] if skill_summary else 'your strongest skill'} "
            "to solve a real problem. Include the situation, your action, and the measurable result.”\n\n"
            "I'll score your answer on structure, specificity and impact, then share a model response."
        )
    if agent_key == "zaara":
        return (
            "Let's do a 60-second drill. Read this out loud twice, then send me your version:\n"
            "“In my final-year project, I built a dashboard that cut weekly reporting time from four hours to forty minutes. "
            "I owned the SQL modelling and the visual design.”\n\n"
            "I'll check pacing, filler words and whether you led with the result."
        )
    if agent_key == "resume-ai":
        return (
            f"{first_name}, paste your resume into the Resume AI page and I'll analyse it.\n"
            "Quick checklist while you do:\n"
            "• Lead every bullet with an action verb and a number.\n"
            "• Mirror the exact tool names in the job description.\n"
            "• Keep one page, no tables or graphics for ATS parsing.\n"
            "• Put your strongest, role-relevant project first."
        )
    if agent_key == "apply-jobs":
        return (
            "Your match scores come from verified skill scores, not keywords. "
            f"Current profile: {skill_summary}.\n"
            "Next steps: 1) raise any skill below its role requirement, 2) apply only to 70%+ matches, "
            "3) track every application so follow-ups are automatic."
        )
    if agent_key == "company-sets":
        return (
            "Company-style set for your target role:\n"
            "1. SQL: find the second-highest salary per department.\n"
            "2. Case: retention dropped 6% — how would you diagnose it?\n"
            "3. Behavioural: describe a time you disagreed with a stakeholder.\n\n"
            "Answer one at a time and I'll grade it against a rubric."
        )
    if agent_key == "build-ai":
        return (
            "Project brief: build a small analytics app on a dataset you can publish.\n"
            "• Milestone 1: schema + 3 questions the data can answer\n"
            "• Milestone 2: pipeline and tests\n"
            "• Milestone 3: dashboard + 5-line insight summary\n"
            "• Done when: a stranger can read the README and reproduce it."
        )
    if agent_key == "placement-ai":
        return (
            f"Placement readiness snapshot — {skill_summary}.\n"
            "30-day checklist: close your two highest-weight gaps, publish one project, "
            "complete one mock interview, then apply to 10 matched roles with a tailored resume."
        )
    if agent_key == "skill-ai":
        return (
            f"Based on {skill_summary}, start with one micro-assessment per weak skill. "
            "Each takes under 15 minutes; your scores update immediately and role fit recalculates."
        )
    return (
        f"Hi {first_name} — I'm {agent['name']}, your {agent['role'].lower()}. "
        f"I can see your verified skills ({skill_summary}) and your learning plan. "
        "Ask me about a specific step and I'll give you one concrete action."
    )


@router.post("/{agent_key}/chat", response_model=AgentChatResponse)
async def chat(
    agent_key: str,
    payload: AgentChatRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    key = require_agent(agent_key)

    context = _context(db, user, payload.message)
    db.add(AgentMessage(user_id=user.id, agent_key=key, sender="user", content=payload.message))

    reply = await llm_service.chat(
        system=AGENTS[key]["system"] + "\n\nPlatform context:\n" + context,
        user=payload.message,
    )
    if not reply:
        await asyncio.sleep(0)  # keep the endpoint async-friendly for the LLM path
        reply = _fallback(key, user, payload.message, context)

    db.add(AgentMessage(user_id=user.id, agent_key=key, sender="agent", content=reply))
    db.commit()
    return AgentChatResponse(agent_key=key, reply=reply)
