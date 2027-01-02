"""Structured teaching, whiteboard, exercise evaluation, and assessment engine
for Technical, Aptitude, and Soft Skills AI Mentors.
"""

from __future__ import annotations

import re
from typing import Any

from app.modules.mentors.syllabus import find_topic, first_topic, get_syllabus_for_mentor

TEACHING_STEPS_12 = [
    "Greet student",
    "Identify subject & topic",
    "Explain learning objective",
    "Teach core concept",
    "Show examples on board",
    "Ask interactive question",
    "Wait for student response",
    "Correct mistakes",
    "Re-explain tricky areas",
    "Conduct short assessment",
    "Summarize lesson",
    "Recommend next topic",
]


def _lang_snippet_style(language_tag: str, topic_title: str) -> dict[str, str]:
    tag = language_tag.lower()
    if "sql" in tag:
        return {
            "lang": "sql",
            "basic_syntax": "SELECT column_a, COUNT(*) AS total\nFROM table_name\nWHERE status = 'active'\nGROUP BY column_a\nHAVING COUNT(*) > 5;",
            "adv_syntax": "WITH ranked AS (\n  SELECT user_id, amount,\n         ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC) AS rn\n  FROM orders\n)\nSELECT user_id, amount FROM ranked WHERE rn = 1;",
            "beginner_code": "-- Beginner: Count active users by role\nSELECT role, COUNT(*) AS user_count\nFROM users\nWHERE is_active = 1\nGROUP BY role;",
            "beginner_out": "role       | user_count\n-----------+-----------\nstudent    | 142\nmentor     | 12",
            "inter_code": "-- Intermediate: Top 3 products per category using CTE + Window Function\nWITH category_sales AS (\n  SELECT category, product_name, SUM(revenue) AS total_rev,\n         DENSE_RANK() OVER (PARTITION BY category ORDER BY SUM(revenue) DESC) AS rnk\n  FROM sales\n  GROUP BY category, product_name\n)\nSELECT category, product_name, total_rev\nFROM category_sales\nWHERE rnk <= 3;",
            "inter_out": "category | product_name | total_rev\n---------+--------------+----------\nAI Tools | RAG Studio   | 48200",
            "adv_code": "-- Advanced: 7-day rolling revenue average\nSELECT order_date,\n       SUM(revenue) AS daily_rev,\n       ROUND(AVG(SUM(revenue)) OVER (\n         ORDER BY order_date ROWS BETWEEN 6 PRECEDING AND CURRENT ROW\n       ), 2) AS rolling_7d_avg\nFROM orders\nGROUP BY order_date\nORDER BY order_date;",
            "adv_out": "order_date | daily_rev | rolling_7d_avg\n-----------+-----------+---------------\n2027-01-01 | 12400     | 11850.50",
            "starter": f"-- Practice: Write a SQL query for '{topic_title}'\nSELECT -- your columns\nFROM -- your table\nWHERE -- condition;",
        }
    if "java" in tag and "javascript" not in tag:
        return {
            "lang": "java",
            "basic_syntax": "public class Example {\n    public static void main(String[] args) {\n        String topic = \"Core Concept\";\n        System.out.println(topic);\n    }\n}",
            "adv_syntax": "List<String> filtered = items.stream()\n    .filter(s -> s.length() > 3)\n    .map(String::toUpperCase)\n    .toList();",
            "beginner_code": "public class Greeter {\n    public static String greet(String name) {\n        return \"Hello, \" + name + \"!\";\n    }\n    public static void main(String[] args) {\n        System.out.println(greet(\"Aarav\"));\n    }\n}",
            "beginner_out": "Hello, Aarav!",
            "inter_code": "import java.util.*;\n\npublic class FrequencyCounter {\n    public static Map<String, Integer> count(List<String> words) {\n        Map<String, Integer> freq = new HashMap<>();\n        for (String w : words) {\n            freq.put(w, freq.getOrDefault(w, 0) + 1);\n        }\n        return freq;\n    }\n}",
            "inter_out": "{java=2, spring=1}",
            "adv_code": "@RestController\n@RequestMapping(\"/api/items\")\npublic class ItemController {\n    private final ItemService service;\n    public ItemController(ItemService service) { this.service = service; }\n\n    @GetMapping\n    public ResponseEntity<List<ItemDto>> list() {\n        return ResponseEntity.ok(service.findAll());\n    }\n}",
            "adv_out": "HTTP 200 OK -> [{\"id\": 1, \"name\": \"Starter\"}]",
            "starter": f"// Practice: Implement a clean Java method for {topic_title}\npublic class Practice {{\n    public static void main(String[] args) {{\n        // TODO: write your solution\n    }}\n}}",
        }
    if "react" in tag or "javascript" in tag or "html" in tag:
        return {
            "lang": "tsx",
            "basic_syntax": "const greet = (name: string): string => `Hello, ${name}`;",
            "adv_syntax": "const [items, setItems] = useState<string[]>([]);\nuseEffect(() => {\n  fetch('/api/items').then(r => r.json()).then(setItems);\n}, []);",
            "beginner_code": "function Welcome({ name }) {\n  return <h2>Welcome, {name}!</h2>;\n}",
            "beginner_out": "Renders: <h2>Welcome, Aarav!</h2>",
            "inter_code": "function Counter() {\n  const [count, setCount] = useState(0);\n  return (\n    <button onClick={() => setCount(c => c + 1)}>\n      Clicked {count} times\n    </button>\n  );\n}",
            "inter_out": "Button increments count cleanly on every click.",
            "adv_code": "async function fetchWithRetry(url, retries = 2) {\n  for (let i = 0; i <= retries; i++) {\n    const res = await fetch(url);\n    if (res.ok) return res.json();\n  }\n  throw new Error('Request failed after retries');\n}",
            "adv_out": "Resolves JSON payload or throws structured error.",
            "starter": f"// Practice: Write a clean JS/TS function for {topic_title}\nexport function solve(input) {{\n  // TODO\n  return input;\n}}",
        }
    # Default: Python
    return {
        "lang": "python",
        "basic_syntax": "def process_item(value: int, factor: int = 2) -> int:\n    if value < 0:\n        raise ValueError('value must be non-negative')\n    return value * factor",
        "adv_syntax": "from pydantic import BaseModel\n\nclass LessonResult(BaseModel):\n    topic: str\n    score: float\n    passed: bool",
        "beginner_code": f"# Beginner: Core pattern for {topic_title}\ndef summarize_scores(scores: list[int]) -> float:\n    if not scores:\n        return 0.0\n    return round(sum(scores) / len(scores), 2)\n\nprint(summarize_scores([78, 85, 92]))",
        "beginner_out": "85.0",
        "inter_code": f"# Intermediate: Structured pipeline for {topic_title}\ndef normalize_records(records: list[dict]) -> list[dict]:\n    cleaned = []\n    for row in records:\n        name = row.get('name', '').strip().title()\n        score = max(0, min(100, int(row.get('score', 0))))\n        if name:\n            cleaned.append({{'name': name, 'score': score}})\n    return cleaned\n\nprint(normalize_records([{{'name': '  asha ', 'score': 105}}]))",
        "inter_out": "[{'name': 'Asha', 'score': 100}]",
        "adv_code": f"# Advanced: Production-ready pattern for {topic_title}\nfrom dataclasses import dataclass\n\n@dataclass(frozen=True)\nclass PipelineStep:\n    name: str\n    weight: float = 1.0\n\n    def run(self, value: float) -> float:\n        return round(value * self.weight, 3)\n\nstep = PipelineStep(name='validate', weight=0.95)\nprint(step.run(88.0))",
        "adv_out": "83.6",
        "starter": f"# Practice Exercise: {topic_title}\ndef solve(data):\n    # Write your implementation here\n    return data\n\nprint(solve([1, 2, 3]))",
    }


