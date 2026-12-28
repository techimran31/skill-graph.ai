"""Content banks for the three coached AI mentors.

Everything here is deterministic so the mentors keep working without an LLM
API key. The LLM (when configured) only polishes the delivery, never the score.
"""

from sqlalchemy import select

from app.ai.recommendation import recommend_courses
from app.models.learning import Course
from app.models.user import User
from app.services.skill_service import user_scores

ZAARA_DRILLS: list[dict] = [
    {
        "id": "intro",
        "title": "60-second introduction",
        "prompt": (
            "Introduce yourself for an interview in 60 seconds. Cover who you are, "
            "your strongest skill, and one measurable result."
        ),
        "focus": ["structure", "confidence", "impact"],
        "tips": [
            "Open with your role, not your college history.",
            "One skill + one proof point is enough.",
            "End with why this role is the logical next step.",
        ],
        "model": (
            "I'm a final-year computer science student who builds data products. "
            "Last semester I built a dashboard that cut my team's weekly reporting time "
            "from four hours to forty minutes, and I owned the SQL model and the charts. "
            "I'm looking for an analyst role where I can keep turning messy data into decisions."
        ),
    },
    {
        "id": "project",
        "title": "Explain a project result",
        "prompt": (
            "Describe a project you're proud of. State the problem, what you specifically did, "
            "and the result with a number."
        ),
        "focus": ["specificity", "ownership", "impact"],
        "tips": [
            "Say 'I' for your contribution, 'we' only for the team.",
            "Name the tools and the decision you made.",
            "Quantify the result: time saved, accuracy, users, revenue.",
        ],
        "model": (
            "Our support team was manually tagging 600 tickets a week. I built a Python "
            "classifier with a keyword fallback and shipped it as a small internal API. "
            "Manual tagging dropped to about 90 tickets a week, and the team reused the "
            "saved time for customer callbacks."
        ),
    },
    {
        "id": "conflict",
        "title": "Handling disagreement",
        "prompt": (
            "Tell me about a time you disagreed with a teammate or manager. "
            "What did you do and what happened?"
        ),
        "focus": ["structure", "judgement", "outcome"],
        "tips": [
            "Use STAR: situation, task, action, result.",
            "Show you listened before you pushed back.",
            "Land on the decision and what changed because of it.",
        ],
        "model": (
            "During a group project my teammate wanted to skip testing to hit the deadline. "
            "I asked to spend twenty minutes listing what could break, and we found two "
            "payment edge cases. We shipped a day late with tests, and the demo had zero "
            "failures. After that the team adopted a short pre-release checklist."
        ),
    },
    {
        "id": "failure",
        "title": "Describing a failure",
        "prompt": "Tell me about a time you failed. What did you learn and what did you change?",
        "focus": ["honesty", "ownership", "learning"],
        "tips": [
            "Pick a real failure with a real consequence.",
            "Spend most of the answer on what you changed afterwards.",
            "Avoid blaming tools or teammates.",
        ],
        "model": (
            "I once shipped an analysis with a join that duplicated rows, and my manager "
            "presented a 12% growth number that was really 4%. I rebuilt the query, added a "
            "row-count check, and now I always validate totals against the source before "
            "sharing. I also wrote the check into our team's query template."
        ),
    },
    {
        "id": "why-role",
        "title": "Why this role",
        "prompt": "Why do you want this role, and why this company?",
        "focus": ["clarity", "research", "motivation"],
        "tips": [
            "Connect your evidence to their actual product.",
            "Two concrete reasons beat five generic ones.",
            "Close with the value you'd add in the first 90 days.",
        ],
        "model": (
            "I want this analyst role because the work is close to the customer: your team "
            "ships weekly experiments and needs someone who can read the results quickly. "
            "I've done that on a smaller scale with class projects and an internship, and in "
            "the first 90 days I'd want to own the funnel dashboard and make it trustworthy."
        ),
    },
    {
        "id": "questions",
        "title": "Asking a strong question",
        "prompt": (
            "The interviewer asks 'Do you have any questions for me?' Ask two questions that "
            "show you understand the role."
        ),
        "focus": ["research", "curiosity", "clarity"],
        "tips": [
            "Ask about the work, not about perks.",
            "One question about success in the first 6 months.",
            "One question about how the team measures quality.",
        ],
        "model": (
            "Two questions: what does success look like for this role in the first six months, "
            "and how does the team decide which analyses are worth shipping? I'd also like to "
            "know how the team reviews dashboards before they go to leadership."
        ),
    },
]

