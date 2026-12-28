"use client";

import Link from "next/link";
import { Protected } from "@/components/common/Protected";
import { Badge, ButtonLink, Card, ErrorNote, PageHeader, Spinner } from "@/components/common";
import { useApi } from "@/hooks/useApi";
import { assessmentService } from "@/services";
import { formatDate, titleCase } from "@/utils";

const typeTone = {
  technical: "brand",
  aptitude: "neutral",
  coding: "dark",
  communication: "success",
} as const;

export default function AssessmentsPage() {
  const assessments = useApi(assessmentService.list, []);
  const attempts = useApi(assessmentService.attempts, []);

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="Assessments"
          description="Four evaluation tracks feed your Skill Passport. Each attempt updates your live skill scores."
        >
          <ButtonLink href="/role-fit" variant="ghost">
            Compare roles
          </ButtonLink>
        </PageHeader>

        {assessments.loading && <Spinner />}
        {assessments.error && <ErrorNote message={assessments.error} />}

        <div className="grid gap-4 sm:grid-cols-2">
          {(assessments.data ?? []).map((a) => {
            const best = Math.max(
              0,
              ...(attempts.data ?? []).filter((x) => x.assessment_id === a.id).map((x) => x.score),
            );
            return (
              <Card key={a.id} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Badge tone={typeTone[a.type] ?? "neutral"}>{titleCase(a.type)}</Badge>
                      <h2 className="mt-2 text-lg font-semibold">{a.title}</h2>
                    </div>
                    {best > 0 && (
                      <span className="rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700">
                        Best {Math.round(best)}%
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm leading-6 text-[var(--color-muted)]">{a.description}</p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-[var(--color-line)] pt-4">
                  <span className="text-xs text-slate-500">~{a.duration_minutes} min</span>
                  <ButtonLink href={`/assessments/${a.id}`} variant="brand" size="sm">
                    {best > 0 ? "Retake" : "Start"}
                  </ButtonLink>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="mt-10">
          <h2 className="text-lg font-semibold">Attempt history</h2>
          {attempts.loading ? (
            <Spinner />
          ) : attempts.data?.length ? (
            <div className="card mt-3 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-[var(--color-line)] text-left text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Assessment</th>
                    <th className="px-5 py-3">Score</th>
                    <th className="px-5 py-3">Skills</th>
                    <th className="px-5 py-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {attempts.data.map((attempt) => {
                    const assessment = (assessments.data ?? []).find((a) => a.id === attempt.assessment_id);
                    return (
                      <tr key={attempt.id} className="border-b border-[var(--color-line)] last:border-0">
                        <td className="px-5 py-3">
                          <Link href={`/assessments/${attempt.assessment_id}/result/${attempt.id}`} className="font-medium hover:text-violet-700">
                            {assessment?.title ?? `Assessment #${attempt.assessment_id}`}
                          </Link>
                        </td>
                        <td className="px-5 py-3 tabular-nums font-semibold">{Math.round(attempt.score)}%</td>
                        <td className="px-5 py-3 text-xs text-[var(--color-muted)]">
                          {Object.keys(attempt.skill_scores).map(titleCase).join(", ") || "—"}
                        </td>
                        <td className="px-5 py-3 text-xs text-slate-500">{formatDate(attempt.completed_at)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-3 text-sm text-[var(--color-muted)]">No attempts yet — start with the technical assessment.</p>
          )}
        </div>
      </div>
    </Protected>
  );
}
