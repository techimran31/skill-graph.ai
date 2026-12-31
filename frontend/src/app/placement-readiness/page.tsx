"use client";

import Link from "next/link";
import { Protected } from "@/components/common/Protected";
import { Badge, ButtonLink, Card, PageHeader, ProgressBar, Spinner } from "@/components/common";
import { ProgressRing } from "@/components/charts";
import { useApi } from "@/hooks/useApi";
import { ecosystemService } from "@/services";

export default function PlacementReadinessPage() {
  const readiness = useApi(ecosystemService.placementReadiness, []);
  const data = readiness.data;

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="Placement Readiness"
          description="Comprehensive 8-dimension evaluation across technical, coding, aptitude, communication, interview, resume, LinkedIn, and projects."
        >
          <ButtonLink href="/my-results" variant="ghost">
            My Results
          </ButtonLink>
          <ButtonLink href="/careerpilot/job-finder" variant="brand">
            Find Jobs
          </ButtonLink>
        </PageHeader>

        {readiness.loading && <Spinner label="Evaluating placement readiness…" />}

        {data && (
          <div className="space-y-6">
            <div className="grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
              <Card className="flex flex-col items-center justify-center py-8 text-center">
                <ProgressRing value={data.overall_score} size={170} stroke={12} sublabel="Placement Score" />
                <Badge tone={data.overall_score >= 75 ? "success" : data.overall_score >= 45 ? "warn" : "neutral"} className="mt-3">
                  {data.status}
                </Badge>
                <p className="mt-2 max-w-xs text-xs text-slate-500">
                  Calculated live from your assessments, coding lab, projects, resume, and LinkedIn profile.
                </p>
              </Card>

              <Card>
                <h2 className="text-lg font-semibold">8-Dimension Readiness Breakdown</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {data.dimensions.map((dim) => (
                    <Link
                      key={dim.key}
                      href={dim.href}
                      className="rounded-xl border border-slate-100 p-3 transition hover:border-violet-300 hover:bg-violet-50/30"
                    >
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-slate-800">{dim.label}</span>
                        <span className="font-semibold tabular-nums text-violet-700">{dim.score}%</span>
                      </div>
                      <ProgressBar value={dim.score} className="mt-2" />
                    </Link>
                  ))}
                </div>
              </Card>
            </div>

            <Card>
              <h2 className="text-lg font-semibold">Personalized Placement Recommendations</h2>
              <ul className="mt-3 space-y-2">
                {data.recommendations.map((rec, idx) => (
                  <li key={idx} className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
                    {rec}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        )}
      </div>
    </Protected>
  );
}
