from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.ai.sandbox import run_python
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.assessment import Question
from app.models.user import User
from app.schemas import CodingRunRequest, CodingRunResult

router = APIRouter(prefix="/coding", tags=["coding"])


@router.post("/run", response_model=CodingRunResult)
def run_code(payload: CodingRunRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Run code against the question's tests, or just execute it for ad-hoc practice."""
    if payload.language != "python":
        raise HTTPException(status_code=400, detail="Only Python is supported by this runner")

    if payload.question_id is None:
        result = run_python(payload.code)
        return CodingRunResult(
            passed=0,
            total=0,
            results=[],
            stdout=result["stdout"],
            stderr=result["stderr"],
        )

    question = db.get(Question, payload.question_id)
    if question is None or question.kind != "coding":
        raise HTTPException(status_code=404, detail="Coding question not found")

    from app.ai.evaluation import _code_harness  # shared harness keeps scoring consistent

    stdout, results = _code_harness(question, payload.code)
    passed = sum(1 for r in results if r.get("ok"))
    return CodingRunResult(
        passed=passed,
        total=len(results),
        results=results,
        stdout=stdout[-2000:],
        stderr="",
    )
