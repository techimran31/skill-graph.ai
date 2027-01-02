"""Structured, roadmap-linked curricula for the three AI Mentors.

Technical Mentor adapts its Modules -> Topics -> Subtopics directly to the
student's selected My Path career roadmap (all 6 supported paths).
Aptitude Mentor and Soft Skills Mentor maintain structured beginner-to-advanced
curricula that personalize examples and scenarios to the student's career path.
"""

from __future__ import annotations

TECHNICAL_LEVELS = [
    {"level": 1, "name": "Level 1: Fundamentals & Basics"},
    {"level": 2, "name": "Level 2: Beginner Concepts"},
    {"level": 3, "name": "Level 3: Intermediate Concepts"},
    {"level": 4, "name": "Level 4: Advanced Concepts"},
    {"level": 5, "name": "Level 5: Industry-Level Practical Applications"},
    {"level": 6, "name": "Level 6: Technical Interview Preparation"},
]


def _t(
    topic_id: str,
    title: str,
    level: int,
    subtopics: list[str],
    estimated_mins: int = 25,
    language_tag: str = "Python",
) -> dict:
    return {
        "topic_id": topic_id,
        "title": title,
        "level": level,
        "level_label": TECHNICAL_LEVELS[max(0, min(level - 1, 5))]["name"],
        "subtopics": subtopics,
        "estimated_mins": estimated_mins,
        "language_tag": language_tag,
    }