def _build_technical_lesson(module: dict, topic: dict, career_path: str) -> dict[str, Any]:
    title = topic["title"]
    subtopics = topic["subtopics"]
    snip = _lang_snippet_style(topic.get("language_tag", "Python"), title)

    return {
        "mentor_key": "technical-mentor",
        "career_path": career_path,
        "module_key": module["module_key"],
        "module_title": module["title"],
        "topic_id": topic["topic_id"],
        "topic_title": title,
        "level": topic["level"],
        "level_label": topic["level_label"],
        "subtopics": subtopics,
        "teaching_steps": TEACHING_STEPS_12,
        "sections": {
            "concept": {
                "title": "1. Concept & Definition",
                "definition": (
                    f"{title} is a core building block in the {career_path} roadmap. "
                    f"It covers {', '.join(subtopics[:3])} so your code is reliable, readable, and production-ready."
                ),
                "why_important": (
                    f"Without mastering {title}, downstream modules in {career_path} become brittle and hard to debug. "
                    "Recruiters also test these fundamentals in both coding rounds and architecture interviews."
                ),
                "real_world_uses": [
                    f"Building reliable {career_path} production services",
                    f"Preventing edge-case bugs in {subtopics[0].lower()}",
                    "Writing maintainable team code that passes code review",
                ],
                "analogy": (
                    f"Think of {title} like a well-labeled kitchen prep station: every ingredient (input) has a clear "
                    "type and place before you start cooking (executing business logic), so nothing burns at runtime."
                ),
            },
            "syntax": {
                "title": "2. Syntax & Usage",
                "language": snip["lang"],
                "basic_example": snip["basic_syntax"],
                "advanced_example": snip["adv_syntax"],
                "keywords": [
                    f"{subtopics[0]} — defines the primary structure and contract",
                    f"{subtopics[1] if len(subtopics) > 1 else 'Error guard'} — handles boundaries and edge cases cleanly",
                    "Return / Output contract — ensures predictable downstream consumption",
                ],
                "common_mistakes": [
                    "Skipping input validation or empty/null boundary checks",
                    "Mixing responsibilities in a single giant block instead of small functions",
                    "Ignoring types, naming clarity, or error messages",
                ],
            },
            "programs": {
                "title": "3. Programs (Beginner → Intermediate → Advanced)",
                "language": snip["lang"],
                "levels": [
                    {
                        "tier": "Beginner Program",
                        "code": snip["beginner_code"],
                        "line_by_line": [
                            "Line 1–2: Define a single-purpose unit with clear input parameters.",
                            "Middle lines: Guard against empty/invalid input before processing.",
                            "Final lines: Return or print a deterministic result.",
                        ],
                        "expected_output": snip["beginner_out"],
                    },
                    {
                        "tier": "Intermediate Program",
                        "code": snip["inter_code"],
                        "line_by_line": [
                            "Accepts structured collection input and normalizes each record.",
                            "Clamps or validates values to prevent out-of-range corruption.",
                            "Returns a clean, predictable list/map ready for API or DB storage.",
                        ],
                        "expected_output": snip["inter_out"],
                    },
                    {
                        "tier": "Advanced Program",
                        "code": snip["adv_code"],
                        "line_by_line": [
                            "Uses typed, immutable/structured abstractions for production safety.",
                            "Separates configuration from execution logic.",
                            "Produces verifiable output suitable for automated tests.",
                        ],
                        "expected_output": snip["adv_out"],
                    },
                ],
                "exercise": {
                    "prompt": (
                        f"Write a clean {snip['lang']} solution demonstrating {title} ({subtopics[0]}). "
                        "Include input validation for empty/invalid values and return a structured result."
                    ),
                    "starter_code": snip["starter"],
                    "hints": [
                        f"Focus on {subtopics[0]} first.",
                        "Add a guard clause for empty or invalid input.",
                        "Keep variable names descriptive and return a clear value.",
                    ],
                },
            },
            "workflows": {
                "title": "4. Workflows & Industry Implementation",
                "steps": [
                    f"1. Input Ingestion: Receive raw data/request for {title}.",
                    f"2. Validation & Normalization: Enforce schema and handle {subtopics[0]} safely.",
                    "3. Core Execution: Transform or compute the result deterministically.",
                    "4. Verification & Logging: Assert invariants, log metrics, and return response.",
                ],
                "project_connection": (
                    f"In your {career_path} capstone projects, this workflow sits inside the core service layer "
                    "between API/UI inputs and persistent storage or model inference."
                ),
            },
            "interview_questions": {
                "title": "5. Interview Questions & Answers",
                "questions": [
                    {
                        "tier": "Basic",
                        "question": f"What is {title}, and why is {subtopics[0]} important?",
                        "answer": f"{title} establishes how we structure and process {subtopics[0]}. It prevents silent bugs and keeps code modular.",
                    },
                    {
                        "tier": "Intermediate",
                        "question": f"What common mistakes happen when implementing {title} in real projects?",
                        "answer": "Forgetting boundary checks (empty inputs, nulls), tight coupling, and poor error handling are the top three issues.",
                    },
                    {
                        "tier": "Advanced / Scenario",
                        "question": f"In a high-traffic {career_path} system, how would you scale or harden {title}?",
                        "answer": "Add strict schema validation at the boundary, keep functions pure/stateless, instrument latency/errors, and write unit tests for edge cases.",
                    },
                ],
            },
        },
        "assessment": [
            {
                "id": f"{topic['topic_id']}-q1",
                "question": f"Which practice is most critical when applying {title} in production {career_path} code?",
                "options": [
                    "Validating inputs and handling edge cases before core logic",
                    "Ignoring exceptions so the program never stops",
                    "Putting all logic inside one 500-line function",
                    "Hardcoding credentials inside the function",
                ],
                "correct_index": 0,
                "explanation": "Validating inputs and handling edge cases early prevents cascading failures downstream.",
            },
            {
                "id": f"{topic['topic_id']}-q2",
                "question": f"Which subtopic belongs directly to '{title}'?",
                "options": [
                    subtopics[0],
                    "Manual hardware soldering",
                    "Legacy CRT monitor calibration",
                    "Unrelated printer driver setup",
                ],
                "correct_index": 0,
                "explanation": f"'{subtopics[0]}' is a core subtopic of {title}.",
            },
            {
                "id": f"{topic['topic_id']}-q3",
                "question": "In the 4-stage workflow, what happens immediately after Input Ingestion?",
                "options": [
                    "Validation & Normalization",
                    "Skipping straight to production deploy",
                    "Deleting logs",
                    "Disabling type checks",
                ],
                "correct_index": 0,
                "explanation": "Data must be validated and normalized before core execution.",
            },
        ],
    }


