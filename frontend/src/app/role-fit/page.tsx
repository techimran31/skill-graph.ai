"use client";

import { useEffect, useState } from "react";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, Card, ErrorNote, PageHeader, ProgressBar, SectionHeading, Spinner } from "@/components/common";
import { ProgressRing } from "@/components/charts";
import { useAuth } from "@/context/AuthContext";
import { useApi } from "@/hooks/useApi";
import { roleFitService } from "@/services";
import { readinessLabel, titleCase } from "@/utils";

export default function RoleFitPage() {
  const { user, refresh } = useAuth();
  const roles = useApi(roleFitService.roles, []);
  const compare = useApi(roleFitService.compare, []);
  const [selected, setSelected] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user?.target_role_id && selected === null) setSelected(user.target_role_id);
  }, [user?.target_role_id, selected]);

  const fit = useApi(
    async () => (selected ? roleFitService.mine(selected) : null),
    [selected],
  );

  async function makeTarget() {
    if (!selected) return;
    setSaving(true);
    try {
      const { authService } = await import("@/services");
      await authService.selectRole(selected);
      await refresh();
      compare.refetch();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="Role fit analysis"
          description="Your assessed skills are compared against each role's weighted requirements to produce a readiness score."
        >
          {selected && user?.target_role_id !== selected && (
            <Button variant="brand" onClick={makeTarget} disabled={saving}>
              {saving ? "Saving…" : "Set as target role"}
            </Button>
          )}
        </PageHeader>

        {roles.loading && <Spinner />}
        {roles.error && <ErrorNote message={roles.error} />}

        <div className="flex flex-wrap gap-2">
          {(roles.data ?? []).map((role) => (
            <button
              key={role.id}
              onClick={() => setSelected(role.id)}
              className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition ${
                selected === role.id
                  ? "border-violet-500 bg-violet-50 text-violet-800"
                  : "border-[var(--color-line)] bg-white text-slate-700 hover:border-slate-300"
              }`}
            >
              {role.title}
              {user?.target_role_id === role.id && <span className="ml-1.5 text-[10px] text-emerald-600">● target</span>}
            </button>
          ))}
        </div>

        {fit.loading && <Spinner label="Scoring your fit…" />}
        {fit.error && <div className="mt-4"><ErrorNote message={fit.error} /></div>}

        {fit.data && (
          <>
            <div className="mt-6 grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
              <Card className="flex flex-col items-center justify-center gap-3 py-8 text-center">
                <ProgressRing value={fit.data.fit_score} size={170} stroke={12} sublabel="role fit" />
                <div>
                  <p className="text-lg font-semibold">{fit.data.role_title}</p>
                  <Badge tone={fit.data.fit_score >= 60 ? "success" : "warn"} className="mt-1.5">
                    {readinessLabel(fit.data.readiness)}
                  </Badge>
                </div>
                <p className="max-w-xs text-xs leading-5 text-[var(--color-muted)]">
                  Weighted across {Object.keys(roles.data?.find((r) => r.id === selected)?.required_skills ?? {}).length} required
                  skills. Scores update automatically after every assessment and completed course.
                </p>
              </Card>

              <Card>
                <SectionHeading eyebrow="Gap analysis" title="What to close first" />
                {fit.data.gaps.length ? (
                  <ul className="mt-4 space-y-4">
                    {fit.data.gaps.map((gap) => (
                      <li key={gap.skill}>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                          <span className="font-medium">{titleCase(gap.skill)}</span>
                          <span className="text-xs text-slate-500">
                            {Math.round(gap.current)} / {Math.round(gap.required)} required · weight {gap.weight}
                          </span>
                        </div>
                        <div className="relative mt-1.5">
                          <ProgressBar value={gap.current} />
                          <span
                            className="absolute top-0 h-2 w-0.5 rounded bg-slate-900"
                            style={{ left: `${Math.min(gap.required, 100)}%` }}
                            title={`Required: ${gap.required}`}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-sm text-emerald-700">
                    No gaps detected — you've met every weighted requirement for this role.
                  </p>
                )}
                {fit.data.matched_skills.length > 0 && (
                  <div className="mt-5 border-t border-[var(--color-line)] pt-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Strengths</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {fit.data.matched_skills.map((skill) => (
                        <Badge key={skill} tone="success">{titleCase(skill)}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            </div>
          </>
        )}

        <div id="compare" className="mt-10 scroll-mt-24">
          <SectionHeading
            eyebrow="Comparison"
            title="All roles, ranked by your current profile"
            description="Useful when you're deciding between two tracks."
          />
          {compare.loading ? (
            <Spinner />
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {(compare.data ?? []).map((item) => (
                <Card key={item.role_slug} className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{item.role_title}</p>
                    <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                      {item.gaps.length} gap{item.gaps.length === 1 ? "" : "s"} · {readinessLabel(item.readiness)}
                    </p>
                  </div>
                  <div className="w-28 shrink-0">
                    <p className="mb-1 text-right text-sm font-semibold tabular-nums">{Math.round(item.fit_score)}%</p>
                    <ProgressBar value={item.fit_score} />
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </Protected>
  );
}
