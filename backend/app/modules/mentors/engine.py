"""Coaching engines for Zaara (communication), Ayan (interview) and Veda (learning).

Scores are computed from the answer text with explicit rubrics, so the mentors
are fully functional without an LLM key. The LLM only rewrites the coach note.
"""

import re
from datetime import UTC, datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.mentor import MentorSession
from app.models.user import User
from app.modules.mentors.content import (
    AYAN_QUESTIONS,
    ZAARA_DRILLS,
    build_study_plan,
)
from app.services.skill_service import user_scores

FILLERS = (
    "um",
    "uh",
    "erm",
    "like",
    "basically",
    "actually",
    "literally",
    "you know",
    "sort of",
    "kind of",
)
ACTION_VERBS = (
    "built",
    "led",
    "designed",
    "analysed",
    "analyzed",
    "shipped",
    "improved",
    "reduced",
    "increased",
    "automated",
    "owned",
    "launched",
    "migrated",
    "created",
    "wrote",
)
RESULT_WORDS = (
    "result",
    "impact",
    "reduced",
    "increased",
    "saved",
    "improved",
    "grew",
    "cut",
    "faster",
    "less",
    "more",
    "outcome",
)
SITUATION_WORDS = ("when", "while", "during", "at the time", "situation", "context")
SELF_WORDS = ("i ", "my ", "i've ", "i'd ", "me ")

MENTORS: dict[str, dict] = {
    "zaara": {
        "key": "zaara",
        "name": "Zaara",
        "role": "Communication Coach",
        "tagline": "Speak clearly, lead with the result, cut the filler.",
        "accent": "violet",
        "focus": ["Spoken English", "STAR stories", "Interview presence", "Filler control"],
        "outcomes": [
            "Six real interview answers you can reuse",
            "A fluency score after every attempt",
            "A model answer to compare against",
        ],
        "session_length": len(ZAARA_DRILLS),
    },
    "ayan": {
        "key": "ayan",
        "name": "Ayan",
        "role": "Interview Coach",
        "tagline": "A five-question mock loop scored on structure and evidence.",
        "accent": "sky",
        "focus": ["Mock interviews", "STAR structure", "Technical depth", "Answer scoring"],
        "outcomes": [
            "A five-question mock interview",
            "Rubric coverage on every answer",
            "A closing report with your weakest area",
        ],
        "session_length": 5,
    },
    "veda": {
        "key": "veda",
        "name": "Veda",
        "role": "Learning Mentor",
        "tagline": "A seven-day plan built from your real skill gaps.",
        "accent": "amber",
        "focus": ["Study plan", "Gap diagnosis", "Course picks", "Weekly review"],
        "outcomes": [
            "A seven-day plan tied to your gaps",
            "Course picks ranked by urgency",
            "A completion tracker you can follow",
        ],
        "session_length": 7,
    },
}


def clamp(value: float, low: float = 0.0, high: float = 100.0) -> float:
    return max(low, min(high, value))


def words(text: str) -> list[str]:
    return re.findall(r"[A-Za-z][A-Za-z'’-]*", text.lower())


def sentences(text: str) -> list[str]:
    parts = [part.strip() for part in re.split(r"[.!?]+", text) if part.strip()]
    return parts or [text.strip()]


def band(score: float) -> str:
    if score >= 85:
        return "Interview-ready"
    if score >= 70:
        return "Almost there"
    if score >= 50:
        return "Needs polish"
    return "Needs work"


def _count_hits(text: str, needles: tuple[str, ...]) -> int:
    return sum(1 for needle in needles if needle in text)


