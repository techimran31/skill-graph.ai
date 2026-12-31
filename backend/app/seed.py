"""Seed roles, assessments, courses and jobs. Idempotent: safe to run on every boot."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.assessment import Assessment, Question
from app.models.career import CareerRole
from app.models.job import Job
from app.models.learning import Course

ROLES = [
    {
        "slug": "ai-developer",
        "title": "AI Developer",
        "description": "Build intelligent applications with Python, LLMs, prompt engineering, RAG pipelines, and AI APIs.",
        "avg_salary": "₹10-22 LPA",
        "required_skills": {
            "python": {"level": 85, "weight": 2.0},
            "nlp": {"level": 80, "weight": 2.0},
            "backend": {"level": 75, "weight": 1.5},
            "cloud": {"level": 65, "weight": 1.0},
            "problem_solving": {"level": 75, "weight": 1.2},
            "communication": {"level": 65, "weight": 0.8},
        },
    },
    {
        "slug": "ai-engineer",
        "title": "AI Engineer",
        "description": "Design and deploy machine learning, deep learning, RAG, multi-agent systems, and MLOps pipelines.",
        "avg_salary": "₹14-28 LPA",
        "required_skills": {
            "python": {"level": 90, "weight": 2.0},
            "machine_learning": {"level": 85, "weight": 2.0},
            "deep_learning": {"level": 80, "weight": 1.8},
            "nlp": {"level": 80, "weight": 1.5},
            "cloud": {"level": 75, "weight": 1.2},
            "backend": {"level": 70, "weight": 1.0},
        },
    },
    {
        "slug": "data-analytics",
        "title": "Data Analytics",
        "description": "Transform business data into actionable insights using Python, SQL, Excel, Power BI, and Pandas.",
        "avg_salary": "₹6-12 LPA",
        "required_skills": {
            "sql": {"level": 85, "weight": 2.0},
            "excel": {"level": 80, "weight": 1.5},
            "data_visualization": {"level": 80, "weight": 1.8},
            "pandas": {"level": 75, "weight": 1.5},
            "statistics": {"level": 70, "weight": 1.5},
            "python": {"level": 65, "weight": 1.0},
        },
    },
    {
        "slug": "data-science",
        "title": "Data Science",
        "description": "Master statistics, EDA, feature engineering, supervised & unsupervised ML, and deep learning.",
        "avg_salary": "₹10-22 LPA",
        "required_skills": {
            "python": {"level": 85, "weight": 2.0},
            "statistics": {"level": 85, "weight": 2.0},
            "machine_learning": {"level": 80, "weight": 2.0},
            "pandas": {"level": 80, "weight": 1.5},
            "deep_learning": {"level": 70, "weight": 1.2},
            "sql": {"level": 70, "weight": 1.0},
        },
    },
    {
        "slug": "python-full-stack-developer",
        "title": "Python Full Stack Developer",
        "description": "Build scalable web apps using Python, Django/FastAPI, React.js, REST APIs, and SQL/NoSQL.",
        "avg_salary": "₹8-18 LPA",
        "required_skills": {
            "python": {"level": 85, "weight": 2.0},
            "javascript": {"level": 80, "weight": 1.8},
            "backend": {"level": 85, "weight": 2.0},
            "sql": {"level": 75, "weight": 1.2},
            "git": {"level": 75, "weight": 1.0},
            "cloud": {"level": 65, "weight": 1.0},
        },
    },
    {
        "slug": "java-full-stack-developer",
        "title": "Java Full Stack Developer",
        "description": "Architect enterprise applications with Core & Advanced Java, Spring Boot, Hibernate, React.js, and MySQL.",
        "avg_salary": "₹8-18 LPA",
        "required_skills": {
            "backend": {"level": 85, "weight": 2.0},
            "javascript": {"level": 80, "weight": 1.5},
            "sql": {"level": 80, "weight": 1.5},
            "problem_solving": {"level": 80, "weight": 1.5},
            "git": {"level": 75, "weight": 1.0},
            "communication": {"level": 65, "weight": 0.8},
        },
    },
    {
        "slug": "data-analyst",
        "title": "Data Analyst",
        "description": "Turn raw data into decisions with SQL, spreadsheets and dashboards.",
        "avg_salary": "₹6-12 LPA",
        "required_skills": {
            "sql": {"level": 80, "weight": 2.0},
            "excel": {"level": 70, "weight": 1.0},
            "statistics": {"level": 65, "weight": 1.5},
            "data_visualization": {"level": 75, "weight": 1.5},
            "python": {"level": 55, "weight": 1.0},
            "communication": {"level": 70, "weight": 1.0},
        },
    },
    {
        "slug": "data-scientist",
        "title": "Data Scientist",
        "description": "Model data with statistics and machine learning to drive product decisions.",
        "avg_salary": "₹10-20 LPA",
        "required_skills": {
            "python": {"level": 85, "weight": 2.0},
            "statistics": {"level": 85, "weight": 2.0},
            "machine_learning": {"level": 75, "weight": 2.0},
            "pandas": {"level": 80, "weight": 1.0},
            "sql": {"level": 70, "weight": 1.0},
            "communication": {"level": 65, "weight": 0.8},
        },
    },
    {
        "slug": "ai-ml-engineer",
        "title": "AI/ML Engineer",
        "description": "Ship ML and LLM systems into production with strong engineering fundamentals.",
        "avg_salary": "₹12-25 LPA",
        "required_skills": {
            "python": {"level": 90, "weight": 2.0},
            "machine_learning": {"level": 80, "weight": 2.0},
            "deep_learning": {"level": 70, "weight": 1.5},
            "nlp": {"level": 60, "weight": 1.0},
            "cloud": {"level": 65, "weight": 1.0},
            "backend": {"level": 70, "weight": 1.0},
        },
    },
    {
        "slug": "full-stack-developer",
        "title": "Full Stack Developer",
        "description": "Build end-to-end web products from database to UI.",
        "avg_salary": "₹8-18 LPA",
        "required_skills": {
            "javascript": {"level": 85, "weight": 2.0},
            "backend": {"level": 75, "weight": 1.5},
            "sql": {"level": 65, "weight": 1.0},
            "git": {"level": 70, "weight": 0.8},
            "problem_solving": {"level": 75, "weight": 1.5},
            "communication": {"level": 60, "weight": 0.6},
        },
    },
]

COURSES = [
    ("SQL for Analysts", "sql", "beginner", "course", 12, "Joins, aggregation, CTEs and window functions on real datasets."),
    ("Advanced SQL Patterns", "sql", "advanced", "practice", 8, "Window functions, query tuning and 60 interview-style problems."),
    ("Excel to Insights", "excel", "beginner", "course", 6, "Pivot tables, lookups and modelling for business reporting."),
    ("Statistics Foundations", "statistics", "beginner", "course", 10, "Descriptive stats, distributions and hypothesis testing."),
    ("A/B Testing in Practice", "statistics", "intermediate", "course", 6, "Design, size and interpret experiments with confidence intervals."),
    ("Dashboards with Tableau", "data_visualization", "beginner", "course", 8, "Build executive dashboards from messy source data."),
    ("Power BI Storytelling", "data_visualization", "intermediate", "course", 7, "DAX basics and narrative dashboard design."),
    ("Python for Data Work", "python", "beginner", "course", 14, "Syntax, files, APIs and automation for analysts."),
    ("Pandas Deep Dive", "pandas", "intermediate", "course", 10, "Cleaning, reshaping and time series with pandas."),
    ("ML Foundations", "machine_learning", "beginner", "course", 16, "Supervised learning, validation strategy and metrics."),
    ("Feature Engineering Lab", "machine_learning", "intermediate", "practice", 8, "20 hands-on feature engineering challenges."),
    ("Deep Learning with PyTorch", "deep_learning", "intermediate", "course", 18, "CNNs, transformers and training loops that converge."),
    ("Applied NLP & LLMs", "nlp", "intermediate", "course", 12, "Embeddings, RAG pipelines and prompt evaluation."),
    ("Modern JavaScript", "javascript", "beginner", "course", 12, "ES2023, async patterns and the DOM."),
    ("React + Next.js", "javascript", "intermediate", "course", 16, "App router, server components and data fetching."),
    ("FastAPI in Production", "backend", "intermediate", "course", 10, "Typed APIs, auth, background jobs and deployment."),
    ("Docker & Cloud Basics", "cloud", "beginner", "course", 8, "Containers, CI/CD and deploying to a managed cloud."),
    ("Git & Collaboration", "git", "beginner", "course", 4, "Branching models, rebases and code review etiquette."),
    ("DSA Sprint", "problem_solving", "intermediate", "practice", 20, "120 curated problems with patterns and timed mocks."),
    ("SQL Interview Drills", "sql", "intermediate", "practice", 6, "40 timed SQL interview questions with solutions."),
    ("Communication for Engineers", "communication", "beginner", "course", 5, "STAR answers, standups and stakeholder updates."),
    ("Portfolio Project: Analytics", "data_visualization", "intermediate", "project", 10, "Ship an end-to-end analytics project with a public write-up."),
    ("Portfolio Project: ML Service", "machine_learning", "advanced", "project", 12, "Train, serve and monitor a model behind an API."),
]

ASSESSMENTS = [
    {
        "title": "Technical Fundamentals",
        "type": "technical",
        "description": "SQL, statistics and Python fundamentals used in analytics and ML roles.",
        "duration_minutes": 30,
        "role_slug": None,
        "questions": [
            ("mcq", "Which SQL clause filters rows after aggregation?", "sql", ["WHERE", "HAVING", "GROUP BY", "ORDER BY"], "1", "HAVING filters aggregated groups; WHERE filters rows before grouping."),
            ("mcq", "A p-value of 0.03 means…", "statistics", ["the result is practically significant", "there is a 3% chance the null hypothesis is true", "assuming the null hypothesis, there is a 3% chance of a result at least this extreme", "the model has 97% accuracy"], "2", "p-value is the probability of data at least as extreme, given H0."),
            ("mcq", "What does `df.groupby('city').mean()` return in pandas?", "pandas", ["a list of means", "a DataFrame with mean values per city", "the mean of the city column", "an error"], "1", "GroupBy.mean aggregates numeric columns per group."),
            ("mcq", "Which is NOT a supervised learning task?", "machine_learning", ["predicting house price", "spam classification", "customer segmentation", "predicting churn"], "2", "Segmentation is typically unsupervised clustering."),
            ("mcq", "In Python, what is the result of `len({1, 1, 2, 3})`?", "python", ["4", "3", "2", "error"], "1", "Sets deduplicate, leaving 3 items."),
            ("mcq", "The best chart to show a distribution of salaries is…", "data_visualization", ["pie chart", "histogram", "stacked area", "radar chart"], "1", "Histograms reveal shape and spread of a continuous variable."),
        ],
    },
    {
        "title": "Aptitude & Logical Reasoning",
        "type": "aptitude",
        "description": "Quantitative and logical reasoning commonly used in screening rounds.",
        "duration_minutes": 20,
        "role_slug": None,
        "questions": [
            ("mcq", "If a dataset grows 20% then falls 20%, the net change is…", "problem_solving", ["0%", "-4%", "+4%", "-2%"], "1", "1.2 * 0.8 = 0.96, a 4% decrease."),
            ("mcq", "Complete the series: 2, 6, 12, 20, 30, ?", "problem_solving", ["36", "40", "42", "44"], "2", "Differences are 4, 6, 8, 10, 12 → 42."),
            ("mcq", "All analysts use SQL. Some SQL users use Tableau. Therefore…", "problem_solving", ["all analysts use Tableau", "some analysts may use Tableau", "no analyst uses Tableau", "none of the above"], "1", "Only a possibility follows from 'some'."),
            ("mcq", "A team of 4 builds a model in 12 days. How long for 6 people at the same rate?", "problem_solving", ["6 days", "8 days", "10 days", "9 days"], "1", "4*12 = 48 person-days; 48/6 = 8."),
        ],
    },
    {
        "title": "Python Coding Challenge",
        "type": "coding",
        "description": "Implement two functions and run them against hidden-style test cases.",
        "duration_minutes": 45,
        "role_slug": None,
        "questions": [
            (
                "coding",
                "Implement `two_sum(nums, target)` that returns the indices of the two numbers adding to target (any order).",
                "python",
                None,
                None,
                "Use a hash map for O(n) lookup.",
                "def two_sum(nums, target):\n    # return [i, j]\n    pass\n",
                "two_sum",
                [
                    {"input": [[2, 7, 11, 15], 9], "expected": [0, 1]},
                    {"input": [[3, 2, 4], 6], "expected": [1, 2]},
                    {"input": [[3, 3], 6], "expected": [0, 1]},
                ],
                None,
            ),
            (
                "coding",
                "Implement `clean_emails(values)` that lowercases, strips whitespace and drops invalid entries (no '@'). Preserve order.",
                "python",
                None,
                None,
                "Filter then normalise; avoid duplicates only if asked.",
                "def clean_emails(values):\n    pass\n",
                "clean_emails",
                [
                    {"input": [["A@x.com", " b@y.com ", "nope"]], "expected": ["a@x.com", "b@y.com"]},
                    {"input": [[]], "expected": []},
                    {"input": [["UPPER@MAIL.COM"]], "expected": ["upper@mail.com"]},
                ],
                None,
            ),
        ],
    },
    {
        "title": "Communication & STAR",
        "type": "communication",
        "description": "Written answers scored on structure, specificity and keyword coverage.",
        "duration_minutes": 20,
        "role_slug": None,
        "questions": [
            (
                "text",
                "Describe a project where you used data to influence a decision. Include the situation, action and measurable result.",
                "communication",
                None,
                None,
                None,
                None,
                None,
                None,
                ["situation", "action", "result", "data", "decision", "measure", "impact", "team"],
            ),
            (
                "text",
                "Explain a technical concept you know well to a non-technical stakeholder.",
                "communication",
                None,
                None,
                None,
                None,
                None,
                None,
                ["example", "simple", "analogy", "stakeholder", "impact", "clear", "visual", "outcome"],
            ),
        ],
    },
]


def _jobs() -> list[dict]:
    return [
        {
            "title": "AI Developer",
            "company": "PromptCraft Labs",
            "location": "Bengaluru (Hybrid)",
            "job_type": "full_time",
            "role_slug": "ai-developer",
            "required_skills": ["python", "nlp", "backend", "cloud"],
            "salary": "₹12-20 LPA",
            "description": "Build LLM-powered applications, RAG workflows, and AI APIs in production.",
        },
        {
            "title": "AI Engineer",
            "company": "NeuralGrid AI",
            "location": "Remote",
            "job_type": "full_time",
            "role_slug": "ai-engineer",
            "required_skills": ["python", "machine_learning", "deep_learning", "nlp", "cloud"],
            "salary": "₹16-28 LPA",
            "description": "Architect multi-agent systems, fine-tune models, and manage MLOps pipelines.",
        },
        {
            "title": "Python Full Stack Developer",
            "company": "CloudScale Systems",
            "location": "Hyderabad",
            "job_type": "full_time",
            "role_slug": "python-full-stack-developer",
            "required_skills": ["python", "javascript", "backend", "sql", "git"],
            "salary": "₹9-16 LPA",
            "description": "Develop React.js frontends and FastAPI/Django microservices.",
        },
        {
            "title": "Java Full Stack Developer",
            "company": "FinCore Tech",
            "location": "Pune",
            "job_type": "full_time",
            "role_slug": "java-full-stack-developer",
            "required_skills": ["backend", "javascript", "sql", "git", "problem_solving"],
            "salary": "₹9-17 LPA",
            "description": "Build Spring Boot REST APIs, Hibernate/JPA data layers, and React UIs.",
        },
        {
            "title": "Junior Data Analyst",
            "company": "Nimbus Retail",
            "location": "Bengaluru (Hybrid)",
            "job_type": "full_time",
            "role_slug": "data-analyst",
            "required_skills": ["sql", "excel", "data_visualization", "communication"],
            "salary": "₹6-9 LPA",
            "description": "Own weekly retail reporting, build dashboards and partner with category managers.",
        },
        {
            "title": "Data Analyst Intern",
            "company": "Fintrail",
            "location": "Remote",
            "job_type": "internship",
            "role_slug": "data-analyst",
            "required_skills": ["sql", "python", "statistics"],
            "salary": "₹25,000/month",
            "description": "6-month internship supporting risk analytics with SQL and Python.",
        },
        {
            "title": "Data Scientist",
            "company": "Lumen Health",
            "location": "Hyderabad",
            "job_type": "full_time",
            "role_slug": "data-scientist",
            "required_skills": ["python", "statistics", "machine_learning", "pandas"],
            "salary": "₹14-22 LPA",
            "description": "Build propensity and readmission models for a care navigation platform.",
        },
        {
            "title": "AI/ML Engineer",
            "company": "Vectorly",
            "location": "Remote",
            "job_type": "full_time",
            "role_slug": "ai-ml-engineer",
            "required_skills": ["python", "machine_learning", "deep_learning", "nlp", "cloud"],
            "salary": "₹18-30 LPA",
            "description": "Ship RAG systems and evaluation harnesses for an enterprise AI assistant.",
        },
        {
            "title": "Full Stack Developer",
            "company": "Craftbyte",
            "location": "Pune",
            "job_type": "full_time",
            "role_slug": "full-stack-developer",
            "required_skills": ["javascript", "backend", "sql", "git"],
            "salary": "₹10-16 LPA",
            "description": "Own features across a Next.js frontend and FastAPI backend.",
        },
        {
            "title": "Full Stack Intern",
            "company": "Craftbyte",
            "location": "Pune",
            "job_type": "internship",
            "role_slug": "full-stack-developer",
            "required_skills": ["javascript", "backend", "git"],
            "salary": "₹20,000/month",
            "description": "Contribute to production features with mentorship and code review.",
        },
    ]


def seed(db: Session) -> None:
    existing_roles = {r.slug for r in db.scalars(select(CareerRole)).all()}
    for role in ROLES:
        if role["slug"] not in existing_roles:
            db.add(CareerRole(**role))

    existing_courses = {c.title for c in db.scalars(select(Course)).all()}
    for title, skill, level, kind, hours, description in COURSES:
        if title not in existing_courses:
            db.add(
                Course(
                    title=title,
                    skill=skill,
                    level=level,
                    kind=kind,
                    duration_hours=hours,
                    description=description,
                    url=f"/my-path?skill={skill}",
                )
            )

    existing_assessments = {a.title for a in db.scalars(select(Assessment)).all()}
    for spec in ASSESSMENTS:
        if spec["title"] not in existing_assessments:
            assessment = Assessment(
                title=spec["title"],
                type=spec["type"],
                description=spec["description"],
                duration_minutes=spec["duration_minutes"],
                role_slug=spec["role_slug"],
            )
            db.add(assessment)
            db.flush()
            for raw in spec["questions"]:
                kind, prompt, skill, options, answer, explanation, *rest = raw
                starter, fn, cases, keywords = (list(rest) + [None] * 4)[:4]
                db.add(
                    Question(
                        assessment_id=assessment.id,
                        kind=kind,
                        prompt=prompt,
                        skill=skill,
                        options=options,
                        answer=answer,
                        explanation=explanation,
                        starter_code=starter,
                        function_name=fn,
                        test_cases=cases,
                        keywords=keywords,
                    )
                )

    existing_jobs = {(j.title, j.company) for j in db.scalars(select(Job)).all()}
    for job in _jobs():
        if (job["title"], job["company"]) not in existing_jobs:
            db.add(Job(**job))

    db.commit()