TECHNICAL_ROADMAP_SYLLABI: dict[str, list[dict]] = {
    "ai-developer": [
        {
            "module_key": "aid-1",
            "title": "Python Programming & Async Foundations",
            "level": "Level 1–2 · Fundamentals",
            "topics": [
                _t("aid-1-1", "Python Fundamentals: Variables, Types & Control Flow", 1, ["Primitive types & dynamic typing", "Conditionals & loops", "Functions & scope", "Clean type annotations"], 25),
                _t("aid-1-2", "Data Structures, Comprehensions & Error Handling", 2, ["Lists, tuples, dicts, sets", "List & dict comprehensions", "Try/except/finally & custom exceptions", "File & JSON handling"], 30),
                _t("aid-1-3", "Asyncio, HTTPX & Concurrent API Calls", 3, ["Event loop & coroutines (async/await)", "asyncio.gather for parallel calls", "Timeouts, retries & rate limiting"], 30),
            ],
        },
        {
            "module_key": "aid-2",
            "title": "Prompt Engineering & Structured Outputs",
            "level": "Level 2–3 · Beginner to Intermediate",
            "topics": [
                _t("aid-2-1", "Zero-Shot, Few-Shot & Chain-of-Thought Prompting", 2, ["System vs user roles", "Few-shot exemplar design", "Reasoning & verification prompts"], 25),
                _t("aid-2-2", "Structured JSON Outputs & Pydantic Validation", 3, ["JSON schema enforcement", "Pydantic v2 models", "Handling malformed model outputs"], 30),
            ],
        },
        {
            "module_key": "aid-3",
            "title": "LLM Integration & Streaming APIs",
            "level": "Level 3 · Intermediate",
            "topics": [
                _t("aid-3-1", "FastAPI LLM Service & Token Streaming (SSE)", 3, ["FastAPI async routes", "Server-Sent Events streaming", "Token counting & cost control"], 35),
                _t("aid-3-2", "Function Calling & Tool Use Pipelines", 4, ["Tool schemas & dispatchers", "Multi-step tool loops", "Guardrails & fallback responses"], 35),
            ],
        },
        {
            "module_key": "aid-4",
            "title": "RAG Application Development & Vector DBs",
            "level": "Level 4 · Advanced",
            "topics": [
                _t("aid-4-1", "Document Chunking, Embeddings & Vector Search", 4, ["Semantic vs fixed chunking", "Dense embeddings & cosine similarity", "Hybrid BM25 + vector retrieval"], 35),
                _t("aid-4-2", "Citation Grounding & Hallucination Mitigation", 5, ["Context window packing", "Source citation verification", "RAG evaluation metrics"], 35),
            ],
        },
        {
            "module_key": "aid-5",
            "title": "AI APIs, Evaluation & Cloud Deployment",
            "level": "Level 5–6 · Industry & Interview Prep",
            "topics": [
                _t("aid-5-1", "Production AI Microservices, Caching & Observability", 5, ["Dockerizing AI APIs", "Semantic caching & latency budgets", "Automated prompt regression evals"], 35),
                _t("aid-5-2", "AI Developer Technical Interview Mastery", 6, ["LLM system design questions", "RAG troubleshooting scenarios", "Python coding & async interview drills"], 40),
            ],
        },
    ],
    "ai-engineer": [
        {
            "module_key": "aie-1",
            "title": "Python, OOP & Numerical Computing (NumPy / Pandas)",
            "level": "Level 1–2 · Fundamentals",
            "topics": [
                _t("aie-1-1", "Python Fundamentals & Object-Oriented Programming", 1, ["Variables, functions & modules", "Classes, inheritance & composition", "Dunder methods & dataclasses"], 25),
                _t("aie-1-2", "NumPy Vectorization & Linear Algebra Foundations", 2, ["N-dimensional arrays & broadcasting", "Matrix multiplication & dot products", "Vectorized performance optimization"], 30),
                _t("aie-1-3", "Pandas & Statistics for ML Pipelines", 2, ["DataFrames, joins & aggregations", "Probability distributions & variance", "Feature scaling & train/test splits"], 30),
            ],
        },
        {
            "module_key": "aie-2",
            "title": "Machine Learning & Classical Algorithms",
            "level": "Level 3 · Intermediate",
            "topics": [
                _t("aie-2-1", "Supervised Learning: Regression, Trees & Ensembles", 3, ["Linear & logistic regression", "Bias-variance tradeoff", "Random Forests & XGBoost/LightGBM"], 35),
                _t("aie-2-2", "Model Validation, Cross-Validation & Hyperparameter Tuning", 3, ["K-Fold & stratified CV", "Precision, recall, F1 & ROC-AUC", "Data leakage prevention"], 30),
            ],
        },
        {
            "module_key": "aie-3",
            "title": "Deep Learning & Neural Networks (PyTorch)",
            "level": "Level 3–4 · Intermediate to Advanced",
            "topics": [
                _t("aie-3-1", "Neural Networks, Backpropagation & PyTorch Tensors", 3, ["Autograd & computational graphs", "Loss functions & AdamW optimizer", "PyTorch Dataset & DataLoader"], 35),
                _t("aie-3-2", "NLP, Attention Mechanism & Transformers", 4, ["Tokenization & embeddings", "Self-attention & multi-head attention", "Encoder vs Decoder architectures"], 40),
            ],
        },
        {
            "module_key": "aie-4",
            "title": "LLMs, RAG Architecture & Fine-Tuning",
            "level": "Level 4–5 · Advanced & Industry",
            "topics": [
                _t("aie-4-1", "Large Language Models & LoRA/PEFT Fine-Tuning", 4, ["Pretraining vs SFT vs RLHF/DPO", "LoRA & QLoRA adapters", "Quantization & inference memory"], 40),
                _t("aie-4-2", "Production RAG Architecture & Reranking", 5, ["Bi-encoder vs cross-encoder reranking", "Metadata filtering & hybrid search", "RAGAS faithfulness & recall evals"], 35),
            ],
        },
        {
            "module_key": "aie-5",
            "title": "AI Agents, Multi-Agent Systems & MLOps",
            "level": "Level 5–6 · Industry & Interview Prep",
            "topics": [
                _t("aie-5-1", "AI Agents, Tool Orchestration & Multi-Agent Workflows", 5, ["ReAct & planner-executor patterns", "Short-term & long-term agent memory", "Human-in-the-loop & safety bounds"], 40),
                _t("aie-5-2", "Model Deployment, MLOps & AI Engineer Interview Prep", 6, ["vLLM/ONNX serving & drift monitoring", "ML & LLM system design interviews", "End-to-end architecture case studies"], 40),
            ],
        },
    ],
    "data-analytics": [
        {
            "module_key": "da-1",
            "title": "SQL & Relational Database Management",
            "level": "Level 1–2 · Fundamentals",
            "topics": [
                _t("da-1-1", "SQL Basics: SELECT, WHERE, Filtering & Aggregations", 1, ["Execution order of SQL queries", "GROUP BY vs HAVING", "COUNT, SUM, AVG & CASE WHEN"], 25, "SQL"),
                _t("da-1-2", "SQL Joins, Subqueries, CTEs & Window Functions", 2, ["INNER, LEFT, RIGHT & FULL joins", "Common Table Expressions (WITH)", "ROW_NUMBER, RANK & running totals"], 35, "SQL"),
            ],
        },
        {
            "module_key": "da-2",
            "title": "Excel Modelling & Power BI Dashboards",
            "level": "Level 2–3 · Beginner to Intermediate",
            "topics": [
                _t("da-2-1", "Excel Formulas, Pivot Tables & Lookup Functions", 2, ["XLOOKUP / INDEX-MATCH", "Dynamic Pivot Tables & slicers", "Conditional formatting & data validation"], 25, "Excel"),
                _t("da-2-2", "Power BI Data Modeling, Star Schema & DAX", 3, ["Fact vs dimension tables", "CALCULATE, SUMX & time intelligence", "Executive KPI dashboard design"], 35, "Power BI"),
            ],
        },
        {
            "module_key": "da-3",
            "title": "Python, Pandas & NumPy for Data Cleaning",
            "level": "Level 3 · Intermediate",
            "topics": [
                _t("da-3-1", "Python & Pandas DataFrames, Merging & Reshaping", 3, ["Reading CSV/JSON/SQL into Pandas", "Handling nulls, duplicates & types", "Groupby, merge & pivot_table"], 30, "Python"),
                _t("da-3-2", "Exploratory Data Visualization (Matplotlib & Seaborn)", 3, ["Choosing the right chart type", "Distributions, boxplots & heatmaps", "Removing chart junk for clarity"], 25, "Python"),
            ],
        },
        {
            "module_key": "da-4",
            "title": "Statistical Analysis & Hypothesis Testing",
            "level": "Level 4 · Advanced",
            "topics": [
                _t("da-4-1", "Descriptive Statistics, Correlation & Distributions", 4, ["Mean, median, IQR & standard deviation", "Normal distribution & Z-scores", "Correlation vs causation"], 30, "Statistics"),
                _t("da-4-2", "A/B Testing, P-Values & Confidence Intervals", 4, ["Null vs alternative hypothesis", "t-test, chi-square & p-values", "Sample size & statistical power"], 35, "Statistics"),
            ],
        },
        {
            "module_key": "da-5",
            "title": "BI Storytelling & Analytics Interview Prep",
            "level": "Level 5–6 · Industry & Interview Prep",
            "topics": [
                _t("da-5-1", "Cohort, Funnel & Retention Analysis for Stakeholders", 5, ["Defining North Star metrics", "Cohort retention tables", "Executive storytelling structure"], 30, "Analytics"),
                _t("da-5-2", "Data Analyst SQL & Case Study Interview Prep", 6, ["Live SQL whiteboard queries", "Metric drop root-cause cases", "Business guesstimates & KPI design"], 35, "SQL"),
            ],
        },
    ],
    "data-science": [
        {
            "module_key": "ds-1",
            "title": "Python, Statistics & Probability Foundations",
            "level": "Level 1–2 · Fundamentals",
            "topics": [
                _t("ds-1-1", "Python Foundations for Scientific Computing", 1, ["Functions, iterators & comprehensions", "NumPy arrays & vectorized math", "Clean reproducible notebooks"], 25),
                _t("ds-1-2", "Probability, Bayes Theorem & Statistical Inference", 2, ["Conditional probability & Bayes rule", "Binomial, Poisson & Normal distributions", "Confidence intervals & p-values"], 30),
            ],
        },
        {
            "module_key": "ds-2",
            "title": "Data Preprocessing & Exploratory Data Analysis",
            "level": "Level 2–3 · Beginner to Intermediate",
            "topics": [
                _t("ds-2-1", "Data Cleaning, Imputation & Outlier Handling", 2, ["MCAR/MAR/MNAR missingness", "IQR & Z-score outlier treatment", "Encoding categorical variables"], 30),
                _t("ds-2-2", "Systematic EDA & Multivariate Feature Analysis", 3, ["Univariate & bivariate diagnostics", "Skewness & log transformations", "Target leakage detection"], 30),
            ],
        },
        {
            "module_key": "ds-3",
            "title": "Feature Engineering & Supervised ML",
            "level": "Level 3–4 · Intermediate to Advanced",
            "topics": [
                _t("ds-3-1", "Feature Engineering & Scikit-Learn Pipelines", 3, ["ColumnTransformer & Pipeline", "Interaction & aggregation features", "Preventing train-test leakage"], 35),
                _t("ds-3-2", "Tree Ensembles, Gradient Boosting & SHAP Explainability", 4, ["Decision trees & bagging", "XGBoost / CatBoost tuning", "Global & local SHAP explanations"], 35),
            ],
        },
        {
            "module_key": "ds-4",
            "title": "Unsupervised Learning & Recommender Systems",
            "level": "Level 4 · Advanced",
            "topics": [
                _t("ds-4-1", "Clustering (K-Means, DBSCAN) & Dimensionality Reduction", 4, ["Elbow & silhouette scores", "PCA variance explained", "Customer segmentation workflows"], 35),
                _t("ds-4-2", "Collaborative Filtering & Hybrid Recommenders", 4, ["User/item similarity & matrix factorization", "Cold-start mitigation", "Ranking metrics (NDCG, MAP@K)"], 35),
            ],
        },
        {
            "module_key": "ds-5",
            "title": "Deep Learning, Model Deployment & Interview Prep",
            "level": "Level 5–6 · Industry & Interview Prep",
            "topics": [
                _t("ds-5-1", "Serving ML Models with FastAPI & Drift Monitoring", 5, ["Model serialization & schema validation", "Data & prediction drift alerts", "Shadow deployments & A/B rollouts"], 35),
                _t("ds-5-2", "Data Science Technical & Case Interview Prep", 6, ["ML theory & math derivations", "End-to-end modeling case studies", "Python/Pandas coding rounds"], 40),
            ],
        },
    ],
    "python-full-stack-developer": [
        {
            "module_key": "pfs-1",
            "title": "Python, HTML5, CSS3 & Modern JavaScript",
            "level": "Level 1–2 · Fundamentals",
            "topics": [
                _t("pfs-1-1", "Python Core, OOP & Virtual Environments", 1, ["Variables, functions & OOP", "Pip, venv & package structure", "Writing testable Python modules"], 25, "Python"),
                _t("pfs-1-2", "HTML5 Semantics, CSS3 Flexbox/Grid & Responsive UI", 2, ["Semantic tags & accessibility", "Flexbox & CSS Grid layouts", "Responsive breakpoints"], 25, "HTML/CSS"),
                _t("pfs-1-3", "Modern JavaScript (ES6+), DOM & Async Fetch", 2, ["let/const, arrow functions, destructuring", "Promises, async/await & fetch API", "Event delegation & state updates"], 30, "JavaScript"),
            ],
        },
        {
            "module_key": "pfs-2",
            "title": "React.js Component Architecture & State",
            "level": "Level 3 · Intermediate",
            "topics": [
                _t("pfs-2-1", "React Components, Props, State & Hooks", 3, ["JSX & component composition", "useState, useEffect & custom hooks", "Controlled forms & validation"], 35, "React/TypeScript"),
                _t("pfs-2-2", "Routing, API Integration & Error/Loading States", 3, ["Client-side routing", "Optimistic UI & error boundaries", "Auth context & protected routes"], 30, "React/TypeScript"),
            ],
        },
        {
            "module_key": "pfs-3",
            "title": "Django / FastAPI & REST API Design",
            "level": "Level 3–4 · Intermediate to Advanced",
            "topics": [
                _t("pfs-3-1", "FastAPI & Django REST Principles, Schemas & Dependency Injection", 3, ["HTTP verbs, status codes & RESTful URLs", "Pydantic request/response validation", "Pagination, filtering & OpenAPI docs"], 35, "Python"),
                _t("pfs-3-2", "ORM Modeling, Migrations & Service Layer Architecture", 4, ["SQLAlchemy / Django ORM relationships", "N+1 query prevention", "Clean router-service-repository split"], 35, "Python"),
            ],
        },
        {
            "module_key": "pfs-4",
            "title": "SQL, NoSQL & JWT Authentication/Security",
            "level": "Level 4 · Advanced",
            "topics": [
                _t("pfs-4-1", "Relational Indexing, Transactions & NoSQL Document Modeling", 4, ["B-tree indexes & query plans", "ACID transactions", "When to use PostgreSQL vs MongoDB"], 30, "SQL"),
                _t("pfs-4-2", "JWT Auth, Password Hashing & OWASP API Security", 4, ["bcrypt/argon2 hashing", "Access vs refresh tokens & RBAC", "CORS, CSRF & injection defense"], 35, "Python"),
            ],
        },
        {
            "module_key": "pfs-5",
            "title": "Git, Cloud Deployment & Full-Stack Interview Prep",
            "level": "Level 5–6 · Industry & Interview Prep",
            "topics": [
                _t("pfs-5-1", "Git Workflows, Docker & CI/CD Production Deployment", 5, ["Feature branches, rebasing & PRs", "Multi-stage Dockerfiles", "Automated pytest + build pipelines"], 35, "DevOps"),
                _t("pfs-5-2", "Python Full Stack System Design & Coding Interviews", 6, ["Full-stack architecture walkthroughs", "API debugging & SQL optimization", "Python/JS live coding questions"], 40, "Python"),
            ],
        },
    ],
    "java-full-stack-developer": [
        {
            "module_key": "jfs-1",
            "title": "Core Java, OOP & Collections Framework",
            "level": "Level 1–2 · Fundamentals",
            "topics": [
                _t("jfs-1-1", "Core Java Fundamentals & Object-Oriented Programming", 1, ["JVM, JDK, JRE & primitive types", "Classes, inheritance, polymorphism & interfaces", "Encapsulation & immutability"], 30, "Java"),
                _t("jfs-1-2", "Collections Framework, Generics & Java Streams", 2, ["List, Set, Map & hashCode/equals contract", "Generics & Comparable/Comparator", "Streams, lambdas & Optional"], 35, "Java"),
            ],
        },
        {
            "module_key": "jfs-2",
            "title": "Advanced Java, JDBC & MySQL Management",
            "level": "Level 3 · Intermediate",
            "topics": [
                _t("jfs-2-1", "Exception Handling, Multithreading & Concurrency", 3, ["Checked vs unchecked exceptions", "Threads, ExecutorService & CompletableFuture", "Thread safety & synchronization"], 35, "Java"),
                _t("jfs-2-2", "MySQL Schema Design, Indexing & JDBC Transactions", 3, ["Normalization (1NF–3NF) & foreign keys", "Indexes & EXPLAIN plans", "PreparedStatements & ACID commits"], 30, "SQL"),
            ],
        },
        {
            "module_key": "jfs-3",
            "title": "Spring Boot, Hibernate & JPA REST APIs",
            "level": "Level 3–4 · Intermediate to Advanced",
            "topics": [
                _t("jfs-3-1", "Spring Boot IoC, Dependency Injection & REST Controllers", 3, ["ApplicationContext & @Service/@Repository", "@RestController, @RequestBody & validation", "Global @ControllerAdvice error handling"], 35, "Java"),
                _t("jfs-3-2", "Hibernate / Spring Data JPA & Spring Security (JWT)", 4, ["Entity relationships & lazy vs eager loading", "Derived queries & @Transactional", "JWT filter chain & role-based access"], 40, "Java"),
            ],
        },
        {
            "module_key": "jfs-4",
            "title": "HTML, CSS, JavaScript & React.js Frontend",
            "level": "Level 4 · Advanced",
            "topics": [
                _t("jfs-4-1", "Modern JavaScript & React.js Integration with Spring Boot", 4, ["React hooks & state management", "Consuming Spring Boot REST APIs", "CORS configuration & auth headers"], 35, "React/TypeScript"),
            ],
        },
        {
            "module_key": "jfs-5",
            "title": "Git, Docker & Enterprise Java Interview Prep",
            "level": "Level 5–6 · Industry & Interview Prep",
            "topics": [
                _t("jfs-5-1", "Microservices Patterns, Docker & Enterprise Deployment", 5, ["Service boundaries & API gateways", "Containerizing Spring Boot + React", "Logging, health checks & CI/CD"], 35, "Java"),
                _t("jfs-5-2", "Java Full Stack Technical Interview Mastery", 6, ["Core Java & JVM internals questions", "Spring Boot & JPA scenario questions", "DSA & SQL live coding prep"], 40, "Java"),
            ],
        },
    ],
}


