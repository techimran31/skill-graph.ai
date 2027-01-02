import { request, setToken } from "@/services/api";
import type { Attempt, Profile, User } from "@/types";

export const authService = {
  register: (payload: { email: string; password: string; full_name: string }) =>
    request<{ access_token: string; user: User }>("/auth/register", {
      method: "POST",
      body: payload,
      auth: false,
    }),
  login: (payload: { email: string; password: string }) =>
    request<{ access_token: string; user: User }>("/auth/login", {
      method: "POST",
      body: payload,
      auth: false,
    }),
  me: () => request<User>("/users/me"),
  updateProfile: (payload: Partial<Profile> & { full_name?: string }) =>
    request<User>("/users/me/profile", { method: "PATCH", body: payload }),
  selectRole: (role_id: number) => request<User>("/users/me/role", { method: "POST", body: { role_id } }),
  analyzeResume: (resume_text: string) =>
    request<{ skills: string[]; resume_score: number; tips: string[]; word_count: number }>(
      "/users/me/resume",
      { method: "POST", body: { resume_text } },
    ),
  logout: async () => setToken(null),
};

export const assessmentService = {
  list: () => request<import("@/types").Assessment[]>("/assessments"),
  get: (id: number) => request<import("@/types").Assessment>(`/assessments/${id}`),
  submit: (id: number, answers: Record<string, string>) =>
    request<Attempt>(`/assessments/${id}/submit`, { method: "POST", body: { answers } }),
  attempts: () => request<Attempt[]>("/assessments/attempts/mine"),
  attempt: (id: number) => request<Attempt>(`/assessments/attempts/${id}`),
};

export const skillService = {
  list: () => request<import("@/types").SkillScore[]>("/skills"),
  taxonomy: () => request<Record<string, string[]>>("/skills/taxonomy", { auth: false }),
};

export const roleFitService = {
  roles: () => request<import("@/types").CareerRole[]>("/role-fit/roles", { auth: false }),
  mine: (roleId?: number) =>
    request<import("@/types").RoleFit>(`/role-fit${roleId ? `?role_id=${roleId}` : ""}`),
  compare: () => request<import("@/types").RoleFit[]>("/role-fit/compare"),
};

export const learningService = {
  courses: (params?: { skill?: string; kind?: string }) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return request<import("@/types").Course[]>(`/learning/courses${qs ? `?${qs}` : ""}`, { auth: false });
  },
  recommendations: () => request<import("@/types").Course[]>("/learning/recommendations"),
  enroll: (courseId: number) =>
    request<import("@/types").Enrollment>(`/learning/enroll/${courseId}`, { method: "POST" }),
  enrollments: () => request<import("@/types").Enrollment[]>("/learning/enrollments"),
  updateProgress: (enrollmentId: number, progress: number) =>
    request<import("@/types").Enrollment>(`/learning/enrollments/${enrollmentId}`, {
      method: "PATCH",
      body: { progress },
    }),
};

export const passportService = {
  mine: () => request<import("@/types").Passport>("/passport"),
  share: () => request<{ slug: string; url: string }>("/passport/share", { method: "POST" }),
  public: (slug: string) =>
    request<import("@/types").Passport>(`/passport/public/${slug}`, { auth: false }),
};

export const jobService = {
  list: (params?: { role_slug?: string; job_type?: string; q?: string }) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return request<import("@/types").Job[]>(`/jobs${qs ? `?${qs}` : ""}`, { auth: false });
  },
  matches: () => request<import("@/types").Job[]>("/jobs/matches"),
  detail: (id: number) => request<import("@/types").Job>(`/jobs/${id}`),
};

