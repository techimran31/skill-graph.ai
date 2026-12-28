"""Assessment grading: MCQ, coding (sandboxed test cases) and communication (rubric)."""

import json
import re

from app.ai.sandbox import run_python
from app.models.assessment import Assessment, Question


def _grade_mcq(question: Question, answer: str | None) -> tuple[float, dict]:
    correct = question.answer is not None and (answer or "").strip() == str(question.answer).strip()
    return (100.0 if correct else 0.0), {
        "correct": correct,
        "expected": question.answer,
        "explanation": question.explanation,
    }


def _code_harness(question: Question, source: str) -> tuple[str, list[dict]]:
    """Wrap the user's function with test cases and emit a JSON result line."""
    fn = question.function_name or "solution"
    cases = question.test_cases or []
    harness = f"""
import json as __json
__results = []
__cases = {json.dumps(cases)}
__src = {json.dumps(source)}

def __run_case(args):
    ns = {{}}
    exec(__src, ns)
    fn = ns.get({fn!r})
    if not callable(fn):
        raise AttributeError("Function {fn} is not defined")
    return fn(*args)

for __c in __cases:
    try:
        __out = __run_case(__c.get("input", []))
        __results.append({{"ok": __out == __c.get("expected"), "got": __out, "expected": __c.get("expected")}})
    except Exception as __exc:
        __results.append({{"ok": False, "error": f"{{type(__exc).__name__}}: {{__exc}}"}})

print("__ZIRO_RESULT__" + __json.dumps(__results))
"""
    run = run_python(harness)
    stdout = run["stdout"]
    marker = "__ZIRO_RESULT__"
    if marker not in stdout:
        return run["stdout"], [{"ok": False, "error": run["stderr"] or "No output produced"} for _ in cases]
    payload = json.loads(stdout.split(marker, 1)[1].strip().splitlines()[0])
    return run["stdout"], payload


def _grade_coding(question: Question, answer: str | None) -> tuple[float, dict]:
    if not (answer or "").strip():
        return 0.0, {"results": [], "message": "No code submitted"}
    stdout, results = _code_harness(question, answer or "")
    total = max(len(results), 1)
    passed = sum(1 for r in results if r.get("ok"))
    score = round(passed / total * 100, 1)
    return score, {"results": results, "passed": passed, "total": total, "stdout": stdout[-2000:]}


def _grade_text(question: Question, answer: str | None) -> tuple[float, dict]:
    text = (answer or "").strip()
    if not text:
        return 0.0, {"message": "No answer submitted"}
    words = re.findall(r"[a-zA-Z']+", text)
    keywords = [k.lower() for k in (question.keywords or [])]
    hits = [k for k in keywords if k in text.lower()]
    coverage = len(hits) / len(keywords) if keywords else 0.5
    # Reward structure: length band, sentence variety and vocabulary richness.
    length_score = min(len(words) / 120, 1.0)
    sentences = max(len(re.split(r"[.!?]+", text)) - 1, 1)
    avg_len = len(words) / sentences
    structure = 1.0 if 8 <= avg_len <= 28 else 0.6
    unique_ratio = len(set(w.lower() for w in words)) / max(len(words), 1)
    score = (coverage * 0.45 + length_score * 0.25 + structure * 0.15 + min(unique_ratio * 2, 1) * 0.15) * 100
    return round(score, 1), {
        "keyword_coverage": round(coverage * 100, 1),
        "word_count": len(words),
        "matched_keywords": hits,
        "missing_keywords": [k for k in keywords if k not in hits],
    }


def grade_attempt(assessment: Assessment, answers: dict[str, str]) -> tuple[float, dict, dict]:
    """Return (overall_score, per_skill_scores, feedback)."""
    question_map: dict[int, Question] = {q.id: q for q in assessment.questions}
    per_skill: dict[str, list[float]] = {}
    feedback: dict[str, dict] = {}
    scores: list[float] = []

    for qid_str, answer in answers.items():
        try:
            qid = int(qid_str)
        except ValueError:
            continue
        question = question_map.get(qid)
        if question is None:
            continue
        if question.kind == "mcq":
            score, detail = _grade_mcq(question, answer)
        elif question.kind == "coding":
            score, detail = _grade_coding(question, answer)
        else:
            score, detail = _grade_text(question, answer)
        scores.append(score)
        per_skill.setdefault(question.skill, []).append(score)
        feedback[str(qid)] = {
            "question": question.prompt,
            "score": score,
            **detail,
        }

    overall = round(sum(scores) / len(scores), 1) if scores else 0.0
    skill_scores = {skill: round(sum(v) / len(v), 1) for skill, v in per_skill.items()}
    return overall, skill_scores, {
        "per_question": feedback,
        "answered": len(scores),
        "total_questions": len(question_map),
        "summary": _summary(overall),
    }


def _summary(score: float) -> str:
    if score >= 85:
        return "Excellent — role-ready on this assessment."
    if score >= 70:
        return "Strong — a few targeted improvements will make this interview-ready."
    if score >= 50:
        return "Developing — focus on the flagged skill gaps."
    return "Needs work — start with the recommended foundational courses."