# --------------------------------------------------------------------------- #
# Zaara: communication scoring
# --------------------------------------------------------------------------- #
def score_communication(answer: str) -> dict:
    tokens = words(answer)
    count = len(tokens)
    if count < 8:
        return {
            "score": 8,
            "band": band(8),
            "metrics": [
                {"key": "fluency", "label": "Fluency", "value": 10, "note": "Too short to judge."},
                {"key": "clarity", "label": "Clarity", "value": 10, "note": "Too short to judge."},
                {"key": "structure", "label": "Structure", "value": 5, "note": "No story yet."},
                {"key": "impact", "label": "Impact", "value": 5, "note": "No result shared."},
            ],
            "strengths": [],
            "fixes": [
                "Write or say at least 40-60 words so I can hear a full answer.",
                "Use this shape: situation → what you did → the result.",
            ],
        }

    text = answer.lower()
    sentence_list = sentences(answer)
    avg_sentence = count / max(len(sentence_list), 1)
    filler_hits = sum(text.count(f" {filler} ") + text.startswith(filler + " ") for filler in FILLERS)
    numbers = len(re.findall(r"\b\d+(?:[.,]\d+)?%?\b", answer))
    result_hits = _count_hits(text, RESULT_WORDS)
    situation_hits = _count_hits(text, SITUATION_WORDS)
    action_hits = _count_hits(text, ACTION_VERBS)
    self_hits = _count_hits(text, SELF_WORDS)
    unique_ratio = len(set(tokens)) / count

    fluency = clamp(100 - filler_hits * 9 - max(0, avg_sentence - 24) * 3 - max(0, 8 - avg_sentence) * 2)
    clarity = clamp(100 - abs(avg_sentence - 15) * 3 - max(0, 0.45 - unique_ratio) * 200)
    structure = clamp(
        25
        + situation_hits * 12
        + action_hits * 10
        + (15 if numbers else 0)
        + (15 if result_hits else 0)
        + (10 if count >= 50 else 0)
    )
    impact = clamp(20 + numbers * 16 + result_hits * 14 + (15 if self_hits else 0))

    overall = round(fluency * 0.3 + clarity * 0.25 + structure * 0.25 + impact * 0.2)

    def note(value: float, good: str, bad: str) -> str:
        return good if value >= 70 else bad

    metrics = [
        {
            "key": "fluency",
            "label": "Fluency",
            "value": round(fluency),
            "note": note(fluency, f"Good pacing, {filler_hits} filler words.", f"{filler_hits} filler words slowed you down."),
        },
        {
            "key": "clarity",
            "label": "Clarity",
            "value": round(clarity),
            "note": note(clarity, f"{round(avg_sentence)} words per sentence — easy to follow.", f"{round(avg_sentence)} words per sentence is hard to follow; aim for 12-20."),
        },
        {
            "key": "structure",
            "label": "Structure",
            "value": round(structure),
            "note": note(structure, "Clear situation → action → result shape.", "Name the situation, then the action, then the result."),
        },
        {
            "key": "impact",
            "label": "Impact",
            "value": round(impact),
            "note": note(impact, "You quantified the outcome.", "Add one number: time saved, %, users, or accuracy."),
        },
    ]

    strengths: list[str] = []
    fixes: list[str] = []
    if fluency >= 70:
        strengths.append("Speaks in full sentences with few fillers.")
    else:
        fixes.append(f"Cut filler words — I counted {filler_hits}. Pause instead of saying 'um' or 'like'.")
    if impact >= 70:
        strengths.append("Leads with a measurable result.")
    else:
        fixes.append("Add a measurable result: 'cut reporting time from 4 hours to 40 minutes'.")
    if structure >= 70:
        strengths.append("Uses a recognisable STAR shape.")
    else:
        fixes.append("Start with the situation in one line, then say what you specifically did.")
    if self_hits >= 2:
        strengths.append("Uses 'I' to claim ownership.")
    else:
        fixes.append("Say 'I did' rather than 'we did' for your own contribution.")
    if avg_sentence > 24:
        fixes.append("Break long sentences. One idea per sentence lands better out loud.")

    return {
        "score": overall,
        "band": band(overall),
        "metrics": metrics,
        "strengths": strengths[:3],
        "fixes": fixes[:3],
    }


