/** Marketing navigation + mega menu content (ziro.digital-style). */

export type MenuLink = {
  label: string;
  desc: string;
  href: string;
  icon: string;
  badge?: "HOT" | "NEW";
};

export type MenuColumn = { title: string; links: MenuLink[] };

export type MenuBanner = {
  title: string;
  desc: string;
  cta: string;
  href: string;
};

export type NavEntry = {
  key: string;
  label: string;
  href?: string;
  banner?: MenuBanner;
  columns?: MenuColumn[];
};

export const NAV: NavEntry[] = [
  {
    key: "students",
    label: "SkillGraph For Students",
    banner: {
      title: "SkillGraph For Students",
      desc: "Discover your path, practise with AI and get job-ready",
      cta: "Start Career Compass",
      href: "/role-fit",
    },
    columns: [
      {
        title: "Find your path",
        links: [
          { label: "Career Compass", desc: "Find the AI-era career that fits you", href: "/role-fit", icon: "compass" },
          { label: "My Path", desc: "Your step-by-step plan for your target role", href: "/dashboard", icon: "route" },
          { label: "Trending Careers", desc: "What India is hiring for right now", href: "/role-fit#compare", icon: "trending" },
          { label: "SkillGraph Juniors", desc: "For school students, Grades 6-12", href: "/programs/zirojuniors", icon: "star" },
        ],
      },
      {
        title: "Practise & prove",
        links: [
          { label: "AYAN Mock Interview", desc: "Practise real interviews with an AI interviewer", href: "/agent-studio", icon: "mic" },
          { label: "Zaara English", desc: "Speak confidently for interviews and work", href: "/programs/zaara-english", icon: "languages" },
          { label: "Aptitude Practice", desc: "Daily adaptive aptitude sets", href: "/assessments", icon: "brain" },
          { label: "SkillGraph Lab", desc: "Hands-on practice across DS, ML, SQL and GenAI", href: "/zilolab", icon: "flask" },
          { label: "Role-Fit", desc: "Get verified FIT for a real role", href: "/role-fit", icon: "target" },
          { label: "Skill Passport", desc: "Your verified skills, ready to share", href: "/skill-passport", icon: "idcard" },
        ],
      },
      {
        title: "Learn & build",
        links: [
          { label: "AI Developer Program", desc: "Become a job-ready AI engineer", href: "/programs/ai-developer", icon: "rocket", badge: "HOT" },
          { label: "Data Science & AI Program", desc: "End-to-end DS + AI track", href: "/programs/data-science-ai", icon: "layers" },
          { label: "GenAI Telugu", desc: "Generative AI, taught in Telugu", href: "/programs/genai-telugu", icon: "languages" },
          { label: "BuildAI", desc: "Ship real AI projects", href: "/programs/buildai", icon: "hammer" },
          { label: "Agent Lab", desc: "Build and ship AI agents", href: "/agent-studio", icon: "bot" },
          { label: "All courses", desc: "Every SkillGraph.AI course in one place", href: "/zirolearn", icon: "graduation" },
        ],
      },
    ],
  },
  {
    key: "professionals",
    label: "SkillGraph For Professionals",
    banner: {
      title: "SkillGraph For Professionals",
      desc: "Matched jobs, an AI career check and upskilling for working professionals",
      cta: "Join SkillGraph Circle",
      href: "/auto-apply",
    },
    columns: [
      {
        title: "Switch or grow",
        links: [
          { label: "SkillGraph Circle", desc: "Jobs matched to your profile, for 2+ years experience", href: "/auto-apply", icon: "users", badge: "NEW" },
          { label: "Career Reboot", desc: "Your AI career fit, skill gaps and roadmap", href: "/role-fit", icon: "refresh" },
        ],
      },
      {
        title: "Upskill",
        links: [
          { label: "AI Marketing & Agentic Automation", desc: "GenAI + AI agents for marketers", href: "/programs/ai-marketing", icon: "megaphone", badge: "HOT" },
          { label: "Data Science & AI Masterclass", desc: "Weekend masterclass", href: "/programs/ds-ai-masterclass", icon: "graduation" },
          { label: "Career Accelerator", desc: "Plan and land your next move", href: "/programs/career-accelerator", icon: "trending" },
          { label: "Plans for professionals", desc: "Pick the plan that fits your goal", href: "/pricing", icon: "briefcase" },
        ],
      },
    ],
  },
  {
    key: "jobs",
    label: "SkillGraph Jobs",
    banner: {
      title: "SkillGraph Jobs",
      desc: "Verified skill scores matched to real roles — not keyword guessing",
      cta: "Browse matched jobs",
      href: "/auto-apply",
    },
    columns: [
      {
        title: "Find work",
        links: [
          { label: "Matched Jobs", desc: "Roles scored against your verified skills", href: "/auto-apply", icon: "target" },
          { label: "Application Tracker", desc: "Track every stage from applied to offer", href: "/auto-apply#tracker", icon: "list" },
          { label: "Trending Roles", desc: "What employers are hiring for", href: "/role-fit#compare", icon: "trending" },
          { label: "Internships", desc: "Threshold-based internship tracks", href: "/internship", icon: "building" },
        ],
      },
      {
        title: "Prepare",
        links: [
          { label: "Mock Interview", desc: "Behavioural drills with AI feedback", href: "/agent-studio", icon: "mic" },
          { label: "Aptitude Practice", desc: "Adaptive screening-round practice", href: "/assessments", icon: "brain" },
          { label: "Communication", desc: "Score answers on structure and impact", href: "/assessments", icon: "message" },
          { label: "Skill Passport", desc: "Share one verified readiness profile", href: "/skill-passport", icon: "idcard" },
        ],
      },
      {
        title: "Get hired",
        links: [
          { label: "Auto-Apply", desc: "Queue applications above your match threshold", href: "/auto-apply", icon: "zap" },
          { label: "Resume Analysis", desc: "Extract skills and fix weak sections", href: "/dashboard", icon: "file" },
          { label: "Learning Plan", desc: "Close gaps before the interview", href: "/zirolearn", icon: "graduation" },
          { label: "Placement Support", desc: "Talk to the SkillGraph.AI careers team", href: "/contact", icon: "users" },
        ],
      },
    ],
  },
  {
    key: "recruiters",
    label: "SkillGraph For Recruiters",
    banner: {
      title: "SkillGraph For Recruiters",
      desc: "Hire candidates whose skills are assessed, scored and verifiable",
      cta: "Talk to our team",
      href: "/contact",
    },
    columns: [
      {
        title: "Hire",
        links: [
          { label: "Verified Passports", desc: "Assessed skills with evidence, not claims", href: "/skill-passport", icon: "idcard" },
          { label: "Candidate Discovery", desc: "Search by role fit and readiness", href: "/contact", icon: "search" },
          { label: "Post a Role", desc: "Reach pre-assessed candidates", href: "/contact", icon: "megaphone" },
        ],
      },
      {
        title: "Insights",
        links: [
          { label: "Skill Benchmarks", desc: "See how cohorts score by role", href: "/about", icon: "chart" },
          { label: "Assessment Method", desc: "How scoring and proctoring work", href: "/about", icon: "shield" },
          { label: "Recruiter Plans", desc: "Hiring plans for teams of any size", href: "/pricing", icon: "card" },
        ],
      },
    ],
  },
  { key: "universities", label: "SkillGraph For Universities", href: "/programs/universities" },
  { key: "pricing", label: "Pricing", href: "/pricing" },
];
