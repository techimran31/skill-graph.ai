export type Plan = "free" | "pro" | "premium";

export interface Profile {
  phone?: string | null;
  college?: string | null;
  degree?: string | null;
  graduation_year?: number | null;
  location?: string | null;
  bio?: string | null;
  linkedin_url?: string | null;
  github_url?: string | null;
  resume_text?: string | null;
  self_reported_skills: string[];
  passport_slug?: string | null;
}

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: "student" | "admin";
  plan: Plan;
  target_role_id: number | null;
  created_at: string;
  profile: Profile | null;
}

export interface CareerRole {
  id: number;
  slug: string;
  title: string;
  description: string;
  required_skills: Record<string, { level: number; weight: number }>;
  avg_salary: string | null;
}

export interface Question {
  id: number;
  kind: "mcq" | "coding" | "text";
  prompt: string;
  skill: string;
  difficulty: string;
  options: string[] | null;
  starter_code: string | null;
  function_name: string | null;
  test_cases: { input: unknown[]; expected: unknown }[] | null;
}

export interface Assessment {
  id: number;
  title: string;
  type: "technical" | "aptitude" | "coding" | "communication";
  description: string;
  duration_minutes: number;
  role_slug: string | null;
  questions?: Question[];
}

export interface Attempt {
  id: number;
  assessment_id: number;
  score: number;
  skill_scores: Record<string, number>;
  feedback: {
    per_question?: Record<
      string,
      { question: string; score: number; explanation?: string; results?: { ok: boolean }[]; missing_keywords?: string[] }
    >;
    summary?: string;
    answered?: number;
    total_questions?: number;
  };
  completed_at: string;
}

export interface SkillScore {
  skill: string;
  score: number;
  source: string;
  updated_at: string;
}

export interface SkillGap {
  skill: string;
  current: number;
  required: number;
  gap: number;
  weight: number;
}

export interface RoleFit {
  role_slug: string;
  role_title: string;
  fit_score: number;
  readiness: string;
  matched_skills: string[];
  gaps: SkillGap[];
  strengths: string[];
}

export interface Course {
  id: number;
  title: string;
  skill: string;
  level: "beginner" | "intermediate" | "advanced";
  kind: "course" | "practice" | "project";
  provider: string;
  url: string | null;
  duration_hours: number;
  description: string;
  reason?: string;
  priority?: number;
}

export interface Enrollment {
  id: number;
  course_id: number;
  progress: number;
  status: string;
  enrolled_at: string;
  course: Course;
}

export interface PassportSkill {
  skill: string;
  score: number;
  status: "strong" | "developing" | "gap";
  source: string;
}

export interface Passport {
  slug: string;
  name: string;
  headline: string;
  generated_at: string;
  target_role: string | null;
  readiness_score: number;
  readiness_label: string;
  overall_score: number;
  skills: PassportSkill[];
  assessments_completed: number;
  learning_hours: number;
  strengths: string[];
  gaps: string[];
  recommendations: string[];
}

export interface Job {
  id: number;
  title: string;
  company: string;
  location: string;
  job_type: string;
  role_slug: string;
  required_skills: string[];
  salary: string | null;
  description: string;
  apply_url: string | null;
  posted_at: string;
  match_score?: number;
  missing_skills?: string[];
}

export interface Application {
  id: number;
  job_id: number;
  status: string;
  match_score: number;
  auto_applied: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
  job: Job;
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  link: string | null;
  is_read: boolean;
  created_at: string;
}

export interface AgentMessage {
  id: number;
  agent_key: string;
  sender: "user" | "agent";
  content: string;
  created_at: string;
}

export interface Payment {
  id: number;
  plan: Plan;
  amount: number;
  currency: string;
  status: string;
  provider_ref: string;
  created_at: string;
}