def _build_aptitude_lesson(module: dict, topic: dict, career_path: str) -> dict[str, Any]:
    title = topic["title"]
    subtopics = topic["subtopics"]
    return {
        "mentor_key": "aptitude-mentor",
        "career_path": career_path,
        "module_key": module["module_key"],
        "module_title": module["title"],
        "topic_id": topic["topic_id"],
        "topic_title": title,
        "level": topic["level"],
        "level_label": f"Level {topic['level']} · Placement Aptitude",
        "subtopics": subtopics,
        "teaching_steps": TEACHING_STEPS_12,
        "sections": {
            "concept": {
                "title": "1. Concept & Placement Context",
                "definition": (
                    f"{title} tests your quantitative/logical speed and accuracy on {', '.join(subtopics)}. "
                    f"For {career_path} interviews (TCS, Infosys, product startups, and analyst rounds), these questions appear in Round 1 screening."
                ),
                "principles": [
                    f"Identify the exact pattern in {subtopics[0]} within the first 10 seconds.",
                    "Convert word statements into clean ratios, equations, or visual diagrams.",
                    "Always verify units and what the question actually asks (e.g., % change vs final value).",
                ],
                "question_types": subtopics,
            },
            "formulas": {
                "title": "2. Key Formulas & Revision Notes",
                "items": [
                    {
                        "name": "Core Multiplier / Rate Formula",
                        "formula": "Final = Base × (1 ± r₁/100) × (1 ± r₂/100)  |  Work = Rate × Time",
                        "usage": "Use for successive percentage changes, discounts, and combined work/speed problems.",
                        "solved_example": "Base = 100, +20% then -20% → 100 × 1.2 × 0.8 = 96 (net -4%).",
                    },
                    {
                        "name": "Ratio & Average Shortcut",
                        "formula": "Net % = (a + b + ab/100)%  |  Avg Speed = 2xy / (x + y)",
                        "usage": "Use when two equal-distance speeds or two sequential % changes are given.",
                        "solved_example": "Speed 40 km/h and 60 km/h → Avg = (2×40×60)/(40+60) = 48 km/h.",
                    },
                ],
                "revision_notes": f"Memorize fraction-to-% equivalents (1/6 = 16.67%, 1/8 = 12.5%) to solve {title} in half the time.",
            },
            "tricks": {
                "title": "3. Easy Tricks & MCQ Elimination",
                "shortcuts": [
                    "LCM Method: Assume total work = LCM of days to avoid fractions completely.",
                    "Unit-Digit & Approximation: Eliminate 2–3 MCQ options in 5 seconds using last digits or rough bounds.",
                    "Option Back-Substitution: Plug the middle option (B or C) into the condition when algebra looks messy.",
                ],
                "common_mistakes": [
                    "Taking arithmetic mean (x+y)/2 instead of harmonic mean 2xy/(x+y) for equal-distance average speed.",
                    "Forgetting to convert km/h to m/s (× 5/18).",
                    "Misreading 'more than' vs 'of' in percentage/ratio comparisons.",
                ],
            },
            "problems": {
                "title": "4. Graded Practice Problems (Level 1 → Level 5)",
                "items": [
                    {
                        "level": "Level 1 · Basic",
                        "question": "A number is increased by 25% and then decreased by 20%. What is the net percentage change?",
                        "options": ["0% (No change)", "+5% increase", "-5% decrease", "+4% increase"],
                        "correct_index": 0,
                        "solution": "1.25 × 0.80 = 1.00 → 0% net change.",
                        "shortcut": "a + b + ab/100 = 25 - 20 - (500/100) = 0%.",
                    },
                    {
                        "level": "Level 2 · Easy",
                        "question": "A can complete a task in 12 days and B in 18 days. Working together, how many days will they take?",
                        "options": ["7.2 days", "15 days", "6.5 days", "8 days"],
                        "correct_index": 0,
                        "solution": "LCM(12, 18) = 36 units. A = 3/day, B = 2/day. Together = 5/day → 36/5 = 7.2 days.",
                        "shortcut": "(12 × 18) / (12 + 18) = 216 / 30 = 7.2 days.",
                    },
                    {
                        "level": "Level 3 · Intermediate",
                        "question": "A train 150 m long passes a pole in 15 seconds. What is its speed in km/h?",
                        "options": ["36 km/h", "45 km/h", "30 km/h", "54 km/h"],
                        "correct_index": 0,
                        "solution": "Speed = 150 / 15 = 10 m/s. Convert to km/h: 10 × (18/5) = 36 km/h.",
                        "shortcut": "10 m/s is a benchmark: always equals 36 km/h.",
                    },
                    {
                        "level": "Level 4 · Advanced",
                        "question": "Find the next term in the series: 2, 6, 12, 20, 30, ?",
                        "options": ["42", "40", "44", "38"],
                        "correct_index": 0,
                        "solution": "Differences are +4, +6, +8, +10, so next difference is +12 → 30 + 12 = 42.",
                        "shortcut": "Pattern is n(n+1): 1×2, 2×3, 3×4, 4×5, 5×6, 6×7 = 42.",
                    },
                    {
                        "level": "Level 5 · Company Placement",
                        "question": "In a 60-litre mixture of milk and water, the ratio is 2:1. How much water must be added to make the ratio 1:2?",
                        "options": ["60 litres", "40 litres", "30 litres", "20 litres"],
                        "correct_index": 0,
                        "solution": "Milk = 40 L, Water = 20 L. To make Milk:Water = 1:2, Water must be 80 L → Add 80 - 20 = 60 L.",
                        "shortcut": "Keep Milk constant (40 L). Ratio flips 2:1 -> 1:2 (i.e. 2:4), so Water goes 1 -> 4 (+3 parts = 60 L).",
                    },
                ],
            },
        },
        "assessment": [
            {
                "id": f"{topic['topic_id']}-a1",
                "question": "If a price rises by 20% and then drops by 20%, what is the net change?",
                "options": ["-4% decrease", "0% no change", "+4% increase", "-2% decrease"],
                "correct_index": 0,
                "explanation": "1.2 × 0.8 = 0.96, which is a 4% net decrease.",
            },
            {
                "id": f"{topic['topic_id']}-a2",
                "question": "What is 15 m/s in km/h?",
                "options": ["54 km/h", "45 km/h", "60 km/h", "36 km/h"],
                "correct_index": 0,
                "explanation": "15 × (18/5) = 54 km/h.",
            },
            {
                "id": f"{topic['topic_id']}-a3",
                "question": "Which method avoids fractions in Time & Work problems?",
                "options": ["LCM Efficiency Method", "Guessing randomly", "Converting to seconds", "Adding days directly"],
                "correct_index": 0,
                "explanation": "Taking total work as the LCM of days gives integer daily work rates.",
            },
        ],
    }