export const applicationService = {
  list: () => request<import("@/types").Application[]>("/applications"),
  create: (job_id: number, notes?: string) =>
    request<import("@/types").Application>("/applications", { method: "POST", body: { job_id, notes } }),
  update: (id: number, status: string, notes?: string) =>
    request<import("@/types").Application>(`/applications/${id}`, {
      method: "PATCH",
      body: { status, notes },
    }),
  remove: (id: number) => request<void>(`/applications/${id}`, { method: "DELETE" }),
  autoApply: (min_match = 70) =>
    request<import("@/types").Application[]>(`/applications/auto-apply?min_match=${min_match}`, {
      method: "POST",
    }),
};

export const agentService = {
  list: () => request<{ key: string; name: string; role: string }[]>("/agents"),
  history: (key: string) => request<import("@/types").AgentMessage[]>(`/agents/${key}/messages`),
  chat: (key: string, message: string) =>
    request<{ agent_key: string; reply: string }>(`/agents/${key}/chat`, {
      method: "POST",
      body: { message },
    }),
};

export const notificationService = {
  list: () => request<import("@/types").Notification[]>("/notifications"),
  markRead: (id: number) =>
    request<import("@/types").Notification>(`/notifications/${id}/read`, { method: "POST" }),
  markAllRead: () => request<{ ok: boolean }>("/notifications/read-all", { method: "POST" }),
};

export const paymentService = {
  plans: () => request<Record<string, { price: number; label: string }>>("/payments/plans", { auth: false }),
  checkout: (plan: string) =>
    request<import("@/types").Payment>("/payments/checkout", { method: "POST", body: { plan } }),
  history: () => request<import("@/types").Payment[]>("/payments/history"),
};

export const pointsService = {
  get: () =>
    request<{
      balance: number;
      lifetime: number;
      today: number;
      week: number;
      tier: { key: string; label: string; min: number };
      next_tier: { key: string; label: string; min: number } | null;
      next_tier_at: number | null;
      points_to_next_tier: number;
      tier_progress: number;
      discipline_days: number;
      has_skill_data: boolean;
      earn_methods: { key: string; label: string; desc: string; points: string; href: string }[];
      recent: { when: string; points: number; source: string }[];
    }>("/points"),
};

export const coachService = {
  today: () =>
    request<{
      completed: number;
      total: number;
      tasks: { id: string; label: string; hint: string; href: string; done: boolean }[];
      summary: string;
      last_48h: string;
      role_title: string | null;
      readiness: number;
      generated_at: string;
    }>("/agents/daily-plan"),
};

export const accountService = {
  changePassword: (current_password: string, new_password: string) =>
    request<{ ok: boolean; message: string }>("/users/me/password", {
      method: "POST",
      body: { current_password, new_password },
    }),
};

export const contactService = {
  send: (payload: { name: string; email: string; subject: string; message: string }) =>
    request<{ ok: boolean; message: string }>("/contact", { method: "POST", body: payload, auth: false }),
};

export const codingService = {
  run: (code: string, questionId?: number) =>
    request<{
      passed: number;
      total: number;
      results: { ok: boolean; got?: unknown; expected?: unknown; error?: string }[];
      stdout: string;
      stderr: string;
    }>("/coding/run", { method: "POST", body: { language: "python", code, question_id: questionId } }),
};

export interface CareerPathModule {
  key: string;
  level: string;
  title: string;
  duration: string;
  exercise: string;
  completed: boolean;
}

export interface CareerPathItem {
  slug: string;
  title: string;
  tagline: string;
  overview: string;
  estimated_duration: string;
  salary_range: string;
  skills: string[];
  job_roles: string[];
  modules: CareerPathModule[];
  projects: string[];
  role_id: number | null;
  is_selected: boolean;
  completed_modules: number;
  total_modules: number;
  progress_pct: number;
}

export interface UserProjectItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  difficulty: string;
  role_slug: string;
  description: string;
  tech_stack: string[];
  github_url: string | null;
  published: boolean;
  progress: number;
  tasks: { id: string; title: string; done: boolean }[];
  notes: string;
  created_at: string;
}

