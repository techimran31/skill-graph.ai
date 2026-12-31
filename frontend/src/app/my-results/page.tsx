"use client";

import Link from "next/link";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, ButtonLink, Card, EmptyState, PageHeader, ProgressBar, Spinner } from "@/components/common";
import { useApi } from "@/hooks/useApi";
import { assessmentService, passportService } from "@/services";
import { formatDate, titleCase } from "@/utils";

export default function MyResultsPage() {
  const attempts = useApi(assessmentService.attempts, []);
  const assessments = useApi(assessmentService.list, []);
  const passport = useApi(passportService.mine, []);

  const assessmentMap = new Map((assessments.data ?? []).map((a) => [a.id, a]));
  const items = attempts.data ?? [];
  const avgScore = items.length
    ? Math.round(items.reduce((sum, a) => sum + a.score, 0) / items.length)
    : 0;

  function downloadReport() {
    const payload = {
      generated_at: new Date().toISOString(),
      overall_average: avgScore,
      attempts: items.map((a) => ({
        assessment: assessmentMap.get(a.assessment_id)?.title ?? `Assessment #${a.assessment_id}`,
        score: a.score,
        skill_scores: a.skill_scores,
        completed_at: a.completed_at,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "skillgraph-results-report.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="My Results"
          description="Completed examinations, assessment scores, topic-wise performance, strengths & weaknesses, and downloadable reports."
        >
          <Button variant="ghost" onClick={downloadReport} disabled={!items.length}>
            Download Report
          </Button>
          <ButtonLink href="/assessments" variant="brand">
            Take Assessment
          </ButtonLink>
        </PageHeader>

        {attempts.loading && <Spinner label="Loading examination history…" />}

        {!attempts.loading && !items.length ? (
          <EmptyState
            title="No examination results yet"
            description="Complete a Skill Assessment or RoleFit Exam to see your scorecards and analytics here."
            action={<ButtonLink href="/assessments" variant="brand">Start an Assessment</ButtonLink>}
          />
        ) : (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <Card>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Completed Exams</p>
                <p className="mt-1 text-3xl font-semibold tabular-nums">{items.length}</p>
              </Card>
              <Card>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Average Accuracy</p>
                <p className="mt-1 text-3xl font-semibold tabular-nums text-violet-700">{avgScore}%</p>
                <ProgressBar value={avgScore} className="mt-2" />
              </Card>
              <Card>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Verified Strengths</p>
                <p className="mt-1 text-sm font-medium text-slate-700">
                  {passport.data?.strengths.length ? passport.data.strengths.map(titleCase).join(", ") : "Keep practicing"}
                </p>
              </Card>
            </div>

            <div className="grid gap-5 lg:grid-cols-[1.4fr_0.6fr]">
              <Card>
                <h2 className="text-lg font-semibold">Previous Attempts</h2>
                <div className="mt-3 space-y-2.5">
                  {items.map((attempt) => {
                    const meta = assessmentMap.get(attempt.assessment_id);
                    return (
                      <Link
                        key={attempt.id}
                        href={`/assessments/${attempt.assessment_id}/result/${attempt.id}`}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-3.5 transition hover:border-violet-200 hover:bg-violet-50/30"
                      >
                        <div>
                          <p className="font-semibold text-slate-900">
                            {meta?.title ?? `Assessment #${attempt.assessment_id}`}
                          </p>
                          <p className="text-xs text-slate-500">
                            {meta ? `${titleCase(meta.type)} · ${meta.duration_minutes} min · ` : ""}
                            {formatDate(attempt.completed_at)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge tone={attempt.score >= 70 ? "success" : attempt.score >= 45 ? "warn" : "danger"}>
                            {Math.round(attempt.score)}%
                          </Badge>
                          <span className="text-xs font-semibold text-violet-700">View →</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </Card>

              <Card>
                <h2 className="text-lg font-semibold">Strengths &amp; Weaknesses</h2>
                <div className="mt-3 space-y-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Strengths</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {(passport.data?.strengths ?? []).length ? (
                        passport.data!.strengths.map((s) => <Badge key={s} tone="success">{titleCase(s)}</Badge>)
                      ) : (
                        <span className="text-xs text-slate-500">None yet</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-rose-700">Areas to Improve</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {(passport.data?.gaps ?? []).length ? (
                        passport.data!.gaps.map((g) => <Badge key={g} tone="danger">{titleCase(g)}</Badge>)
                      ) : (
                        <span className="text-xs text-slate-500">No major gaps</span>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}
      </div>
    </Protected>
  );
}