def _build_softskills_lesson(module: dict, topic: dict, career_path: str) -> dict[str, Any]:
    title = topic["title"]
    subtopics = topic["subtopics"]
    is_grammar = module["module_key"] == "ss-grammar"
    return {
        "mentor_key": "softskills-mentor",
        "career_path": career_path,
        "module_key": module["module_key"],
        "module_title": module["title"],
        "topic_id": topic["topic_id"],
        "topic_title": title,
        "level": topic["level"],
        "level_label": f"Level {topic['level']} · Communication & Personality",
        "subtopics": subtopics,
        "teaching_steps": TEACHING_STEPS_12,
        "sections": {
            "concept": {
                "title": "1. Concept, Rules & Framework",
                "definition": (
                    f"{title} focuses on {', '.join(subtopics)}. "
                    f"Strong mastery here makes your {career_path} interviews, standup updates, and client conversations crisp and confident."
                ),
                "rules": [
                    f"Anchor your sentence or answer around {subtopics[0]}.",
                    "Use short, active-voice sentences (12–18 words) instead of run-on clauses.",
                    "Pause for 1 second before answering instead of using fillers like 'um', 'like', or 'actually'.",
                ],
            },
            "examples": {
                "title": "2. Correct vs Incorrect & Model Examples" if is_grammar else "2. Model Scripts & Workplace Examples",
                "comparisons": [
                    {
                        "incorrect": "Myself Rahul, I am doing Python project and it was very good basically.",
                        "correct": f"I'm Rahul, and I'm currently building {career_path} projects—most recently an automated API pipeline that cut manual work by 30%.",
                        "why": "Removes 'Myself' error, cuts filler ('basically'), and adds quantified clarity.",
                    },
                    {
                        "incorrect": "Each of the team members have submitted their report yesterday.",
                        "correct": "Each of the team members submitted their report yesterday. (or: Each member has submitted the report.)",
                        "why": "'Each' takes a singular verb, and 'yesterday' requires simple past tense.",
                    },
                ],
            },
            "activity": {
                "title": "3. Interactive Speaking / Correction Exercise",
                "prompt": (
                    f"Speak or write a 40–70 word response practicing {title} for a {career_path} interview. "
                    "Use clear sentence structure, active verbs, and at least one concrete outcome or example."
                ),
                "evaluation_dimensions": [
                    "Grammar Accuracy",
                    "Vocabulary",
                    "Sentence Formation",
                    "Fluency",
                    "Pronunciation",
                    "Clarity",
                    "Communication Confidence",
                    "Answer Structure",
                ],
            },
        },
        "assessment": [
            {
                "id": f"{topic['topic_id']}-s1",
                "question": "Which sentence is grammatically correct for a professional introduction?",
                "options": [
                    "I am a final-year student specializing in AI and backend engineering.",
                    "Myself a final-year student doing AI.",
                    "I am having 2 projects in Python since last year.",
                    "Each of the developers have completed the sprint.",
                ],
                "correct_index": 0,
                "explanation": "Use 'I am...' (never 'Myself...'), and match singular subjects ('Each') with singular verbs.",
            },
            {
                "id": f"{topic['topic_id']}-s2",
                "question": "What is the best way to eliminate filler words ('um', 'like', 'basically')?",
                "options": [
                    "Pause silently for one second before starting your next thought",
                    "Speak twice as fast",
                    "Avoid eye contact",
                    "Memorize every word robotically",
                ],
                "correct_index": 0,
                "explanation": "A calm 1-second pause projects executive presence and gives your brain time to structure the next sentence.",
            },
            {
                "id": f"{topic['topic_id']}-s3",
                "question": "In the STAR behavioural framework, what does the 'R' stand for?",
                "options": [
                    "Result (quantified outcome or learning)",
                    "Reason",
                    "Routine",
                    "Review",
                ],
                "correct_index": 0,
                "explanation": "STAR = Situation, Task, Action, Result.",
            },
        ],
    }