AYAN_QUESTIONS: list[dict] = [
    {
        "id": "tell-me",
        "category": "Opening",
        "prompt": "Walk me through your background and why you're a fit for this role.",
        "rubric": ["background", "skill", "result", "role", "why"],
        "model": (
            "I'm a data-focused computer science student. Over the last year I built three "
            "analytics projects, including a dashboard that cut reporting time by 80%. "
            "I've also completed assessments in SQL and Python, so I can contribute to "
            "real analysis work from week one."
        ),
    },
    {
        "id": "project-deep",
        "category": "Project",
        "prompt": "Pick one project from your resume and go deep: problem, decisions, result.",
        "rubric": ["problem", "decision", "built", "result", "learned"],
        "model": (
            "The problem was slow weekly reporting. I chose a scheduled SQL pipeline over a "
            "manual spreadsheet because the source data changed daily. I built the model, "
            "added validation checks, and shipped a dashboard. Reporting dropped from four "
            "hours to forty minutes, and the main lesson was to validate totals early."
        ),
    },
    {
        "id": "sql-window",
        "category": "Technical",
        "prompt": "How would you find the second-highest salary in each department using SQL?",
        "rubric": ["partition", "order", "dense_rank", "row_number", "department", "salary"],
        "model": (
            "I'd use a window function: rank salaries per department with DENSE_RANK over "
            "PARTITION BY department ORDER BY salary DESC, then filter where the rank equals 2. "
            "DENSE_RANK handles ties better than ROW_NUMBER, which would skip a rank when two "
            "people share the top salary."
        ),
    },
    {
        "id": "metric-drop",
        "category": "Case",
        "prompt": "Weekly active users dropped 6% overnight. How would you investigate?",
        "rubric": ["segment", "instrumentation", "release", "seasonality", "hypothesis", "validate"],
        "model": (
            "First I'd confirm the drop is real and not instrumentation: check event volume and "
            "release history. Then segment by platform, geography, and new versus returning users. "
            "If it lines up with a release, I'd look at the funnel step that changed. I'd write "
            "down two or three hypotheses, validate with a query, and only then recommend a fix."
        ),
    },
    {
        "id": "conflict",
        "category": "Behavioural",
        "prompt": "Tell me about a time you disagreed with a stakeholder. How did you resolve it?",
        "rubric": ["situation", "listened", "evidence", "action", "result"],
        "model": (
            "A stakeholder wanted to present a 12% growth number that came from duplicated rows. "
            "I listened to what they needed, then showed the row counts and rebuilt the query. "
            "The corrected number was 4%. We presented the corrected figure with the reason, "
            "and the team added a validation step to the reporting template."
        ),
    },
    {
        "id": "failure",
        "category": "Behavioural",
        "prompt": "Describe a failure and what you changed afterwards.",
        "rubric": ["failure", "ownership", "impact", "change", "result"],
        "model": (
            "I shipped an analysis with a bad join that inflated a metric. I owned it, corrected "
            "the number with my manager before it went further, and added a row-count sanity "
            "check. Since then I validate totals before every share, and I've caught two more "
            "issues before they reached a stakeholder."
        ),
    },
    {
        "id": "prioritise",
        "category": "Case",
        "prompt": "You have three urgent requests and one day. How do you prioritise?",
        "rubric": ["impact", "deadline", "stakeholder", "communicate", "tradeoff"],
        "model": (
            "I'd rank by impact and reversibility: revenue or customer-facing issues first, "
            "then anything blocking another team. I'd confirm the deadline with each stakeholder, "
            "tell the third requester what I can deliver and when, and document the trade-off so "
            "nothing silently slips."
        ),
    },
    {
        "id": "why-company",
        "category": "Motivation",
        "prompt": "Why this company, and what would you do in your first 90 days?",
        "rubric": ["product", "research", "role", "plan", "value"],
        "model": (
            "Your product ships experiments weekly, so trustworthy metrics are the bottleneck. "
            "In the first 30 days I'd learn the data model and audit the main dashboard. By day 60 "
            "I'd own one recurring report, and by day 90 I'd automate one manual step so the team "
            "can spend more time on decisions."
        ),
    },
    {
        "id": "weakness",
        "category": "Behavioural",
        "prompt": "What's a real weakness you're working on?",
        "rubric": ["weakness", "evidence", "action", "progress"],
        "model": (
            "I used to over-polish analysis before sharing. I'd spend a day on formatting while "
            "the decision waited. I now share a rough version early with a clear caveat, and I "
            "timebox polish to the last 20%. My last two reviews were delivered a day earlier "
            "with the same quality."
        ),
    },
    {
        "id": "questions",
        "category": "Closing",
        "prompt": "What questions do you have for us?",
        "rubric": ["success", "team", "quality", "growth"],
        "model": (
            "What does success look like in the first six months? How does the team decide which "
            "analyses are worth shipping? And how do you review dashboards before they reach "
            "leadership?"
        ),
    },
]

