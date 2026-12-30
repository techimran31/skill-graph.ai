"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Badge, ButtonLink, Card, ErrorNote, ProgressBar, Spinner } from "@/components/common";
import { ProgressRing, SkillRadar } from "@/components/charts";
import { useApi } from "@/hooks/useApi";
import { passportService } from "@/services";
import { formatDate, readinessLabel, titleCase } from "@/utils";

export default function PublicPassportPage() {
  const params = useParams<{ slug: string }>();
  const passport = useApi(() => passportService.public(params.slug), [params.slug]);

  if (passport.loading) {
    return <div className="container-page py-16"><Spinner label="Loading passport…" /></div>;
  }
  if (!passport.data) {
    return (
      <div className="container-page py-16">
        <ErrorNote message={passport.error ?? "Passport not found"} />
        <div className="mt-4"><ButtonLink href="/" variant="ghost">Back to SkillGraph.AI</ButtonLink></div>
      </div>
    );
  }

  const p = passport.data;
  return (
    <div className="container-page py-10">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-600">Public Skill Passport</p>
            <h1 className="mt-1.5 text-3xl font-semibold tracking-tight">{p.name}</h1>
            <p className="mt-1 text-sm text-[var(--color-muted)]">{p.headline} · updated {formatDate(p.generated_at)}</p>
          </div>
          <ButtonLink href="/register" variant="brand">Create your passport</ButtonLink>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-[0.8fr_1.2fr]">
          <Card className="flex flex-col items-center justify-center py-8">
            <ProgressRing value={p.readiness_score} size={160} stroke={12} sublabel="readiness" />
            <Badge tone={p.readiness_score >= 60 ? "success" : "warn"} className="mt-3">
              {readinessLabel(p.readiness_label)}
            </Badge>
            <p className="mt-2 text-xs text-[var(--color-muted)]">
              {p.assessments_completed} assessments · {p.learning_hours}h learning
            </p>
          </Card>
          <Card>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Skill map</p>
            <div className="mt-2 flex justify-center">
              <SkillRadar data={p.skills.slice(0, 7).map((s) => ({ label: s.skill, value: s.score }))} />
            </div>
          </Card>
        </div>

        <Card className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Verified skills</p>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {p.skills.map((skill) => (
              <li key={skill.skill}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-medium">{titleCase(skill.skill)}</span>
                  <span className="text-xs tabular-nums text-slate-500">{Math.round(skill.score)}</span>
                </div>
                <ProgressBar value={skill.score} />
              </li>
            ))}
          </ul>
        </Card>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Card>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Strengths</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {p.strengths.length ? p.strengths.map((s) => <Badge key={s} tone="success">{titleCase(s)}</Badge>) : <span className="text-sm text-slate-500">—</span>}
            </div>
          </Card>
          <Card>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Developing</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {p.gaps.length ? p.gaps.map((g) => <Badge key={g} tone="warn">{titleCase(g)}</Badge>) : <span className="text-sm text-slate-500">—</span>}
            </div>
          </Card>
        </div>

        <p className="mt-8 text-center text-xs text-[var(--color-muted)]">
          Powered by <Link href="/" className="font-semibold text-violet-700">SkillGraph.AI</Link> — assessments, AI evaluation and verified readiness.
        </p>
      </div>
    </div>
  );
}