# --------------------------------------------------------------------------- #
# Ayan: interview scoring
# --------------------------------------------------------------------------- #
def score_interview(answer: str, rubric: list[str]) -> dict:
    tokens = words(answer)
    count = len(tokens)
    text = answer.lower()
    if count < 8:
        return {
            "score": 6,
            "band": band(6),
            "metrics": [
                {"key": "relevance", "label": "Rubric coverage", "value": 0, "note": "No answer yet."},
                {"key": "structure", "label": "Structure", "value": 5, "note": "No structure yet."},
                {"key": "evidence", "label": "Specificity", "value": 0, "note": "No evidence yet."},
                {"key": "depth", "label": "Depth", "value": 5, "note": "Too short."},
            ],
            "strengths": [],
            "fixes": ["Answer in 60-120 words using situation → action → result."],
            "missed": rubric[:4],
        }

    hit = [item for item in rubric if item in text]
    missed = [item for item in rubric if item not in text]
    numbers = len(re.findall(r"\b\d+(?:[.,]\d+)?%?\b", answer))
    situation_hits = _count_hits(text, SITUATION_WORDS)
    action_hits = _count_hits(text, ACTION_VERBS)
    result_hits = _count_hits(text, RESULT_WORDS)
    star = min(3, (1 if situation_hits else 0) + (1 if action_hits else 0) + (1 if result_hits else 0))

    relevance = clamp(len(hit) / max(len(rubric), 1) * 100)
    structure = clamp(30 + star * 20 + (10 if count >= 70 else 0))
    evidence = clamp(20 + numbers * 18 + (20 if action_hits >= 2 else 0) + (15 if self_hits_hit(text) else 0))
    depth = clamp(100 - abs(count - 130) * 0.45)

    overall = round(relevance * 0.4 + structure * 0.3 + evidence * 0.15 + depth * 0.15)

    metrics = [
        {
            "key": "relevance",
            "label": "Rubric coverage",
            "value": round(relevance),
            "note": f"Hit {len(hit)}/{len(rubric)} expected points.",
        },
        {
            "key": "structure",
            "label": "Structure",
            "value": round(structure),
            "note": "Situation → action → result is clear." if star == 3 else "Name the situation, action and result explicitly.",
        },
        {
            "key": "evidence",
            "label": "Specificity",
            "value": round(evidence),
            "note": f"{numbers} concrete number{'s' if numbers != 1 else ''} used." if numbers else "Add a number to make it credible.",
        },
        {
            "key": "depth",
            "label": "Depth",
            "value": round(depth),
            "note": f"{count} words — a strong answer is 80-180." if count < 80 or count > 180 else "Good length for an interview answer.",
        },
    ]

    strengths: list[str] = []
    fixes: list[str] = []
    if relevance >= 65:
        strengths.append("Covers most of what the interviewer is listening for.")
    if star == 3:
        strengths.append("Complete STAR structure.")
    if numbers:
        strengths.append("Uses concrete evidence, not adjectives.")
    if missed:
        fixes.append("Mention " + ", ".join(missed[:3]) + ".")
    if not numbers:
        fixes.append("Quantify the result: time, %, users, accuracy or money.")
    if star < 3:
        fixes.append("Missing part of STAR — state the situation, your action, and the result.")
    if count < 80:
        fixes.append("Expand to 80+ words — interviewers need enough detail to probe.")
    if count > 200:
        fixes.append("Tighten it: cover one story, not three.")

    return {
        "score": overall,
        "band": band(overall),
        "metrics": metrics,
        "strengths": strengths[:3],
        "fixes": fixes[:3],
        "missed": missed[:4],
    }


def self_hits_hit(text: str) -> bool:
    return any(word in text for word in SELF_WORDS)


# --------------------------------------------------------------------------- #
# Session helpers
# --------------------------------------------------------------------------- #
def empty_state(mentor_key: str, user: User, db: Session) -> dict:
    state: dict = {
        "turn": 0,
        "index": 0,
        "scores": [],
        "history": [],
        "started_at": datetime.now(UTC).isoformat(),
    }
    if mentor_key == "veda":
        state["plan"] = build_study_plan(db, user)
    return state


def get_session(db: Session, user: User, mentor_key: str) -> MentorSession | None:
    return db.scalar(
        select(MentorSession).where(
            MentorSession.user_id == user.id, MentorSession.mentor_key == mentor_key
        )
    )


def ensure_session(db: Session, user: User, mentor_key: str, reset: bool = False) -> MentorSession:
    session = get_session(db, user, mentor_key)
    if session is None:
        session = MentorSession(
            user_id=user.id,
            mentor_key=mentor_key,
            status="active",
            state=empty_state(mentor_key, user, db),
        )
        db.add(session)
        db.flush()
    elif reset or (session.status == "active" and mentor_key == "veda"):
        # Veda's plan follows the latest gap data, so refresh it each visit.
        state = session.state or {}
        if reset:
            state = empty_state(mentor_key, user, db)
        else:
            state = {**state, "plan": build_study_plan(db, user)}
        session.state = state
        session.status = "active"
        db.flush()
    return session


def current_task(mentor_key: str, state: dict) -> dict | None:
    index = int(state.get("index", 0))
    if mentor_key == "zaara":
        if index >= len(ZAARA_DRILLS):
            return None
        drill = ZAARA_DRILLS[index]
        return {
            "id": drill["id"],
            "kind": "drill",
            "title": drill["title"],
            "prompt": drill["prompt"],
            "focus": drill["focus"],
            "tips": drill["tips"],
            "model": drill["model"],
            "index": index + 1,
            "total": len(ZAARA_DRILLS),
        }
    if mentor_key == "ayan":
        bank = ayan_bank()
        if index >= len(bank):
            return None
        question = bank[index]
        return {
            "id": question["id"],
            "kind": "question",
            "title": question["category"],
            "prompt": question["prompt"],
            "rubric": question["rubric"],
            "model": question["model"],
            "index": index + 1,
            "total": len(bank),
        }
    plan = state.get("plan", [])
    pending = [task for task in plan if not task.get("done")]
    if not pending:
        return None
    task = pending[0]
    return {**task, "kind": "plan", "index": plan.index(task) + 1, "total": len(plan)}


