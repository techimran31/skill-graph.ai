/** Program landing-page content used by /programs/[slug]. */

export type Program = {
  slug: string;
  title: string;
  kicker: string;
  tagline: string;
  audience: string;
  duration: string;
  level: string;
  format: string;
  description: string;
  learn: string[];
  outcomes: string[];
  tools: string[];
  poweredBy: { label: string; href: string }[];
};

export const PROGRAMS: Program[] = [
  {
    slug: "zirojuniors",
    title: "SkillGraph Juniors",
    kicker: "For school students · Grades 6-12",
    tagline: "Start early with AI, logic and communication.",
    audience: "School students in Grades 6-12",
    duration: "8 weeks · 2 hrs/week",
    level: "Beginner",
    format: "Live + self-paced",
    description:
      "A friendly introduction to how AI actually works, built around projects students can show at school. No coding background needed — we start from logic, patterns and curiosity.",
    learn: [
      "How AI models learn from data (and where they get it wrong)",
      "Block-based coding and a first Python script",
      "Logic and aptitude puzzles that build reasoning stamina",
      "Presenting a project clearly to an audience",
    ],
    outcomes: [
      "One showcase project with a short write-up",
      "A junior aptitude baseline report",
      "Confidence speaking about technology",
    ],
    tools: ["Python basics", "Scratch-style blocks", "Aptitude drills"],
    poweredBy: [
      { label: "Aptitude practice", href: "/assessments" },
      { label: "SkillGraph Lab", href: "/zilolab" },
    ],
  },
  {
    slug: "zaara-english",
    title: "Zaara English",
    kicker: "Communication lab",
    tagline: "Speak confidently for interviews and work.",
    audience: "Students and early-career professionals",
    duration: "6 weeks · 3 hrs/week",
    level: "Beginner to intermediate",
    format: "Guided practice + AI feedback",
    description:
      "Structured spoken-English practice aimed at interviews, standups and client calls. Every answer is scored on structure, clarity and keyword coverage by the same rubric used in your SkillGraph.AI communication assessment.",
    learn: [
      "Answering interview questions with the STAR method",
      "Explaining technical work to non-technical listeners",
      "Reducing filler words and improving pacing",
      "Writing crisp professional updates",
    ],
    outcomes: [
      "A scored communication baseline and re-test",
      "Recorded mock answers with feedback",
      "A ready-to-use introduction and project pitch",
    ],
    tools: ["STAR framework", "Communication rubric", "Mock interviews"],
    poweredBy: [
      { label: "Communication assessment", href: "/assessments" },
      { label: "Interview Prep agent", href: "/agent-studio" },
    ],
  },
  {
    slug: "ai-developer",
    title: "AI Developer Program",
    kicker: "Flagship · Most popular",
    tagline: "Become a job-ready AI engineer.",
    audience: "Final-year students and graduates targeting AI/ML roles",
    duration: "16 weeks · 10 hrs/week",
    level: "Intermediate",
    format: "Cohort + mentor reviews",
    description:
      "A build-first program covering the full path from Python and data handling to retrieval-augmented systems and deployment. You finish with a deployed AI service and a verified Skill Passport.",
    learn: [
      "Python engineering: typing, testing, packaging",
      "ML foundations: validation strategy and metrics that matter",
      "LLM application patterns: embeddings, RAG and evaluations",
      "Serving models behind a FastAPI service with monitoring",
    ],
    outcomes: [
      "Two deployed projects with public write-ups",
      "AI/ML Engineer role-fit score above 70%",
      "Interview-ready explanations for every design choice",
    ],
    tools: ["Python", "scikit-learn", "FastAPI", "Docker", "RAG"],
    poweredBy: [
      { label: "Role-Fit analysis", href: "/role-fit" },
      { label: "SkillGraph Lab", href: "/zilolab" },
      { label: "Skill Passport", href: "/skill-passport" },
    ],
  },
  {
    slug: "data-science-ai",
    title: "Data Science & AI Program",
    kicker: "Flagship · End to end",
    tagline: "The full DS + AI track, from SQL to shipped models.",
    audience: "Students targeting Data Analyst, Data Scientist or AI roles",
    duration: "14 weeks · 8 hrs/week",
    level: "Beginner to intermediate",
    format: "Cohort + weekly assessments",
    description:
      "Covers the pipeline employers actually test: SQL, statistics, pandas, visualisation and applied machine learning, with weekly assessments feeding your role-fit score.",
    learn: [
      "SQL for analysis: joins, CTEs, window functions",
      "Statistics and experiment design",
      "Data cleaning and feature engineering in pandas",
      "Dashboard storytelling and stakeholder communication",
    ],
    outcomes: [
      "Three graded analytics projects",
      "Data Analyst or Data Scientist fit report",
      "A portfolio dashboard you can present live",
    ],
    tools: ["SQL", "pandas", "scikit-learn", "Tableau / Power BI"],
    poweredBy: [
      { label: "Technical assessment", href: "/assessments" },
      { label: "Learning plan", href: "/zirolearn" },
    ],
  },
  {
    slug: "genai-telugu",
    title: "GenAI Telugu",
    kicker: "Regional-language track",
    tagline: "Generative AI, taught in Telugu.",
    audience: "Telugu-speaking students and professionals",
    duration: "6 weeks · 5 hrs/week",
    level: "Beginner",
    format: "Telugu instruction + English resources",
    description:
      "Learn generative AI fundamentals in Telugu — prompts, retrieval, evaluation and safe deployment — without translating technical material on your own.",
    learn: [
      "How LLMs work, explained in Telugu",
      "Prompt design and structured outputs",
      "Building a small RAG assistant",
      "Evaluating output quality and safety",
    ],
    outcomes: [
      "One working GenAI mini-project",
      "A prompt library you can reuse at work",
      "Assessment-backed AI skill scores",
    ],
    tools: ["LLM APIs", "Embeddings", "Prompt evaluation"],
    poweredBy: [
      { label: "Agent Studio", href: "/agent-studio" },
      { label: "Assessment centre", href: "/assessments" },
    ],
  },
  {
    slug: "buildai",
    title: "BuildAI",
    kicker: "Project studio",
    tagline: "Ship real AI projects, not tutorials.",
    audience: "Learners who know the basics and need proof of work",
    duration: "8 weeks · 6 hrs/week",
    level: "Intermediate",
    format: "Project studio + code review",
    description:
      "A project-first studio. You pick a brief, build in public, and get reviewed on code quality, evaluation rigor and communication — the three things interviews probe.",
    learn: [
      "Turning a vague idea into a scoped brief",
      "Writing tests and evaluation harnesses",
      "Shipping and documenting a public demo",
      "Presenting trade-offs to a reviewer",
    ],
    outcomes: [
      "Two portfolio-grade projects",
      "Reviewed code and a public write-up",
      "Verified project skills on your passport",
    ],
    tools: ["Git", "FastAPI", "Next.js", "Testing"],
    poweredBy: [
      { label: "SkillGraph Workspace", href: "/ziroworkspace" },
      { label: "SkillGraph Lab", href: "/zilolab" },
    ],
  },
  {
    slug: "ai-marketing",
    title: "AI Marketing & Agentic Automation",
    kicker: "For marketers · Hot",
    tagline: "GenAI and AI agents for marketing teams.",
    audience: "Marketers and growth professionals",
    duration: "6 weeks · 4 hrs/week",
    level: "Beginner to intermediate",
    format: "Live workshops + playbooks",
    description:
      "Practical automation for campaigns: content pipelines, audience research agents, and measurement. Built to be deployed at work the same week you learn it.",
    learn: [
      "Brief-to-campaign content pipelines",
      "Research and competitor agents",
      "Lead qualification and routing automation",
      "Measuring quality without breaking brand voice",
    ],
    outcomes: [
      "Two working automations",
      "A measurement dashboard",
      "An AI-ready marketing portfolio",
    ],
    tools: ["LLM APIs", "Automation workflows", "Analytics"],
    poweredBy: [
      { label: "Agent Studio", href: "/agent-studio" },
      { label: "Plans", href: "/pricing" },
    ],
  },
  {
    slug: "ds-ai-masterclass",
    title: "Data Science & AI Masterclass",
    kicker: "Weekend masterclass",
    tagline: "Six weekends, one complete DS + AI refresh.",
    audience: "Working professionals switching into data roles",
    duration: "6 weekends · 4 hrs/weekend",
    level: "Intermediate",
    format: "Live weekend sessions",
    description:
      "A compressed, high-signal masterclass for professionals: statistics refreshers, ML interview patterns and a capstone, without leaving your job.",
    learn: [
      "Statistics that interviewers actually ask about",
      "ML model selection and validation",
      "Case-style problem solving",
      "Capstone delivery and review",
    ],
    outcomes: [
      "A capstone you can defend",
      "Role-fit baseline for data roles",
      "Interview question bank with model answers",
    ],
    tools: ["Python", "scikit-learn", "Case frameworks"],
    poweredBy: [
      { label: "Role-Fit", href: "/role-fit" },
      { label: "Interview Prep agent", href: "/agent-studio" },
    ],
  },
  {
    slug: "career-accelerator",
    title: "Career Accelerator",
    kicker: "For professionals",
    tagline: "Plan and land your next move in 90 days.",
    audience: "Professionals with 2+ years of experience",
    duration: "12 weeks · 3 hrs/week",
    level: "Any",
    format: "Coaching + weekly execution",
    description:
      "A structured 90-day sprint: audit your skills against a target role, close the highest-weight gap, rebuild your narrative, and run a measured job search.",
    learn: [
      "Mapping experience to a target role's requirements",
      "Closing one high-impact skill gap",
      "Rewriting your resume around evidence",
      "Running a weekly application and interview cadence",
    ],
    outcomes: [
      "A 90-day plan with weekly checkpoints",
      "Verified role-fit score for your target role",
      "A tracked pipeline of applications",
    ],
    tools: ["Role-Fit", "Skill Passport", "Application tracker"],
    poweredBy: [
      { label: "Career Coach agent", href: "/agent-studio" },
      { label: "Application tracker", href: "/auto-apply" },
    ],
  },
  {
    slug: "universities",
    title: "SkillGraph For Universities",
    kicker: "Placement cells & TPOs",
    tagline: "Make placement readiness measurable, cohort by cohort.",
    audience: "Colleges, placement cells and training partners",
    duration: "Semester-long engagement",
    level: "Institutional",
    format: "Cohort dashboard + assessments",
    description:
      "Deploy SkillGraph.AI across a batch: every student gets assessments, a role-fit score and a shareable Skill Passport. Placement teams get gap reports by role and department to target training where it moves outcomes.",
    learn: [
      "Setting a readiness benchmark per target role",
      "Running assessments at cohort scale",
      "Reading cohort gap reports",
      "Sharing verified passports with recruiters",
    ],
    outcomes: [
      "Department-level readiness dashboards",
      "A verified passport for each student",
      "Placement-ready shortlists for recruiters",
    ],
    tools: ["Skill Passport", "Role-Fit", "Cohort reports"],
    poweredBy: [
      { label: "Assessments", href: "/assessments" },
      { label: "Talk to our team", href: "/contact" },
    ],
  },
];

export function findProgram(slug: string) {
  return PROGRAMS.find((program) => program.slug === slug);
}
