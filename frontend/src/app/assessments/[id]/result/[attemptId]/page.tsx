"use client";

import { useParams } from "next/navigation";
import { Protected } from "@/components/common/Protected";
import { Badge, ButtonLink, Card, ErrorNote, PageHeader, Spinner } from "@/components/common";
import { BarChart, ProgressRing } from "@/components/charts";
import { useApi } from "@/hooks/useApi";
import { assessmentService } from "@/services";
import { titleCase } from "@/utils";

export default function AttemptResultPage() {
  const params = useParams<{ id: string; attemptId: string }>();
  const attempt = useApi(() => assessmentService.attempt(Number(params.attemptId)), [params.attemptId]);
  const assessment = useApi(() => assessmentService.get(Number(params.id)), [params.id]);

  if (attempt.loading) {
    return (
      <Protected>
        <div className="container-page py-10"><Spinner /></div>
      </Protected>
    );
  }

  if (attempt.error || !attempt.data) {
    return (
      <Protected>
        <div className="container-page py-10">
          <ErrorNote message={attempt.error ?? "Attempt not found"} />
          <div className="mt-4"><ButtonLink href="/assessments" variant="ghost">Back</ButtonLink></div>
        </div>
      </Protected>
    );
  }

  const data = attempt.data;
  const skillData = Object.entries(data.skill_scores).map(([label, value]) => ({ label, value }));
  const perQuestion = Object.values(data.feedback.per_question ?? {});

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader title="Evaluation result" description={assessment.data?.title}>
          <ButtonLink href="/assessments" variant="ghost">All assessments</ButtonLink>
          <ButtonLink href="/skill-passport" variant="brand">View passport</ButtonLink>
        </PageHeader>

        <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <Card className="flex flex-col items-center justify-center py-8 text-center">
            <ProgressRing value={data.score} size={168} stroke={12} sublabel="overall score" />
            <p className="mt-4 max-w-sm text-sm leading-6 text-[var(--color-muted)]">
              {data.feedback.summary}
            </p>
            <p className="mt-3 text-xs text-slate-500">
              {data.feedback.answered ?? 0} of {data.feedback.total_questions ?? 0} questions answered
            </p>
          </Card>

          <Card>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Skill movement</p>
            <div className="mt-5">
              {skillData.length ? <BarChart data={skillData} /> : <p className="text-sm text-[var(--color-muted)]">No skills scored.</p>}
            </div>
            <div className="mt-5 rounded-lg bg-violet-50 px-3.5 py-3 text-xs leading-5 text-violet-900">
              These scores are now part of your live Skill Passport and recalibrate your role fit automatically.
            </div>
          </Card>
        </div>

        <div className="mt-6">
          <h2 className="text-lg font-semibold">Question breakdown</h2>
          <div className="mt-3 space-y-3">
            {perQuestion.map((item, index) => (
              <Card key={index} className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div className="max-w-2xl">
                  <p className="text-sm font-medium leading-6">{item.question}</p>
                  {item.explanation && (
                    <p className="mt-1 text-xs leading-5 text-[var(--color-muted)]">{item.explanation}</p>
                  )}
                  {item.results && (
                    <p className="mt-1 text-xs text-slate-600">
                      Test cases passed: {item.results.filter((r) => r.ok).length}/{item.results.length}
                    </p>
                  )}
                  {item.missing_keywords?.length ? (
                    <p className="mt-1 text-xs text-amber-700">
                      Missing keywords: {item.missing_keywords.join(", ")}
                    </p>
                  ) : null}
                </div>
                <Badge tone={item.score >= 70 ? "success" : item.score >= 40 ? "warn" : "danger"}>
                  {Math.round(item.score)}%
                </Badge>
              </Card>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/zirolearn" variant="brand">Open my learning plan</ButtonLink>
          <ButtonLink href="/role-fit" variant="ghost">Recompute role fit</ButtonLink>
        </div>
      </div>
    </Protected>
  );
}
