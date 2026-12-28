"""Resume parsing and job-match explanation."""

import re

from app.ai.rag_service import tokenize

# Canonical skill keys used across the platform.
SKILL_KEYWORDS: dict[str, list[str]] = {
    "python": ["python"],
    "sql": ["sql", "postgres", "mysql", "sqlite", "database queries"],
    "statistics": ["statistics", "statistical", "hypothesis", "probability", "regression"],
    "data_visualization": ["tableau", "power bi", "powerbi", "matplotlib", "seaborn", "visualization", "chart"],
    "excel": ["excel", "spreadsheet", "pivot"],
    "pandas": ["pandas", "numpy", "dataframe"],
    "machine_learning": ["machine learning", "ml", "scikit", "sklearn", "model training", "xgboost"],
    "deep_learning": ["deep learning", "neural network", "pytorch", "tensorflow", "keras", "transformer"],
    "nlp": ["nlp", "natural language", "llm", "embedding", "spacy"],
    "javascript": ["javascript", "typescript", "react", "next.js", "node"],
    "backend": ["fastapi", "django", "flask", "rest api", "microservice", "express"],
    "cloud": ["aws", "azure", "gcp", "docker", "kubernetes", "cloud"],
    "communication": ["communication", "presentation", "stakeholder", "public speaking"],
    "problem_solving": ["problem solving", "algorithm", "data structures", "leetcode"],
    "git": ["git", "github", "version control"],
}


def extract_skills(text: str) -> list[str]:
    haystack = (text or "").lower()
    found: list[str] = []
    for skill, keywords in SKILL_KEYWORDS.items():
        if any(k in haystack for k in keywords):
            found.append(skill)
    return found


def resume_summary(text: str) -> dict:
    skills = extract_skills(text)
    word_count = len(tokenize(text))
    has_metrics = bool(re.search(r"\d+%|\d+x|\$\d|\d+ (users|customers|records|models)", text or "", re.I))
    sections = [s for s in ("experience", "education", "projects", "skills", "certification") if s in (text or "").lower()]
    score = min(len(skills) * 8, 60) + (15 if has_metrics else 0) + min(len(sections) * 5, 25)
    tips = []
    if not has_metrics:
        tips.append("Quantify impact with numbers (e.g. 'cut report time by 40%').")
    if len(skills) < 5:
        tips.append("List concrete tools and languages in a dedicated skills section.")
    if "projects" not in sections:
        tips.append("Add 2-3 projects with the problem, approach and measurable outcome.")
    if word_count < 120:
        tips.append("Your resume looks thin — expand on responsibilities and results.")
    return {
        "skills": skills,
        "word_count": word_count,
        "resume_score": min(score, 100),
        "sections_found": sections,
        "tips": tips,
    }


def explain_match(job_title: str, matched: list[str], missing: list[str], score: float) -> str:
    if score >= 75:
        verdict = f"You are a strong match for {job_title}."
    elif score >= 50:
        verdict = f"You are a partial match for {job_title}."
    else:
        verdict = f"{job_title} is currently a stretch role."
    parts = [verdict]
    if matched:
        parts.append("Matched: " + ", ".join(s.replace("_", " ") for s in matched[:6]) + ".")
    if missing:
        parts.append("To improve: " + ", ".join(s.replace("_", " ") for s in missing[:5]) + ".")
    return " ".join(parts)
