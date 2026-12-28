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