APTITUDE_SYLLABUS: list[dict] = [
    {
        "module_key": "apt-quant",
        "title": "Quantitative Aptitude",
        "level": "Level 1–5 · Basic to Placement",
        "topics": [
            _t("apt-q-1", "Percentages, Ratios & Proportions", 1, ["Fraction-to-percentage table", "Successive percentage changes", "Ratio balancing & partnerships"], 25, "Aptitude"),
            _t("apt-q-2", "Profit, Loss, Discount & Simple/Compound Interest", 2, ["CP, SP, MP & markup formulas", "Successive discounts", "SI vs CI difference shortcuts"], 25, "Aptitude"),
            _t("apt-q-3", "Time & Work, Pipes & Cisterns", 3, ["LCM efficiency method", "Alternating work days", "Negative work (leaks) & man-days"], 30, "Aptitude"),
            _t("apt-q-4", "Time, Speed, Distance, Trains & Boats", 3, ["Relative speed & unit conversion (5/18)", "Average speed harmonic mean", "Upstream & downstream equations"], 30, "Aptitude"),
            _t("apt-q-5", "Permutations, Combinations & Probability", 4, ["Counting principle & nPr / nCr", "Circular arrangements & constraints", "Conditional & complementary probability"], 35, "Aptitude"),
        ],
    },
    {
        "module_key": "apt-logic",
        "title": "Logical Reasoning",
        "level": "Level 1–5 · Basic to Placement",
        "topics": [
            _t("apt-l-1", "Number Series, Letter Series & Coding-Decoding", 1, ["First & second difference patterns", "Alternating & prime series", "Positional alphabet shifts"], 20, "Aptitude"),
            _t("apt-l-2", "Blood Relations & Direction Sense", 2, ["Family tree notation", "Coded blood relations", "Pythagorean & shadow direction tricks"], 25, "Aptitude"),
            _t("apt-l-3", "Syllogisms & Venn Diagrams", 3, ["All/Some/No/Some-Not Venn diagrams", "Possibility & 'Either-Or' cases", "Eliminating common logic traps"], 30, "Aptitude"),
            _t("apt-l-4", "Seating Arrangements & Multi-Constraint Puzzles", 4, ["Linear & circular inward/outward seating", "Constraint chaining", "Grid elimination tables"], 35, "Aptitude"),
        ],
    },
    {
        "module_key": "apt-verbal",
        "title": "Verbal Ability",
        "level": "Level 2–5 · Placement Verbal",
        "topics": [
            _t("apt-v-1", "Reading Comprehension & Inference", 2, ["Skimming for main idea & tone", "Eliminating extreme options", "Fact vs inference questions"], 25, "Verbal"),
            _t("apt-v-2", "Para-Jumbles, Sentence Correction & Vocabulary", 3, ["Opening/closing & mandatory pairs", "Modifier & parallelism errors", "Contextual synonyms & antonyms"], 25, "Verbal"),
        ],
    },
    {
        "module_key": "apt-di",
        "title": "Data Interpretation",
        "level": "Level 3–5 · Chart & Caselet Mastery",
        "topics": [
            _t("apt-d-1", "Tables, Bar Graphs, Line & Pie Charts", 3, ["Visual approximation & percentage share", "YoY & QoQ growth shortcuts", "Degree-to-percentage conversion"], 30, "Data Interpretation"),
            _t("apt-d-2", "Mixed Charts & Data Sufficiency", 4, ["Statement I vs Statement II sufficiency", "Multi-chart cross-referencing", "Avoiding assumption traps"], 35, "Data Interpretation"),
        ],
    },
    {
        "module_key": "apt-analytical",
        "title": "Analytical Reasoning & Problem-Solving",
        "level": "Level 4–5 · Company Placement Sets",
        "topics": [
            _t("apt-a-1", "Critical Reasoning, Assumptions & Course of Action", 4, ["Strengthening & weakening arguments", "Implicit assumptions", "Cause-effect vs correlation"], 30, "Analytical"),
            _t("apt-a-2", "Company Placement Timed Mock Sprint (TCS / Infosys / Product)", 5, ["60-second MCQ triage", "Option elimination under pressure", "Speed vs accuracy calibration"], 35, "Placement"),
        ],
    },
]