VEDA_DAY_TEMPLATES = [
    ("Diagnose", "Retake the weakest assessment section to get a clean baseline", 25),
    ("Learn", "Finish the first recommended course module for your biggest gap", 45),
    ("Practise", "Do one timed drill on the same skill (no notes)", 30),
    ("Build", "Add one small feature or query to your portfolio project", 50),
    ("Explain", "Record a 90-second explanation of what you built", 15),
    ("Apply", "Tailor your resume to one matched role and apply", 30),
    ("Review", "Compare scores with day 1 and write next week's plan", 20),
]


def _focus_skills(user: User, scores: dict[str, float]) -> list[str]:
    role = user.target_role
    if role is None:
        ranked = sorted(scores.items(), key=lambda kv: kv[1])
        return [skill for skill, _ in ranked[:3]] or ["sql", "python", "communication"]
    required = role.required_skills or {}
    gaps = sorted(
        required.items(),
        key=lambda kv: (scores.get(kv[0], 0) - kv[1].get("level", 60)) * -1,
    )
    return [skill for skill, _ in gaps[:3]]


def build_study_plan(db, user: User) -> list[dict]:
    """Seven-day plan derived from the user's real gaps and course catalog."""
    scores = user_scores(db, user)
    focus = _focus_skills(user, scores)
    courses = list(db.scalars(select(Course)))
    required = (user.target_role.required_skills or {}) if user.target_role else {}
    gaps = [
        {
            "skill": skill,
            "gap": max(0.0, required.get(skill, {}).get("level", 70) - scores.get(skill, 0)),
            "required": required.get(skill, {}).get("level", 70),
            "weight": required.get(skill, {}).get("weight", 0.3),
        }
        for skill in focus
    ]
    picks = recommend_courses(courses, gaps, scores, limit=3)

    plan = []
    for index, (phase, task, minutes) in enumerate(VEDA_DAY_TEMPLATES):
        skill = focus[index % len(focus)]
        course = next((p for p in picks if p["skill"] == skill), picks[0] if picks else None)
        detail = task
        href = "/zirolearn"
        if phase == "Learn" and course:
            detail = f"{task}: {course['title']}"
            href = course["url"] or "/zirolearn"
        elif phase == "Diagnose":
            href = "/assessments"
        elif phase == "Build":
            href = "/ziroworkspace"
        elif phase == "Explain":
            href = "/mentors/zaara"
        elif phase == "Apply":
            href = "/auto-apply"
        elif phase == "Review":
            href = "/skill-passport"
        plan.append(
            {
                "id": f"d{index + 1}",
                "day": index + 1,
                "phase": phase,
                "title": detail,
                "skill": skill,
                "minutes": minutes,
                "href": href,
                "done": False,
            }
        )
    return plan
