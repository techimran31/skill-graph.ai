"use client";

import { useState } from "react";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, ButtonLink, Card, EmptyState, ErrorNote, PageHeader, ProgressBar, SectionHeading, Spinner } from "@/components/common";
import { useApi } from "@/hooks/useApi";
import { learningService } from "@/services";
import { titleCase } from "@/utils";

export default function ZiroLearnPage() {
  const recommendations = useApi(learningService.recommendations, []);
  const courses = useApi(() => learningService.courses(), []);
  const enrollments = useApi(learningService.enrollments, []);
  const [filter, setFilter] = useState<string>("all");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const enrolledIds = new Set((enrollments.data ?? []).map((e) => e.course_id));

  async function enroll(courseId: number) {
    setBusyId(courseId);
    setError(null);
    try {
      await learningService.enroll(courseId);
      await enrollments.refetch();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not enroll");
    } finally {
      setBusyId(null);
    }
  }

  async function bumpProgress(enrollmentId: number, progress: number) {
    setBusyId(enrollmentId);
    try {
      await learningService.updateProgress(enrollmentId, progress);
      await enrollments.refetch();
    } finally {
      setBusyId(null);
    }
  }

  const kinds = ["all", "course", "practice", "project"];
  const filtered = (courses.data ?? []).filter((c) => filter === "all" || c.kind === filter);

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="SkillGraph Learn"
          description="Courses, drills and portfolio projects ranked by the exact skills holding your role fit back."
        >
          <ButtonLink href="/role-fit" variant="ghost">Review gaps</ButtonLink>
        </PageHeader>

        {error && <div className="mb-4"><ErrorNote message={error} /></div>}

        <SectionHeading
          eyebrow="Personalised plan"
          title="Your top recommendations"
          description="Priority 1 is the highest weighted gap for your target role."
        />
        {recommendations.loading ? (
          <Spinner />
        ) : recommendations.data?.length ? (
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            {recommendations.data.map((course) => (
              <Card key={course.id} className="flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <Badge tone="brand">Priority {course.priority}</Badge>
                  <span className="text-[11px] uppercase tracking-wide text-slate-400">{titleCase(course.kind)}</span>
                </div>
                <p className="mt-2.5 font-semibold leading-6">{course.title}</p>
                <p className="mt-1 text-xs text-[var(--color-muted)]">
                  {titleCase(course.skill)} · {course.level} · {course.duration_hours}h
                </p>
                <p className="mt-2 flex-1 text-sm leading-6 text-[var(--color-muted)]">{course.reason}</p>
                <div className="mt-4">
                  {enrolledIds.has(course.id) ? (
                    <Badge tone="success">Enrolled</Badge>
                  ) : (
                    <Button
                      variant="brand"
                      size="sm"
                      onClick={() => enroll(course.id)}
                      disabled={busyId === course.id}
                    >
                      {busyId === course.id ? "Enrolling…" : "Add to plan"}
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            title="Take an assessment first"
            description="Recommendations appear once we know your skill baseline and target role."
            action={<ButtonLink href="/assessments" variant="brand">Start assessing</ButtonLink>}
          />
        )}

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <SectionHeading eyebrow="Catalog" title="All learning resources" />
            <div className="mt-3 flex flex-wrap gap-1.5">
              {kinds.map((kind) => (
                <button
                  key={kind}
                  onClick={() => setFilter(kind)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    filter === kind
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-[var(--color-line)] bg-white text-slate-600"
                  }`}
                >
                  {titleCase(kind)}
                </button>
              ))}
            </div>
            {courses.loading ? (
              <Spinner />
            ) : (
              <ul className="mt-4 space-y-2.5">
                {filtered.map((course) => (
                  <li key={course.id} className="card flex items-center justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{course.title}</p>
                      <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                        {titleCase(course.skill)} · {course.level} · {course.duration_hours}h · {titleCase(course.kind)}
                      </p>
                    </div>
                    {enrolledIds.has(course.id) ? (
                      <Badge tone="success">Enrolled</Badge>
                    ) : (
                      <Button variant="ghost" size="sm" onClick={() => enroll(course.id)} disabled={busyId === course.id}>
                        Enroll
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <SectionHeading eyebrow="Progress" title="My courses" />
            {enrollments.loading ? (
              <Spinner />
            ) : enrollments.data?.length ? (
              <ul className="mt-4 space-y-3">
                {enrollments.data.map((enrollment) => (
                  <Card key={enrollment.id}>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium">{enrollment.course.title}</p>
                      <Badge tone={enrollment.status === "completed" ? "success" : "neutral"}>
                        {enrollment.progress}%
                      </Badge>
                    </div>
                    <ProgressBar value={enrollment.progress} className="mt-2.5" />
                    <div className="mt-3 flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={busyId === enrollment.id || enrollment.progress >= 100}
                        onClick={() => bumpProgress(enrollment.id, Math.min(enrollment.progress + 25, 100))}
                      >
                        +25%
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={busyId === enrollment.id || enrollment.progress >= 100}
                        onClick={() => bumpProgress(enrollment.id, 100)}
                      >
                        Mark complete
                      </Button>
                    </div>
                  </Card>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-[var(--color-muted)]">Nothing enrolled yet.</p>
            )}
            <div className="card mt-4 bg-[var(--color-ink)] p-5 text-white">
              <p className="text-sm font-semibold">How progress affects scores</p>
              <p className="mt-1.5 text-xs leading-5 text-slate-300">
                Completing a course lifts that skill to at least 55 and adds +5 (capped at 92), immediately
                recalculating your role fit and passport.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Protected>
  );
}