SOFT_SKILLS_SYLLABUS: list[dict] = [
    {
        "module_key": "ss-grammar",
        "title": "Subject 1: English Grammar (Beginner to Advanced)",
        "level": "Level 1–4 · Complete Grammar Mastery",
        "topics": [
            _t("ss-g-1", "Parts of Speech, Nouns & Pronouns", 1, ["8 parts of speech overview", "Countable vs uncountable nouns", "Pronoun case & agreement"], 20, "Grammar"),
            _t("ss-g-2", "Articles (A, An, The) & Determiners", 1, ["Definite vs indefinite articles", "Zero article rules", "Common article omissions"], 20, "Grammar"),
            _t("ss-g-3", "Verbs, Helping Verbs & Tenses", 2, ["Be, do, have & modal auxiliaries", "Present, past & future tense matrix", "Perfect vs continuous aspect"], 25, "Grammar"),
            _t("ss-g-4", "Subject-Verb Agreement", 2, ["Singular/plural subjects with phrases", "Collective nouns & indefinite pronouns", "Either/or & neither/nor rules"], 20, "Grammar"),
            _t("ss-g-5", "Prepositions, Conjunctions, Adjectives & Adverbs", 2, ["In/on/at time & place rules", "Coordinating vs subordinating conjunctions", "Comparative & superlative forms"], 25, "Grammar"),
            _t("ss-g-6", "Active/Passive Voice & Direct/Indirect Speech", 3, ["Voice transformation across tenses", "Reporting verbs & tense backshift", "When passive voice fits professional writing"], 25, "Grammar"),
            _t("ss-g-7", "Question Formation, Sentence Structure & Conditionals", 3, ["Wh-questions & tag questions", "Simple, compound & complex sentences", "Zero, 1st, 2nd & 3rd conditionals"], 25, "Grammar"),
            _t("ss-g-8", "Vocabulary Development & Common Grammar Mistakes", 4, ["High-impact professional vocabulary", "Redundancies & Indian-English pitfalls", "Spoken sentence correction drills"], 25, "Grammar"),
        ],
    },
    {
        "module_key": "ss-comm",
        "title": "Subject 2: Interactive Communication Activities",
        "level": "Level 2–4 · Fluency & Real-World Speaking",
        "topics": [
            _t("ss-c-1", "Daily English Conversation & Self-Introduction Practice", 2, ["Present-Past-Future 60-sec intro", "Small talk & active follow-ups", "Eliminating filler words (um, like)"], 25, "Communication"),
            _t("ss-c-2", "Picture Description & Storytelling", 2, ["Structured observation (overview -> detail)", "Narrative arc & descriptive verbs", "Voice modulation & pacing"], 25, "Communication"),
            _t("ss-c-3", "Role-Play & Situational Workplace Conversations", 3, ["Standup updates & client calls", "Asking clarifying questions politely", "Disagreeing constructively"], 25, "Communication"),
            _t("ss-c-4", "Group Discussion (GD), Public Speaking & Debates", 4, ["Structured GD entry & fact-anchoring", "Hook-Body-Close speaking framework", "Rebuttal etiquette in debates"], 30, "Communication"),
        ],
    },
    {
        "module_key": "ss-prof",
        "title": "Subject 3: Professional Soft Skills",
        "level": "Level 3–5 · Workplace Readiness",
        "topics": [
            _t("ss-p-1", "Confidence Building, Body Language & Active Listening", 3, ["Posture, eye contact & gestures", "Paraphrasing & empathetic listening", "Managing speaking anxiety"], 25, "Soft Skills"),
            _t("ss-p-2", "Presentation Skills, Teamwork & Leadership", 4, ["Structuring technical presentations", "Cross-functional collaboration", "Taking ownership in teams"], 25, "Soft Skills"),
            _t("ss-p-3", "Professional Etiquette, Time Management & Workplace Behaviour", 4, ["Email & Slack etiquette", "Prioritization (Eisenhower / time-blocking)", "Problem-solving & feedback reception"], 25, "Soft Skills"),
        ],
    },
    {
        "module_key": "ss-hr",
        "title": "Subject 4: Interview Communication & HR Mastery",
        "level": "Level 4–6 · Placement Interview Readiness",
        "topics": [
            _t("ss-h-1", "HR Core: Tell Me About Yourself, Strengths & Career Goals", 4, ["Tailoring pitch to target career path", "Framing strengths with proof", "Growth-oriented weaknesses & goals"], 30, "HR Interview"),
            _t("ss-h-2", "Situational & Behavioural Questions (STAR Method)", 5, ["Situation, Task, Action, Result", "Handling conflict, failure & deadlines", "Answer fluency & executive clarity"], 35, "HR Interview"),
        ],
    },
]