def build_topic_lesson(mentor_key: str, path_slug: str | None, topic_id: str | None) -> dict[str, Any]:
    resolved_slug, _ = get_syllabus_for_mentor(mentor_key, path_slug)
    module, topic = find_topic(mentor_key, resolved_slug, topic_id) if topic_id else (None, None)
    if not module or not topic:
        module, topic = first_topic(mentor_key, resolved_slug)

    career_label = resolved_slug.replace("-", " ").title()
    if mentor_key == "technical-mentor":
        return _build_technical_lesson(module, topic, career_label)
    if mentor_key == "aptitude-mentor":
        return _build_aptitude_lesson(module, topic, career_label)
    return _build_softskills_lesson(module, topic, career_label)


def build_whiteboard_for_stage(lesson: dict[str, Any], stage: str = "concept") -> dict[str, Any]:
    mentor_key = lesson["mentor_key"]
    sections = lesson["sections"]

    if mentor_key == "technical-mentor":
        valid_stages = ["concept", "syntax", "programs", "workflows", "interview_questions"]
        active = stage if stage in valid_stages else "concept"
        return {
            "board_type": "technical",
            "topic_id": lesson["topic_id"],
            "topic_title": lesson["topic_title"],
            "level_label": lesson["level_label"],
            "active_stage": active,
            "tabs": [
                {"key": "concept", "label": "Concept & Definition"},
                {"key": "syntax", "label": "Syntax"},
                {"key": "programs", "label": "Programs"},
                {"key": "workflows", "label": "Workflows"},
                {"key": "interview_questions", "label": "Interview Q&A"},
            ],
            "sections": sections,
        }

    if mentor_key == "aptitude-mentor":
        valid_stages = ["concept", "formulas", "tricks", "problems"]
        active = stage if stage in valid_stages else "concept"
        return {
            "board_type": "aptitude",
            "topic_id": lesson["topic_id"],
            "topic_title": lesson["topic_title"],
            "level_label": lesson["level_label"],
            "active_stage": active,
            "tabs": [
                {"key": "concept", "label": "Concept"},
                {"key": "formulas", "label": "Formulas"},
                {"key": "tricks", "label": "Easy Tricks"},
                {"key": "problems", "label": "Problems (L1–L5)"},
            ],
            "sections": sections,
        }

    valid_stages = ["concept", "examples", "activity"]
    active = stage if stage in valid_stages else "concept"
    return {
        "board_type": "softskills",
        "topic_id": lesson["topic_id"],
        "topic_title": lesson["topic_title"],
        "level_label": lesson["level_label"],
        "active_stage": active,
        "tabs": [
            {"key": "concept", "label": "Rules & Framework"},
            {"key": "examples", "label": "Correct vs Incorrect"},
            {"key": "activity", "label": "Speaking & Rubric"},
        ],
        "sections": sections,
    }


