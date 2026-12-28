"""Three coached AI mentors with structured sessions and scored feedback."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.ai.llm_service import llm_service
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.mentor import MentorSession
from app.models.misc import AgentMessage
from app.models.user import User
from app.modules.mentors.engine import (
    MENTORS,
    apply_reply,
    ensure_session,
    get_session,
    session_payload,
    starter_message,
)
from app.schemas import MentorReplyRequest

router = APIRouter(prefix="/mentors", tags=["mentors"])


def require_mentor(key: str) -> str:
    if key not in MENTORS:
        raise HTTPException(status_code=404, detail="Unknown mentor")
    return key


def _log(db: Session, user: User, mentor_key: str, sender: str, content: str) -> None:
    db.add(AgentMessage(user_id=user.id, agent_key=mentor_key, sender=sender, content=content))


def _mentor_card(mentor: dict, payload: dict | None) -> dict:
    progress = payload["progress"] if payload else None
    return {
        **{key: mentor[key] for key in ("key", "name", "role", "tagline", "accent", "focus", "outcomes", "session_length")},
        "progress": progress,
        "status": payload["status"] if payload else "not_started",
        "complete": payload["complete"] if payload else False,
    }


@router.get("", response_model=list[dict])
def list_mentors(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    session_map = {
        session.mentor_key: session_payload(session.mentor_key, session)
        for session in db.scalars(
            select(MentorSession).where(MentorSession.user_id == user.id)
        )
    }
    return [_mentor_card(mentor, session_map.get(key)) for key, mentor in MENTORS.items()]


@router.get("/{mentor_key}", response_model=dict)
def mentor_detail(
    mentor_key: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    key = require_mentor(mentor_key)
    session = get_session(db, user, key)
    payload = session_payload(key, session) if session else None
    return {
        **_mentor_card(MENTORS[key], payload),
        "session": payload,
    }


@router.post("/{mentor_key}/start", response_model=dict)
def start(
    mentor_key: str,
    reset: bool = False,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Creates (or resumes) the session and returns the first task."""
    key = require_mentor(mentor_key)
    session = ensure_session(db, user, key, reset=reset)
    payload = session_payload(key, session)

    greeting = starter_message(key, session, user)
    if reset or payload["turn"] == 0:
        _log(db, user, key, "agent", greeting)
    db.commit()
    return {"mentor": MENTORS[key], "greeting": greeting, "session": payload}


@router.post("/{mentor_key}/reply", response_model=dict)
async def reply(
    mentor_key: str,
    payload: MentorReplyRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    key = require_mentor(mentor_key)
    session = ensure_session(db, user, key)
    _log(db, user, key, "user", payload.message)

    result = apply_reply(db, user, key, session, payload.message)

    note = result["reply"]
    feedback = result.get("feedback")
    if feedback and llm_service.enabled:
        polished = await llm_service.chat(
            system=(
                f"You are {MENTORS[key]['name']}, a {MENTORS[key]['role']}. "
                "Rewrite the coach note in at most 45 words. Keep every number exactly. "
                "Be specific and warm, never generic."
            ),
            user=(
                f"Answer:\n{payload.message}\n\nScores: {feedback['score']}/100 "
                f"({feedback['band']}). Fixes: {'; '.join(feedback['fixes'])}.\n"
                f"Draft note: {note}"
            ),
        )
        if polished:
            result["reply"] = polished.strip()

    _log(db, user, key, "agent", result["reply"])
    db.commit()
    return {"mentor": MENTORS[key], **result}


@router.post("/{mentor_key}/reset", response_model=dict)
def reset(
    mentor_key: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    key = require_mentor(mentor_key)
    session = ensure_session(db, user, key, reset=True)
    greeting = starter_message(key, session, user)
    _log(db, user, key, "agent", greeting)
    db.commit()
    return {"mentor": MENTORS[key], "greeting": greeting, "session": session_payload(key, session)}