def ayan_bank() -> list[dict]:
    """Five-question loop: opening, project, one technical, one case, one behavioural."""
    by_id = {question["id"]: question for question in AYAN_QUESTIONS}
    order = ["tell-me", "project-deep", "sql-window", "metric-drop", "conflict"]
    return [by_id[key] for key in order]


def summarize(mentor_key: str, state: dict) -> dict:
    scores = state.get("scores", [])
    average = round(sum(scores) / len(scores)) if scores else 0
    if mentor_key == "veda":
        plan = state.get("plan", [])
        done = sum(1 for task in plan if task.get("done"))
        return {
            "average": round(done / max(len(plan), 1) * 100),
            "turns": done,
            "total": len(plan),
            "label": f"{done}/{len(plan)} plan tasks complete",
            "weakest": None,
        }
    weakest = None
    history = state.get("history", [])
    if history:
        lowest = min(history, key=lambda item: item.get("score", 0))
        weakest = lowest.get("task")
    return {
        "average": average,
        "turns": len(scores),
        "total": len(ZAARA_DRILLS) if mentor_key == "zaara" else len(ayan_bank()),
        "label": f"{band(average)} · average {average}/100",
        "weakest": weakest,
    }


def session_payload(mentor_key: str, session: MentorSession) -> dict:
    state = session.state or {}
    task = current_task(mentor_key, state)
    summary = summarize(mentor_key, state)
    return {
        "mentor_key": mentor_key,
        "status": session.status,
        "turn": int(state.get("turn", 0)),
        "progress": {
            "done": summary["turns"],
            "total": summary["total"],
            "percent": round(summary["turns"] / max(summary["total"], 1) * 100),
            "average": summary["average"],
            "label": summary["label"],
            "weakest": summary["weakest"],
        },
        "history": state.get("history", []),
        "plan": state.get("plan", []) if mentor_key == "veda" else [],
        "task": task,
        "complete": task is None,
    }


# --------------------------------------------------------------------------- #
# Reply handling
# --------------------------------------------------------------------------- #
def _zaara_plan_note(task: dict, feedback: dict) -> str:
    fixes = feedback["fixes"]
    if feedback["score"] >= 85:
        return "Strong answer. Keep that shape and say it out loud twice more."
    if fixes:
        return "Good attempt. Fix this first: " + fixes[0]
    return "Solid. Tighten the pacing and add one more number."


def _ayan_plan_note(task: dict, feedback: dict) -> str:
    if feedback["score"] >= 85:
        return "That would land well in a real interview. Next question."
    if feedback.get("missed"):
        return "Decent base. The interviewer wanted: " + ", ".join(feedback["missed"][:2]) + "."
    return "Decent base — sharpen the evidence and structure."


def apply_reply(
    db: Session, user: User, mentor_key: str, session: MentorSession, message: str
) -> dict:
    state = dict(session.state or {})
    message = message.strip()
    task = current_task(mentor_key, state)

    if mentor_key == "veda":
        return _veda_reply(db, user, session, state, message)

    if task is None:
        return {
            "reply": "You've finished this session. Start a new one whenever you want another rep.",
            "feedback": None,
            "task": None,
            "complete": True,
            "session": session_payload(mentor_key, session),
        }

    if mentor_key == "zaara":
        feedback = score_communication(message)
        feedback["model_answer"] = ZAARA_DRILLS[int(state.get("index", 0))]["model"]
        note = _zaara_plan_note(task, feedback)
        total = len(ZAARA_DRILLS)
    else:
        question = ayan_bank()[int(state.get("index", 0))]
        feedback = score_interview(message, question["rubric"])
        feedback["model_answer"] = question["model"]
        note = _ayan_plan_note(task, feedback)
        total = len(ayan_bank())

    index = int(state.get("index", 0)) + 1
    scores = [*state.get("scores", []), feedback["score"]]
    history = [
        *state.get("history", []),
        {
            "turn": index,
            "task": task["title"],
            "prompt": task["prompt"],
            "score": feedback["score"],
            "band": feedback["band"],
            "at": datetime.now(UTC).isoformat(),
        },
    ]
    state.update({"index": index, "turn": index, "scores": scores, "history": history})
    session.state = state
    session.status = "complete" if index >= total else "active"
    db.flush()

    next_task = current_task(mentor_key, state)
    complete = next_task is None
    if complete:
        average = round(sum(scores) / len(scores))
        weakest = min(history, key=lambda item: item["score"])["task"]
        note = (
            f"Session complete — average {average}/100 ({band(average)}). "
            f"Your weakest rep was '{weakest}'. Run it again and beat {average}."
        )

    return {
        "reply": note,
        "feedback": feedback,
        "task": next_task,
        "complete": complete,
        "session": session_payload(mentor_key, session),
    }


