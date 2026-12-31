/** Public website navigation + mega menu content aligned with SkillGraph.AI modules. */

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
  footerCta?: string;
  footerHref?: string;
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
      desc: "Discover your career path, develop in-demand skills, practise with AI and become placement-ready.",
      cta: "Start Your Career Journey",
      href: "/dashboard",
      footerCta: "Start Career Compass",
      footerHref: "/my-path",
    },
    columns: [
      {
        title: "FIND YOUR PATH",
        links: [
          { label: "Career Dashboard", desc: "Track your learning journey, career goals and overall progress.", href: "/dashboard", icon: "grid" },
          { label: "My Path", desc: "Choose your dream career and follow a personalized learning roadmap.", href: "/my-path", icon: "route" },
          { label: "Career Progress", desc: "Monitor your skill development, milestones and career readiness.", href: "/career-progress", icon: "trending" },
          { label: "Skill Passport", desc: "Showcase your verified skills, achievements and certifications.", href: "/skill-passport", icon: "idcard" },
          { label: "SkillGraph Points", desc: "Earn rewards by learning, practising and achieving milestones.", href: "/points", icon: "coins" },
          { label: "Refer & Earn ₹2500", desc: "Invite friends and earn rewards through successful referrals.", href: "/refer-earn", icon: "users" },
        ],
      },
      {
        title: "PRACTISE & PROVE",
        links: [
          { label: "Aptitude Practice", desc: "Improve quantitative, logical and verbal reasoning skills.", href: "/practice/aptitude", icon: "brain" },
          { label: "SkillGraph Lab", desc: "Practise Python, Java, SQL, DSA and technical challenges.", href: "/zilolab", icon: "flask" },
          { label: "AI Mentors", desc: "Get personalized technical guidance from AI-powered mentors.", href: "/ai-mentors", icon: "bot" },
          { label: "AI Tools", desc: "Explore intelligent tools for coding, learning and productivity.", href: "/ai-tools", icon: "zap" },
          { label: "RoleFit Exams", desc: "Evaluate your technical skills against real job-role requirements.", href: "/role-fit", icon: "target" },
          { label: "Skill Assessments", desc: "Test your technical knowledge and identify skill gaps.", href: "/assessments", icon: "list" },
          { label: "CompanySets", desc: "Prepare for placement tests with company-specific question sets.", href: "/company-sets", icon: "building" },
          { label: "Placement Readiness", desc: "Evaluate your overall readiness for placement opportunities.", href: "/placement-readiness", icon: "shield" },
        ],
      },
      {
        title: "LEARN & BUILD",
        links: [
          { label: "AI Developer Career Path", desc: "Master Python, LLMs, RAG and AI application development.", href: "/my-path?path=ai-developer", icon: "sparkles", badge: "HOT" },
          { label: "AI Engineer Career Path", desc: "Build expertise in machine learning, deep learning and AI systems.", href: "/my-path?path=ai-engineer", icon: "layers" },
          { label: "Data Science Career Path", desc: "Learn statistics, machine learning and predictive analytics.", href: "/my-path?path=data-science", icon: "chart" },
          { label: "Data Analytics Career Path", desc: "Develop skills in SQL, Python, Power BI and data visualization.", href: "/my-path?path=data-analytics", icon: "trending" },
          { label: "Python Full Stack", desc: "Build modern web applications using Python and React.", href: "/my-path?path=python-full-stack-developer", icon: "graduation" },
          { label: "Java Full Stack", desc: "Develop enterprise applications using Java and Spring Boot.", href: "/my-path?path=java-full-stack-developer", icon: "briefcase" },
          { label: "BuildAI Projects", desc: "Build real-world projects with AI-powered development assistance.", href: "/buildai-projects", icon: "rocket" },
          { label: "Agent Studio", desc: "Create, test and deploy intelligent AI agents and workflows.", href: "/agent-studio", icon: "bot", badge: "NEW" },
          { label: "SkillGraph Workspace", desc: "Manage your code, projects, learning activities and development.", href: "/ziroworkspace", icon: "hammer" },
        ],
      },
    ],
  },
  {
    key: "professionals",
    label: "SkillGraph For Professionals",
    banner: {
      title: "SkillGraph For Professionals",
      desc: "Upgrade your professional skills, validate your expertise and accelerate your career growth.",
      cta: "Explore Professional Growth",
      href: "/career-progress",
      footerCta: "Explore Professional Growth",
      footerHref: "/career-progress",
    },
    columns: [
      {
        title: "CAREER DEVELOPMENT",
        links: [
          { label: "Professional Dashboard", desc: "Manage your professional growth and development goals.", href: "/dashboard", icon: "grid" },
          { label: "Career Progress", desc: "Track your skills, achievements and career milestones.", href: "/career-progress", icon: "trending" },
          { label: "My Path", desc: "Follow a personalized roadmap for your next career move.", href: "/my-path", icon: "route" },
          { label: "Skill Passport", desc: "Showcase your verified professional skills and experience.", href: "/skill-passport", icon: "idcard" },
        ],
      },
      {
        title: "UPSKILL & ASSESS",
        links: [
          { label: "AI Mentors", desc: "Get personalized guidance across technical domains.", href: "/ai-mentors", icon: "bot" },
          { label: "SkillGraph Lab", desc: "Practise advanced coding and technical challenges.", href: "/zilolab", icon: "flask" },
          { label: "Skill Assessments", desc: "Validate your professional expertise.", href: "/assessments", icon: "list" },
          { label: "AI Tools", desc: "Improve productivity with intelligent AI-powered tools.", href: "/ai-tools", icon: "zap" },
        ],
      },
      {
        title: "ADVANCE YOUR CAREER",
        links: [
          { label: "CareerCoach Agent", desc: "Discover skill gaps and personalized career opportunities.", href: "/careerpilot/career-coach", icon: "graduation" },
          { label: "ResumeBuilder Agent", desc: "Create and optimize professional ATS-friendly resumes.", href: "/careerpilot/resume-builder", icon: "file" },
          { label: "LinkedIn Analyzer Agent", desc: "Strengthen your professional presence and LinkedIn profile.", href: "/careerpilot/linkedin-analyzer", icon: "compass" },
          { label: "MockInterview Agent", desc: "Prepare for your next career opportunity with AI interviews.", href: "/careerpilot/mock-interview", icon: "mic" },
        ],
      },
    ],
  },
  {
    key: "jobs",
    label: "SkillGraph Jobs",
    banner: {
      title: "SkillGraph Jobs",
      desc: "Find opportunities matched to your verified skills, prepare for interviews and accelerate your hiring journey.",
      cta: "Explore Matched Jobs",
      href: "/careerpilot/job-finder",
      footerCta: "Browse Matched Jobs",
      footerHref: "/careerpilot/job-finder",
    },
    columns: [
      {
        title: "FIND OPPORTUNITIES",
        links: [
          { label: "JobFinder Agent", desc: "Discover jobs matched to your skills, experience and preferences.", href: "/careerpilot/job-finder", icon: "search", badge: "NEW" },
          { label: "Matched Jobs", desc: "Explore relevant job opportunities based on your skill profile.", href: "/careerpilot/job-finder", icon: "target" },
          { label: "Trending Roles", desc: "Discover in-demand job roles and emerging career opportunities.", href: "/role-fit", icon: "trending" },
          { label: "Internships", desc: "Find internship opportunities aligned with your career path.", href: "/internship", icon: "building" },
          { label: "Application Tracker", desc: "Track your job applications from submission to final offer.", href: "/careerpilot/job-finder", icon: "list" },
        ],
      },
      {
        title: "PREPARE FOR JOBS",
        links: [
          { label: "MockInterview Agent", desc: "Practise personalized technical, HR and behavioral interviews.", href: "/careerpilot/mock-interview", icon: "mic" },
          { label: "Aptitude Practice", desc: "Prepare for company screening and aptitude examinations.", href: "/practice/aptitude", icon: "brain" },
          { label: "Skill Assessments", desc: "Evaluate your skills against job-role requirements.", href: "/assessments", icon: "list" },
          { label: "LinkedIn Analyzer Agent", desc: "Optimize your professional profile for better visibility.", href: "/careerpilot/linkedin-analyzer", icon: "compass" },
          { label: "Skill Passport", desc: "Share your verified skills and career readiness profile.", href: "/skill-passport", icon: "idcard" },
        ],
      },
      {
        title: "GET HIRED",
        links: [
          { label: "ResumeBuilder Agent", desc: "Create ATS-friendly resumes and improve existing resumes.", href: "/careerpilot/resume-builder", icon: "file" },
          { label: "CareerCoach Agent", desc: "Identify skill gaps and receive personalized career guidance.", href: "/careerpilot/career-coach", icon: "graduation" },
          { label: "Placement Readiness", desc: "Measure your readiness for interviews and job opportunities.", href: "/placement-readiness", icon: "shield" },
          { label: "Learning Plan", desc: "Build missing skills through a personalized learning roadmap.", href: "/my-path", icon: "route" },
          { label: "Career Progress", desc: "Monitor your journey towards your target job role.", href: "/career-progress", icon: "trending" },
        ],
      },
    ],
  },
  {
    key: "recruiters",
    label: "SkillGraph For Recruiters",
    banner: {
      title: "SkillGraph For Recruiters",
      desc: "Hire candidates whose skills are assessed, scored and verifiable.",
      cta: "Talk to Our Team",
      href: "/contact",
      footerCta: "Connect With Our Team",
      footerHref: "/contact",
    },
    columns: [
      {
        title: "HIRE TALENT",
        links: [
          { label: "Verified Skill Passports", desc: "Discover candidates with assessed skills and verifiable achievements.", href: "/skill-passport", icon: "idcard" },
          { label: "Candidate Discovery", desc: "Find candidates based on technical skills, role fit and readiness.", href: "/contact", icon: "search" },
          { label: "Post a Role", desc: "Publish job openings and reach relevant candidates.", href: "/contact", icon: "megaphone" },
          { label: "Candidate Assessments", desc: "Evaluate candidate competencies through structured assessments.", href: "/assessments", icon: "list" },
          { label: "Interview Management", desc: "Manage candidate interviews and hiring evaluations.", href: "/contact", icon: "users" },
        ],
      },
      {
        title: "INSIGHTS & HIRING",
        links: [
          { label: "Skill Benchmarks", desc: "Compare candidate skills and proficiency across job roles.", href: "/about", icon: "chart" },
          { label: "Assessment Method", desc: "Understand how candidate skills are evaluated and verified.", href: "/about", icon: "shield" },
          { label: "Hiring Analytics", desc: "Track candidate performance and recruitment insights.", href: "/about", icon: "trending" },
          { label: "Recruiter Plans", desc: "Explore hiring plans designed for teams of any size.", href: "/pricing", icon: "card" },
        ],
      },
    ],
  },
  { key: "universities", label: "SkillGraph For Universities", href: "/programs/universities" },
  { key: "pricing", label: "Pricing", href: "/pricing" },
];