export interface CustomAgentItem {
  id: number;
  name: string;
  role: string;
  objective: string;
  instructions: string;
  model: string;
  workflow_type: string;
  tools: string[];
  memory_enabled: boolean;
  eval_score: number;
  runs_count: number;
  created_at: string;
}

export const ecosystemService = {
  careerPaths: () =>
    request<{ selected_slug: string | null; paths: CareerPathItem[] }>("/ecosystem/career-paths"),
  selectCareerPath: (slug: string) =>
    request<{ ok: boolean; selected_slug: string; role_id: number; title: string }>(
      `/ecosystem/career-paths/${slug}/select`,
      { method: "POST" },
    ),
  togglePathModule: (slug: string, moduleKey: string) =>
    request<{ ok: boolean; module_key: string; completed: boolean }>(
      `/ecosystem/career-paths/${slug}/modules/${moduleKey}/toggle`,
      { method: "POST" },
    ),
  referrals: () =>
    request<{
      referral_code: string;
      referral_link: string;
      cap_inr: number;
      reward_per_conversion_inr: number;
      total_earned_inr: number;
      remaining_inr: number;
      invited_count: number;
      converted_count: number;
      referrals: {
        id: number;
        referred_name: string;
        referred_email: string;
        status: string;
        reward_amount: number;
        created_at: string;
      }[];
      rules: string[];
    }>("/ecosystem/referrals"),
  inviteReferral: (payload: { referred_name: string; referred_email: string }) =>
    request<{ id: number; referred_name: string; referred_email: string; status: string }>(
      "/ecosystem/referrals",
      { method: "POST", body: payload },
    ),
  projects: () => request<UserProjectItem[]>("/ecosystem/projects"),
  createProject: (payload: {
    title: string;
    category: string;
    difficulty: string;
    role_slug: string;
    description: string;
    tech_stack: string[];
    tasks?: { id: string; title: string; done: boolean }[];
  }) => request<UserProjectItem>("/ecosystem/projects", { method: "POST", body: payload }),
  updateProject: (
    id: number,
    payload: {
      tasks?: { id: string; title: string; done: boolean }[];
      github_url?: string;
      published?: boolean;
      notes?: string;
    },
  ) => request<UserProjectItem>(`/ecosystem/projects/${id}`, { method: "PATCH", body: payload }),
  customAgents: () => request<CustomAgentItem[]>("/ecosystem/custom-agents"),
  createCustomAgent: (payload: {
    name: string;
    role: string;
    objective: string;
    instructions: string;
    model: string;
    workflow_type: string;
    tools: string[];
    memory_enabled: boolean;
  }) => request<CustomAgentItem>("/ecosystem/custom-agents", { method: "POST", body: payload }),
  testCustomAgent: (id: number, prompt: string) =>
    request<{ reply: string; runs_count: number; eval_score: number; latency_ms: number }>(
      `/ecosystem/custom-agents/${id}/test`,
      { method: "POST", body: { prompt } },
    ),
  deleteCustomAgent: (id: number) =>
    request<void>(`/ecosystem/custom-agents/${id}`, { method: "DELETE" }),
  runAiTool: (tool: string, input_text: string, context = "") =>
    request<{ tool: string; output: string }>("/ecosystem/ai-tools/run", {
      method: "POST",
      body: { tool, input_text, context },
    }),
  latestLinkedin: () =>
    request<{
      id: number;
      headline: string;
      about: string;
      skills: string[];
      experience_years: number;
      score: number;
      feedback: {
        completeness: number;
        missing_keywords: string[];
        optimized_headlines: string[];
        improved_about: string;
        recommendations: string[];
      };
      created_at: string;
    } | null>("/ecosystem/linkedin"),
  analyzeLinkedin: (payload: {
    headline: string;
    about: string;
    skills: string[];
    experience_years: number;
  }) =>
    request<{
      id: number;
      score: number;
      feedback: {
        completeness: number;
        missing_keywords: string[];
        optimized_headlines: string[];
        improved_about: string;
        recommendations: string[];
      };
      created_at: string;
    }>("/ecosystem/linkedin/analyze", { method: "POST", body: payload }),
  placementReadiness: () =>
    request<{
      overall_score: number;
      status: string;
      dimensions: { key: string; label: string; score: number; href: string }[];
      recommendations: string[];
    }>("/ecosystem/placement-readiness"),
  leaderboard: () =>
    request<{
      leaderboard: { rank: number; name: string; path: string; points: number; streak: number; is_me?: boolean }[];
      achievements: { key: string; title: string; desc: string; unlocked: boolean }[];
    }>("/ecosystem/leaderboard"),
  mentorCurriculum: () =>
    request<{
      languages: { code: string; label: string; bcp47: string }[];
      mentors: Record<
        string,
        {
          key: string;
          name: string;
          person_name: string;
          specialization: string;
          day_plan: { day: number; title: string; topics: string[]; objective: string }[];
        }
      >;
    }>("/ecosystem/mentor-curriculum"),
  mentorSessions: () =>
    request<
      {
        id: number;
        mentor_key: string;
        mentor_name: string;
        duration_seconds: number;
        topics: string[];
        summary: string;
        feedback: string;
        next_steps: { label: string; href: string }[];
        transcript: { speaker: "mentor" | "student"; text: string; timestamp: string }[];
        created_at: string;
      }[]
    >("/ecosystem/mentor-sessions"),
  startMentorSession: (
    mentor_key: string,
    day = 1,
    language = "English",
    topic_id?: string,
    stage = "concept",
    gender?: "male" | "female",
  ) =>
    request<{
      mentor: {
        key: string;
        name: string;
        person_name: string;
        gender?: "male" | "female";
        voice_identity?: string;
        specialization: string;
        day_plan?: { day: number; title: string; topics: string[]; objective: string }[];
      };
      day: { day: number; title: string; topics: string[]; objective: string };
      language: string;
      context: {
        name: string;
        career_path: string;
        career_slug?: string;
        has_selected_path?: boolean;
        readiness: number;
        gaps: string[];
        skills_summary: string;
        completed_modules: number;
        recent_scores: number[];
        last_session_topic: string | null;
      };
      greeting: string;
      lesson?: Record<string, unknown>;
      whiteboard?: Record<string, unknown>;
    }>("/ecosystem/mentor-sessions/start", {
      method: "POST",
      body: { mentor_key, day, language, topic_id, stage, gender },
    }),
  mentorTurn: (
    mentor_key: string,
    message: string,
    history: { speaker: "mentor" | "student"; text: string; timestamp: string }[],
    day = 1,
    language = "English",
    topic_id?: string,
    stage = "concept",
    gender?: "male" | "female",
  ) =>
    request<{
      reply: string;
      expression: string;
      mentor_name: string;
      gender?: "male" | "female";
      day: number;
      language: string;
      stage?: string;
      whiteboard?: Record<string, unknown>;
    }>(`/ecosystem/mentor-sessions/${mentor_key}/turn`, {
      method: "POST",
      body: { message, history, day, language, topic_id, stage, gender },
    }),
  endMentorSession: (payload: {
    mentor_key: string;
    duration_seconds: number;
    transcript: { speaker: "mentor" | "student"; text: string; timestamp: string }[];
    day?: number;
    language?: string;
    topic_id?: string;
    gender?: "male" | "female";
  }) =>
    request<{
      id: number;
      mentor_key: string;
      mentor_name: string;
      duration_seconds: number;
      topics: string[];
      summary: string;
      feedback: string;
      next_steps: { label: string; href: string }[];
      transcript: { speaker: "mentor" | "student"; text: string; timestamp: string }[];
      created_at: string;
    }>("/ecosystem/mentor-sessions/end", { method: "POST", body: payload }),
  mentorSyllabus: (mentorKey: string) =>
    request<{
      mentor_key: string;
      career_path: string;
      career_slug: string;
      has_selected_path: boolean;
      current_level: string;
      current_topic: {
        topic_id: string;
        title: string;
        level: number;
        level_label: string;
        subtopics: string[];
        estimated_mins: number;
        language_tag: string;
        module_key: string;
        module_title: string;
        teaching_completed: boolean;
        exercises_attempted: number;
        exercises_completed: boolean;
        assessment_score: number | null;
        assessment_passed: boolean;
        completed: boolean;
        last_stage: string;
        learning_seconds: number;
      } | null;
      total_modules: number;
      completed_modules: number;
      total_topics: number;
      completed_topics: number;
      pending_topics_count: number;
      completion_pct: number;
      learning_hours: number;
      learning_minutes: number;
      avg_accuracy_pct: number | null;
      avg_solve_seconds: number | null;
      avg_assessment_score: number | null;
      weak_topics: { topic_id: string; title: string; score: number }[];
      recommended_next: { topic_id: string; title: string; level_label: string; module_title: string }[];
      modules: {
        module_key: string;
        title: string;
        level: string;
        completed: boolean;
        completed_topics: number;
        total_topics: number;
        progress_pct: number;
        topics: {
          topic_id: string;
          title: string;
          level: number;
          level_label: string;
          subtopics: string[];
          estimated_mins: number;
          language_tag: string;
          module_key: string;
          module_title: string;
          teaching_completed: boolean;
          exercises_attempted: number;
          exercises_completed: boolean;
          assessment_score: number | null;
          assessment_passed: boolean;
          completed: boolean;
          last_stage: string;
          learning_seconds: number;
        }[];
      }[];
    }>(`/ecosystem/mentor-syllabus/${mentorKey}`),
  mentorTopicLesson: (mentorKey: string, topicId: string, stage = "concept") =>
    request<{
      lesson: Record<string, unknown>;
      whiteboard: Record<string, unknown>;
      progress: {
        teaching_completed: boolean;
        exercises_attempted: number;
        exercises_completed: boolean;
        assessment_score: number | null;
        assessment_passed: boolean;
        completed: boolean;
        last_stage: string;
        learning_seconds: number;
      };
    }>(`/ecosystem/mentor-topics/${mentorKey}/${topicId}/lesson?stage=${encodeURIComponent(stage)}`),
  updateMentorTopicStage: (
    mentorKey: string,
    topicId: string,
    payload: { stage: string; teaching_completed?: boolean; learning_seconds?: number },
  ) =>
    request<{
      topic_id: string;
      last_stage: string;
      teaching_completed: boolean;
      exercises_completed: boolean;
      assessment_passed: boolean;
      completed: boolean;
    }>(`/ecosystem/mentor-topics/${mentorKey}/${topicId}/stage`, { method: "POST", body: payload }),
  submitMentorTopicExercise: (
    mentorKey: string,
    topicId: string,
    payload: { submission?: string; selected_option?: number; problem_index?: number; solve_seconds?: number },
  ) =>
    request<{
      passed: boolean;
      score: number;
      accuracy_pct: number;
      solve_seconds: number;
      feedback: string;
      rubric?: { label: string; score: number }[];
      exercises_attempted: number;
      exercises_completed: boolean;
      topic_completed: boolean;
    }>(`/ecosystem/mentor-topics/${mentorKey}/${topicId}/exercise`, { method: "POST", body: payload }),
  assessMentorTopic: (mentorKey: string, topicId: string, answers: number[]) =>
    request<{
      score: number;
      passed: boolean;
      correct_count: number;
      total_questions: number;
      summary: string;
      details: {
        id: string;
        question: string;
        chosen_index: number;
        correct_index: number;
        is_correct: boolean;
        explanation: string;
      }[];
      teaching_completed: boolean;
      exercises_completed: boolean;
      assessment_passed: boolean;
      topic_completed: boolean;
    }>(`/ecosystem/mentor-topics/${mentorKey}/${topicId}/assess`, { method: "POST", body: { answers } }),
};