def _veda_reply(
    db: Session, user: User, session: MentorSession, state: dict, message: str
) -> dict:
    plan = state.get("plan") or build_study_plan(db, user)
    state["plan"] = plan
    lower = message.lower()
    completed_note = None

    if lower.startswith("done") or " mark " in f" {lower} " or lower == "complete":
        pending = next((task for task in plan if not task.get("done")), None)
        if pending:
            pending["done"] = True
            state["turn"] = int(state.get("turn", 0)) + 1
            completed_note = f"Logged '{pending['title']}'."

    pending = [task for task in plan if not task.get("done")]
    session.state = state

    if not pending:
        session.status = "complete"
        db.flush()
        done = len(plan)
        scores = user_scores(db, user)
        focus = ", ".join(f"{skill} {value:.0f}" for skill, value in list(scores.items())[:3]) or "no scores yet"
        reply = (
            f"Plan complete — {done}/{done} tasks. "
            f"Retake one assessment now so we can measure the movement (current: {focus})."
        )
        return {
            "reply": reply,
            "feedback": None,
            "task": None,
            "complete": True,
            "session": session_payload("veda", session),
        }

    next_task = pending[0]
    scores = user_scores(db, user)
    gap_line = ""
    required = (user.target_role.required_skills or {}) if user.target_role else {}
    if required and next_task["skill"] in required:
        target = required[next_task["skill"]].get("level", 70)
        current = scores.get(next_task["skill"], 0)
        gap_line = f" You're at {current:.0f}/{target:.0f} in {next_task['skill'].replace('_', ' ')}, so this closes a {max(0, target - current):.0f}-point gap."

    if "why" in lower or "explain" in lower:
        reply = (
            f"This task exists because {next_task['skill'].replace('_', ' ')} is one of your "
            f"lowest-weight gaps for {user.target_role.title if user.target_role else 'your target role'}."
            f"{gap_line}"
        )
    elif "plan" in lower or "week" in lower:
        reply = "Here's the rest of your week: " + " · ".join(
            f"Day {task['day']} {task['phase']}" for task in pending
        )
    elif "next" in lower or "what should" in lower or "start" in lower:
        reply = f"Next up — Day {next_task['day']}, {next_task['phase']}: {next_task['title']} ({next_task['minutes']} min).{gap_line}"
    else:
        reply = (
            "I can turn this into a concrete step. Ask 'what's next?', 'why this task?', "
            "or say 'done' when you finish one."
        )

    if completed_note:
        reply = f"{completed_note} {reply}"
    db.flush()
    return {
        "reply": reply,
        "feedback": None,
        "task": {**next_task, "kind": "plan", "index": plan.index(next_task) + 1, "total": len(plan)},
        "complete": False,
        "session": session_payload("veda", session),
    }


def starter_message(mentor_key: str, session: MentorSession, user: User) -> str:
    first = user.full_name.split()[0]
    payload = session_payload(mentor_key, session)
    task = payload["task"]
    if mentor_key == "zaara":
        return (
            f"Hi {first}, I'm Zaara. We'll run six speaking reps and score each one. "
            f"First up — {task['title'] if task else 'a 60-second intro'}: "
            f"{task['prompt'] if task else ''}".strip()
        )
    if mentor_key == "ayan":
        return (
            f"Hi {first}, I'm Ayan. This is a five-question mock interview; I'll score each answer "
            f"on rubric coverage, structure, evidence and depth. Question 1: {task['prompt'] if task else ''}"
        )
    return (
        f"Hi {first}, I'm Veda. I built a seven-day plan from your verified scores and gaps. "
        f"Day 1 is '{task['title'] if task else 'Diagnose'}' ({task['minutes'] if task else 20} min). "
        "Say 'what's next?' for the next task or 'done' when you finish one."
    )