def get_syllabus_for_mentor(mentor_key: str, path_slug: str | None) -> tuple[str, list[dict]]:
    """Return (resolved_path_slug, modules_list) for the given mentor and career path."""
    resolved_slug = path_slug if path_slug in TECHNICAL_ROADMAP_SYLLABI else "ai-developer"
    if mentor_key == "technical-mentor":
        return resolved_slug, TECHNICAL_ROADMAP_SYLLABI[resolved_slug]
    if mentor_key == "aptitude-mentor":
        return resolved_slug, APTITUDE_SYLLABUS
    if mentor_key == "softskills-mentor":
        return resolved_slug, SOFT_SKILLS_SYLLABUS
    return resolved_slug, TECHNICAL_ROADMAP_SYLLABI[resolved_slug]


def find_topic(mentor_key: str, path_slug: str | None, topic_id: str) -> tuple[dict | None, dict | None]:
    """Locate (module_dict, topic_dict) by topic_id."""
    _, modules = get_syllabus_for_mentor(mentor_key, path_slug)
    for mod in modules:
        for topic in mod["topics"]:
            if topic["topic_id"] == topic_id:
                return mod, topic
    return None, None


def first_topic(mentor_key: str, path_slug: str | None) -> tuple[dict, dict]:
    _, modules = get_syllabus_for_mentor(mentor_key, path_slug)
    return modules[0], modules[0]["topics"][0]
