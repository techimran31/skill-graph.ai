from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.ai.evaluation import _grade_text
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.assessment import Assessment, Question
from app.models.user import User
from app.schemas import AttemptSubmit
from app.services.skill_service import upsert_skill_scores

router = APIRouter(prefix="/communication", tags=["communication"])


@router.get("/prompts", response_model=list[dict])
def prompts(db: Session = Depends(get_db)):
    rows = db.scalars(
        select(Question)
        .join(Question.assessment)
        .where(Question.kind == "text")
    )
    return [{"id": q.id, "skill": q.skill, "prompt": q.prompt, "keywords": q.keywords or []} for q in rows]


@router.post("/evaluate", response_model=dict)
def evaluate(
    payload: AttemptSubmit, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    """Grade a free-text spoken/written answer with the communication rubric."""
    results = {}
    scores = []
    for qid_str, answer in payload.answers.items():
        question = db.get(Question, int(qid_str))
        if question is None or question.kind != "text":
            continue
        score, detail = _grade_text(question, answer)
        results[qid_str] = {"score": score, **detail}
        scores.append(score)

    if not scores:
        raise HTTPException(status_code=422, detail="No valid text answers submitted")

    average = round(sum(scores) / len(scores), 1)
    upsert_skill_scores(db, user, {"communication": average}, source="communication")
    db.commit()
    return {
        "score": average,
        "feedback": results,
        "tips": [
            "Use the STAR method: Situation, Task, Action, Result.",
            "Lead with the outcome, then explain how you got there.",
            "Keep answers to 60-90 seconds and include a measurable result.",
        ],
    }