def evaluate_exercise(
    mentor_key: str,
    lesson: dict[str, Any],
    submission: str,
    selected_option: int | None = None,
    problem_index: int = 0,
    solve_seconds: int = 0,
) -> dict[str, Any]:
    text = (submission or "").strip()

    if mentor_key == "aptitude-mentor":
        problems = lesson["sections"]["problems"]["items"]
        idx = max(0, min(problem_index, len(problems) - 1))
        prob = problems[idx]
        if selected_option is not None:
            correct = selected_option == prob["correct_index"]
            score = 100 if correct else 35
            speed_note = (
                f"Solved in {solve_seconds}s — great placement speed!"
                if solve_seconds and solve_seconds <= 45
                else f"Solved in {solve_seconds}s — aim for under 45s with the shortcut."
                if solve_seconds
                else ""
            )
            return {
                "passed": correct,
                "score": score,
                "accuracy_pct": 100 if correct else 0,
                "solve_seconds": solve_seconds,
                "feedback": (
                    f"Correct! {prob['solution']} Shortcut: {prob['shortcut']} {speed_note}".strip()
                    if correct
                    else f"Not quite. The correct answer is '{prob['options'][prob['correct_index']]}'. "
                    f"Step-by-step: {prob['solution']} Shortcut: {prob['shortcut']}"
                ),
            }

    if mentor_key == "technical-mentor":
        has_func = any(k in text.lower() for k in ("def ", "function ", "select ", "class ", "public ", "const ", "return "))
        has_guard = any(k in text.lower() for k in ("if ", "where ", "try", "catch", "except", "raise", "throw", "null", "none"))
        lines = [ln for ln in text.splitlines() if ln.strip()]
        score = 30
        if len(lines) >= 3:
            score += 25
        if has_func:
            score += 25
        if has_guard:
            score += 20
        score = min(100, score)
        passed = score >= 60
        strengths = []
        fixes = []
        if has_func:
            strengths.append("Clear function/query structure")
        else:
            fixes.append("Wrap your logic in a named function, class, or structured query.")
        if has_guard:
            strengths.append("Includes boundary/validation logic")
        else:
            fixes.append("Add an edge-case check (empty input, null/None, or WHERE filter).")
        return {
            "passed": passed,
            "score": score,
            "accuracy_pct": score,
            "solve_seconds": solve_seconds,
            "feedback": (
                f"Code review ({score}/100): "
                + (f"Strengths: {', '.join(strengths)}. " if strengths else "")
                + (f"Improvements: {' '.join(fixes)}" if fixes else "Clean, production-style implementation!")
            ),
        }

    # Soft Skills evaluation across 8 dimensions
    word_list = re.findall(r"[A-Za-z']+", text)
    wc = len(word_list)
    fillers = sum(1 for f in ("um", "uh", "like", "basically", "actually") if f in text.lower())
    has_action = any(v in text.lower() for v in ("built", "led", "created", "improved", "designed", "managed", "learned", "solved"))
    grammar_acc = max(40, min(96, 72 + (10 if wc >= 20 else -15) - fillers * 6))
    vocab = max(40, min(95, 68 + min(22, wc // 2)))
    sentence_form = max(40, min(95, 70 + (15 if "." in text else 0)))
    fluency = max(35, min(95, 78 - fillers * 10 + (10 if wc >= 25 else -15)))
    clarity = max(40, min(95, 75 + (12 if has_action else 0)))
    confidence = max(40, min(95, 74 + (12 if has_action else 0) - fillers * 5))
    structure = max(40, min(95, 70 + (15 if has_action and wc >= 20 else 0)))
    pronunciation = max(55, min(94, 80 - fillers * 4))
    overall = round((grammar_acc + vocab + sentence_form + fluency + clarity + confidence + structure + pronunciation) / 8)
    passed = overall >= 60 and wc >= 10
    return {
        "passed": passed,
        "score": overall,
        "accuracy_pct": overall,
        "solve_seconds": solve_seconds,
        "rubric": [
            {"label": "Grammar Accuracy", "score": grammar_acc},
            {"label": "Vocabulary", "score": vocab},
            {"label": "Sentence Formation", "score": sentence_form},
            {"label": "Fluency", "score": fluency},
            {"label": "Pronunciation", "score": pronunciation},
            {"label": "Clarity", "score": clarity},
            {"label": "Confidence", "score": confidence},
            {"label": "Answer Structure", "score": structure},
        ],
        "feedback": (
            f"Communication Score: {overall}/100. "
            + ("Great clarity and active phrasing! " if has_action else "Add specific action verbs (built, led, improved) and a concrete result. ")
            + (f"Watch out for {fillers} filler word(s). " if fillers else "Zero filler words detected. ")
            + ("Try writing/speaking at least 20 words for full fluency." if wc < 20 else "")
        ).strip(),
    }


def evaluate_assessment(lesson: dict[str, Any], answers: list[int]) -> dict[str, Any]:
    questions = lesson["assessment"]
    correct_count = 0
    details = []
    for idx, q in enumerate(questions):
        chosen = answers[idx] if idx < len(answers) else -1
        is_correct = chosen == q["correct_index"]
        if is_correct:
            correct_count += 1
        details.append(
            {
                "id": q["id"],
                "question": q["question"],
                "chosen_index": chosen,
                "correct_index": q["correct_index"],
                "is_correct": is_correct,
                "explanation": q["explanation"],
            }
        )
    total = len(questions) or 1
    score = round(correct_count / total * 100)
    passed = score >= 60
    return {
        "score": score,
        "passed": passed,
        "correct_count": correct_count,
        "total_questions": len(questions),
        "details": details,
        "summary": (
            f"Assessment Passed ({score}% · {correct_count}/{len(questions)} correct)! Topic unlocked for completion."
            if passed
            else f"Score {score}% ({correct_count}/{len(questions)}). Review the whiteboard explanations and retry (60% needed to complete topic)."
        ),
    }


LOCALIZED_GREETING_TEMPLATES: dict[str, str] = {
    "Hindi": "नमस्ते {name}! मैं {person_name} हूँ। आपके {career_path} रोडमैप के लिए आज का विषय '{topic}' है। आइए बोर्ड पर इसकी मुख्य अवधारणा से शुरुआत करते हैं—क्या आप तैयार हैं?",
    "Telugu": "నమస్కారం {name}! నేను {person_name}. మీ {career_path} రోడ్‌మ్యాప్‌లో ఈ రోజు అంశం '{topic}'. బోర్డుపై ఉన్న ముఖ్యమైన కాన్సెప్ట్‌తో మొదలుపెడదామా?",
    "Tamil": "வணக்கம் {name}! நான் {person_name}. உங்கள் {career_path} பாடத்திட்டத்தில் இன்றைய தலைப்பு '{topic}'. பலகையில் உள்ள அடிப்படை கருத்தில் இருந்து தொடங்கலாமா?",
    "Kannada": "ನಮಸ್ಕಾರ {name}! ನಾನು {person_name}. ನಿಮ್ಮ {career_path} ಮಾರ್ಗಸೂಚಿಯಲ್ಲಿ ಇಂದಿನ ವಿಷಯ '{topic}'. ಬೋರ್ಡ್‌ನಲ್ಲಿರುವ ಮೂಲ ಪರಿಕಲ್ಪನೆಯಿಂದ ಪ್ರಾರಂಭಿಸೋಣವೇ?",
    "Malayalam": "നമസ്കാരം {name}! ഞാൻ {person_name}. നിങ്ങളുടെ {career_path} റോഡ്‌മാപ്പിൽ ഇന്നത്തെ വിഷയം '{topic}' ആണ്. ബോർഡിലെ പ്രധാന ആശയത്തിൽ നിന്ന് തുടങ്ങാമോ?",
    "Marathi": "नमस्कार {name}! मी {person_name} आहे. तुमच्या {career_path} रोडमॅपमधील आजचा विषय '{topic}' आहे. आपण बोर्डवरील मूळ संकल्पनेपासून सुरुवात करूया का?",
    "Bengali": "নমস্কার {name}! আমি {person_name}। আপনার {career_path} রোডম্যাপে আজকের বিষয় '{topic}'। বোর্ডের মূল ধারণা দিয়ে কি শুরু করব?",
    "Spanish": "¡Hola {name}! Soy {person_name}. En tu ruta de {career_path}, hoy aprenderemos '{topic}'. ¿Empezamos revisando el concepto principal en la pizarra?",
    "French": "Bonjour {name} ! Je suis {person_name}. Dans votre parcours {career_path}, nous étudions aujourd'hui '{topic}'. Commençons par le concept clé sur le tableau ?",
}

LOCALIZED_REPLY_TEMPLATES: dict[str, dict[str, str]] = {
    "Hindi": {
        "technical-mentor": "बहुत अच्छा सवाल, {name}! '{topic}' में पहले इनपुट और आउटपुट को स्पष्ट करें, फिर बोर्ड पर दिए गए सिंटैक्स और उदाहरण को देखें। क्या आप इस पर एक छोटा कोड अभ्यास करना चाहेंगे?",
        "aptitude-mentor": "शाबाश {name}! '{topic}' के लिए समय बचाने की ट्रिक याद रखें: पहले पैटर्न पहचानें और विकल्पों को एलिमिनेट करें। क्या आप बोर्ड पर लेवल 1 का प्रश्न हल करने के लिए तैयार हैं?",
        "softskills-mentor": "बहुत बढ़िया {name}! '{topic}' का अभ्यास करते समय स्पष्ट और छोटे वाक्यों का उपयोग करें और बीच में 1 सेकंड का विराम लें। कृपया अपना 2-वाक्य का उत्तर बोलकर बताएं।",
    },
    "Telugu": {
        "technical-mentor": "మంచి ప్రశ్న {name}! '{topic}' లో ముందుగా ఇన్‌పుట్ మరియు అవుట్‌పుట్‌ను అర్థం చేసుకుని, బోర్డుపై ఉన్న సింటాక్స్ మరియు ఉదాహరణను చూడండి. ఒక చిన్న కోడింగ్ వ్యాయామం చేద్దామా?",
        "aptitude-mentor": "బాగుంది {name}! '{topic}' కోసం సులభమైన షార్ట్‌కట్ గుర్తుంచుకోండి: ముందుగా ప్యాటర్న్‌ను గుర్తించి ఆప్షన్లను ఎలిమিনেట్ చేయండి. బోర్డుపై లెవల్ 1 ప్రశ్న ప్రయత్నిస్తారా?",
        "softskills-mentor": "చాలా బాగుంది {name}! '{topic}' సాధన చేసేటప్పుడు స్పష్టమైన చిన్న వాక్యాలు వాడండి. ఇప్పుడు మీ 2-వాక్యాల సమాధానాన్ని చెప్పండి.",
    },
    "Tamil": {
        "technical-mentor": "நல்ல கேள்வி {name}! '{topic}' பாடத்தில் முதலில் உள்ளீடு மற்றும் வெளியீட்டைப் புரிந்துகொண்டு பலகையில் உள்ள குறியீட்டைப் பாருங்கள். ஒரு சிறிய பயிற்சி செய்யலாமா?",
        "aptitude-mentor": "சிறப்பு {name}! '{topic}' தலைப்பில் வேகமாகத் தீர்க்க முதலில் முறையைக் கண்டறியுங்கள். பலகையில் உள்ள முதல் கேள்வியை முயற்சிக்கிறீர்களா?",
        "softskills-mentor": "அருமை {name}! '{topic}' பயிற்சியில் தெளிவான சிறு வாக்கியங்களைப் பயன்படுத்துங்கள். இப்போது உங்கள் பதிலை இரண்டு வாக்கியங்களில் கூறுங்கள்.",
    },
    "Kannada": {
        "technical-mentor": "ಒಳ್ಳೆಯ ಪ್ರಶ್ನೆ {name}! '{topic}' ನಲ್ಲಿ ಮೊದಲು ಇನ್‌ಪುಟ್ ಮತ್ತು ಔಟ್‌ಪುಟ್ ಅರ್ಥಮಾಡಿಕೊಂಡು ಬೋರ್ಡ್‌ನಲ್ಲಿರುವ ಉದಾಹರಣೆಯನ್ನು ನೋಡಿ. ಒಂದು ಸಣ್ಣ ಕೋಡ್ ಅಭ್ಯಾಸ ಮಾಡೋಣವೇ?",
        "aptitude-mentor": "ಶಾಭಾಷ್ {name}! '{topic}' ಗಾಗಿ ಶಾರ್ಟ್‌ಕಟ್ ಬಳಸಿ: ಮೊದಲು ಮಾದರಿಯನ್ನು ಗುರುತಿಸಿ. ಬೋರ್ಡ್‌ನಲ್ಲಿರುವ ಮೊದಲ ಪ್ರಶ್ನೆಯನ್ನು ಪ್ರಯತ್ನಿಸಲು ಸಿದ್ಧರಿದ್ದೀರಾ?",
        "softskills-mentor": "ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ {name}! '{topic}' ಅಭ್ಯಾಸ ಮಾಡುವಾಗ ಸ್ಪಷ್ಟವಾದ ಸಣ್ಣ ವಾಕ್ಯಗಳನ್ನು ಬಳಸಿ. ಈಗ ನಿಮ್ಮ ಉತ್ತರವನ್ನು ಎರಡು ವಾಕ್ಯಗಳಲ್ಲಿ ಹೇಳಿ.",
    },
    "Malayalam": {
        "technical-mentor": "നല്ല ചോദ്യം {name}! '{topic}' പഠിക്കുമ്പോൾ ആദ്യം ഇൻപുട്ടും ഔട്ട്പുട്ടും മനസ്സിലാക്കി ബോർഡിലെ ഉദാഹരണം നോക്കൂ. നമുക്ക് ഒരു ചെറിയ പ്രോഗ്രാം പരിശീലിക്കാമോ?",
        "aptitude-mentor": "മിടുക്കൻ {name}! '{topic}' വേഗത്തിൽ ചെയ്യാൻ ബോർഡിലെ എളുപ്പവഴി ഉപയോഗിക്കുക. ആദ്യ ചോദ്യം ചെയ്തു നോക്കാൻ തയ്യാറാണോ?",
        "softskills-mentor": "വളരെ നന്ന് {name}! '{topic}' പരിശീലിക്കുമ്പോൾ വ്യക്തമായ ചെറിയ വാക്യങ്ങൾ ഉപയോഗിക്കുക. ഇപ്പോൾ നിങ്ങളുടെ ഉത്തരം രണ്ടു വാക്യത്തിൽ പറയൂ.",
    },
    "Marathi": {
        "technical-mentor": "छान प्रश्न {name}! '{topic}' मध्ये आधी इनपुट आणि आउटपुट समजून घ्या आणि बोर्डवरील उदाहरण पहा. आपण एक छोटा कोडिंग सराव करूया का?",
        "aptitude-mentor": "शाब्बास {name}! '{topic}' साठी वेळेची बचत करणारी ट्रिक वापरा आणि पॅटर्न ओळखा. बोर्डवरील लेव्हल 1 प्रश्न सोडवायला तयार आहात का?",
        "softskills-mentor": "खूप छान {name}! '{topic}' सराव करताना स्पष्ट आणि लहान वाक्ये वापरा. कृपया तुमचे उत्तर दोन वाक्यांत सांगा.",
    },
    "Bengali": {
        "technical-mentor": "দারুণ প্রশ্ন {name}! '{topic}'-এ প্রথমে ইনপুট এবং আউটপুট বুঝে বোর্ডের উদাহরণটি দেখুন। আমরা কি একটি ছোট কোডিং অনুশীলন করব?",
        "aptitude-mentor": "খুব ভালো {name}! '{topic}' দ্রুত সমাধান করতে প্যাটার্নটি চিনুন এবং শর্টকাট ব্যবহার করুন। বোর্ডের প্রথম প্রশ্নটি সমাধান করতে প্রস্তুত?",
        "softskills-mentor": "চমৎকার {name}! '{topic}' অনুশীলনের সময় স্পষ্ট ও ছোট বাক্য ব্যবহার করুন। এখন আপনার উত্তরটি দুটি বাক্যে বলুন।",
    },
    "Spanish": {
        "technical-mentor": "¡Buena pregunta, {name}! En '{topic}', revisa primero la entrada y salida y luego el ejemplo en la pizarra. ¿Quieres intentar el ejercicio práctico?",
        "aptitude-mentor": "¡Excelente, {name}! Para '{topic}', identifica el patrón en los primeros segundos y descarta opciones. ¿Probamos el problema de nivel 1 en la pizarra?",
        "softskills-mentor": "¡Muy bien, {name}! Al practicar '{topic}', usa frases claras y haz una pausa breve antes de hablar. Comparte tu respuesta en dos frases.",
    },
    "French": {
        "technical-mentor": "Bonne question, {name} ! Dans '{topic}', vérifie d'abord les entrées et sorties puis l'exemple au tableau. Veux-tu essayer l'exercice pratique ?",
        "aptitude-mentor": "Bravo {name} ! Pour '{topic}', repère vite le modèle et élimine les mauvaises options. Prêt pour le problème niveau 1 sur le tableau ?",
        "softskills-mentor": "Très bien, {name} ! Pour '{topic}', utilise des phrases courtes et claires. Dis-moi ta réponse en deux phrases.",
    },
}


def localized_greeting(language: str, name: str, person_name: str, career_path: str, topic_title: str) -> str | None:
    tpl = LOCALIZED_GREETING_TEMPLATES.get(language)
    if not tpl:
        return None
    return tpl.format(name=name, person_name=person_name, career_path=career_path, topic=topic_title)


def localized_turn_reply(language: str, mentor_key: str, name: str, topic_title: str) -> str | None:
    lang_map = LOCALIZED_REPLY_TEMPLATES.get(language)
    if not lang_map:
        return None
    tpl = lang_map.get(mentor_key) or lang_map.get("technical-mentor")
    return tpl.format(name=name, topic=topic_title) if tpl else None
