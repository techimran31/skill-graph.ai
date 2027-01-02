"use client";

import Link from "next/link";
import { Badge, Button, Card, ProgressBar } from "@/components/common";
import type { MentorKey } from "./MentorAvatar";

export interface SyllabusData {
  mentor_key: string;
  career_path: string;
  career_slug: string;
  has_selected_path: boolean;
  current_level: string;
  current_topic: {
    topic_id: string;
    title: string;
    level_label: string;
    module_title: string;
    last_stage: string;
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
      teaching_completed: boolean;
      exercises_attempted: number;
      exercises_completed: boolean;
      assessment_score: number | null;
      assessment_passed: boolean;
      completed: boolean;
      last_stage: string;
    }[];
  }[];
}

export function MentorProgressDashboard({
  syllabus,
  mentorTitle,
  onStartTopic,
}: {
  syllabus: SyllabusData;
  mentorTitle: string;
  onStartTopic: (mentorKey: MentorKey, topicId: string, stage?: string) => void;
}) {
  const mKey = syllabus.mentor_key as MentorKey;

  return (
    <div className="space-y-5">
      {/* Summary KPI Row */}
      <Card className="border-violet-200 bg-gradient-to-br from-violet-50/60 via-white to-sky-50/40">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-slate-900">
                {mentorTitle} · Syllabus &amp; Progress Dashboard
              </h3>
              <Badge tone={syllabus.has_selected_path ? "success" : "warn"}>
                {syllabus.career_path}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Current Level: <strong className="text-slate-900">{syllabus.current_level}</strong>
              {syllabus.current_topic ? ` · Next Topic: ${syllabus.current_topic.title}` : ""}
            </p>
            {!syllabus.has_selected_path && (
              <p className="mt-1 text-xs text-amber-700">
                Using default AI Developer roadmap.{" "}
                <Link href="/my-path" className="font-semibold underline">
                  Select your primary career path in My Path →
                </Link>
              </p>
            )}
          </div>
          {syllabus.current_topic && (
            <Button
              size="sm"
              variant="brand"
              onClick={() =>
                onStartTopic(mKey, syllabus.current_topic!.topic_id, syllabus.current_topic!.last_stage)
              }
            >
              Resume: {syllabus.current_topic.title.slice(0, 28)}…
            </Button>
          )}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Modules</p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {syllabus.completed_modules}/{syllabus.total_modules}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Topics Completed</p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {syllabus.completed_topics}/{syllabus.total_topics} ({syllabus.completion_pct}%)
            </p>
            <div className="mt-1.5">
              <ProgressBar value={syllabus.completion_pct} />
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Learning Time</p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {syllabus.learning_hours >= 1
                ? `${syllabus.learning_hours} hrs`
                : `${syllabus.learning_minutes} mins`}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Practice Performance</p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {syllabus.avg_accuracy_pct !== null ? `${syllabus.avg_accuracy_pct}% acc` : "No attempts"}
            </p>
            {syllabus.avg_solve_seconds !== null && (
              <p className="text-[11px] text-slate-500">Avg speed: {syllabus.avg_solve_seconds}s</p>
            )}
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Assessment Avg</p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {syllabus.avg_assessment_score !== null ? `${syllabus.avg_assessment_score}%` : "Pending"}
            </p>
          </div>
        </div>

        {(syllabus.weak_topics.length > 0 || syllabus.recommended_next.length > 0) && (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                Recommended Next Lessons ({syllabus.pending_topics_count} pending)
              </p>
              <div className="mt-2 space-y-1.5">
                {syllabus.recommended_next.map((rec) => (
                  <div key={rec.topic_id} className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-medium text-slate-800">{rec.title}</span>
                    <button
                      type="button"
                      onClick={() => onStartTopic(mKey, rec.topic_id)}
                      className="shrink-0 font-semibold text-violet-700 hover:underline"
                    >
                      Start →
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                Weak Topics to Reinforce
              </p>
              {syllabus.weak_topics.length ? (
                <div className="mt-2 space-y-1.5">
                  {syllabus.weak_topics.map((w) => (
                    <div key={w.topic_id} className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate text-rose-700">{w.title} ({w.score}%)</span>
                      <button
                        type="button"
                        onClick={() => onStartTopic(mKey, w.topic_id)}
                        className="shrink-0 font-semibold text-rose-700 hover:underline"
                      >
                        Practice →
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs text-slate-500">
                  No weak topics flagged yet—complete exercises and assessments to track mastery.
                </p>
              )}
            </div>
          </div>
        )}
      </Card>

      {/* Hierarchical Syllabus: Modules -> Topics -> Subtopics */}
      <div className="space-y-3">
        {syllabus.modules.map((mod) => (
          <Card key={mod.module_key}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-sm font-semibold text-slate-900">{mod.title}</h4>
                  <Badge tone="neutral">{mod.level}</Badge>
                  {mod.completed && <Badge tone="success">Module Complete</Badge>}
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  {mod.completed_topics}/{mod.total_topics} topics completed ({mod.progress_pct}%)
                </p>
              </div>
              <div className="w-32">
                <ProgressBar value={mod.progress_pct} />
              </div>
            </div>

            <div className="mt-3 space-y-2">
              {mod.topics.map((t) => (
                <div
                  key={t.topic_id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-slate-900">{t.title}</span>
                      <Badge tone={t.completed ? "success" : t.teaching_completed ? "brand" : "neutral"}>
                        {t.completed ? "Completed" : t.teaching_completed ? "In Progress" : "Pending"}
                      </Badge>
                      <span className="text-[11px] text-slate-500">~{t.estimated_mins}m</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-600">
                      Subtopics: {t.subtopics.join(" · ")}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-2 text-[10.5px] text-slate-500">
                      <span>Teach: {t.teaching_completed ? "✓" : "○"}</span>
                      <span>Practice: {t.exercises_completed ? "✓" : `${t.exercises_attempted} tries`}</span>
                      <span>
                        Assessment:{" "}
                        {t.assessment_score !== null ? `${t.assessment_score}%` : "Not taken"}
                      </span>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant={t.completed ? "ghost" : "brand"}
                    onClick={() => onStartTopic(mKey, t.topic_id, t.last_stage)}
                  >
                    {t.completed ? "Revisit Lesson" : t.teaching_completed ? "Resume Topic" : "Teach Topic"}
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
