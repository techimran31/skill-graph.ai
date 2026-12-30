"use client";

import Link from "next/link";
import { useState } from "react";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, ButtonLink, Card, ErrorNote, PageHeader, ProgressBar, SectionHeading, Spinner } from "@/components/common";
import { ProgressRing, SkillRadar } from "@/components/charts";
import { useAuth } from "@/context/AuthContext";
import { useApi } from "@/hooks/useApi";
import { passportService } from "@/services";
import { formatDate, readinessLabel, titleCase } from "@/utils";

export default function SkillPassportPage() {
  const { user } = useAuth();
  const passport = useApi(passportService.mine, []);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function share() {
    setError(null);
    try {
      const { slug } = await passportService.share();
      const url = `${window.location.origin}/skill-passport/${slug}`;
      await navigator.clipboard.writeText(url).catch(() => undefined);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create share link");
    }
  }

  if (passport.loading) {
    return (
      <Protected>
        <div className="container-page py-10"><Spinner label="Generating your passport…" /></div>
      </Protected>
    );
  }

  if (!passport.data) {
    return (
      <Protected>
        <div className="container-page py-10"><ErrorNote message={passport.error ?? "No passport data"} /></div>
      </Protected>
    );
  }

  const p = passport.data;
  const radar = p.skills.slice(0, 7).map((s) => ({ label: s.skill, value: s.score }));
  const tone = (status: string) => (status === "strong" ? "success" : status === "developing" ? "warn" : "danger");

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader title="Skill Passport" description="A verified, shareable snapshot of everything you've demonstrated.">
          <Button variant="ghost" onClick={share}>{copied ? "Link copied ✓" : "Share passport"}</Button>
          <ButtonLink href="/zirolearn" variant="brand">Improve my scores</ButtonLink>
        </PageHeader>
        {error && <div className="mb-4"><ErrorNote message={error} /></div>}

        <div className="card overflow-hidden">
          <div className="flex flex-wrap items-start justify-between gap-6 bg-[var(--color-ink)] px-7 py-7 text-white">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-300">SkillGraph.AI Skill Passport</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">{p.name}</h2>
              <p className="mt-1 text-sm text-slate-300">{p.headline}</p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-white/10 px-2.5 py-1">{p.target_role ?? "No target role"}</span>
                <span className="rounded-full bg-white/10 px-2.5 py-1">
                  {readinessLabel(p.readiness_label)}
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-1">
                  Updated {formatDate(p.generated_at)}
                </span>
              </div>
            </div>
            <div className="rounded-2xl bg-white/5 p-3">
              <ProgressRing value={p.readiness_score} size={124} stroke={10} sublabel="readiness" />
            </div>
          </div>

          <div className="grid gap-6 px-7 py-6 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Skill map</p>
              <div className="mt-2 flex justify-center">
                <SkillRadar data={radar} />
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Verified skills</p>
              <ul className="mt-3 space-y-3">
                {p.skills.length ? (
                  p.skills.map((skill) => (
                    <li key={skill.skill}>
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span className="font-medium">{titleCase(skill.skill)}</span>
                        <span className="flex items-center gap-2">
                          <Badge tone={tone(skill.status)}>{skill.status}</Badge>
                          <span className="w-8 text-right text-xs tabular-nums text-slate-500">
                            {Math.round(skill.score)}
                          </span>
                        </span>
                      </div>
                      <ProgressBar value={skill.score} />
                    </li>
                  ))
                ) : (
                  <p className="text-sm text-[var(--color-muted)]">No verified skills yet.</p>
                )}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Card>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Assessments</p>
            <p className="mt-1.5 text-2xl font-semibold tabular-nums">{p.assessments_completed}</p>
          </Card>
          <Card>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Learning hours</p>
            <p className="mt-1.5 text-2xl font-semibold tabular-nums">{p.learning_hours}</p>
          </Card>
          <Card>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Overall score</p>
            <p className="mt-1.5 text-2xl font-semibold tabular-nums">{Math.round(p.overall_score)}</p>
          </Card>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <Card>
            <SectionHeading eyebrow="Strengths" title="What's working" />
            {p.strengths.length ? (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {p.strengths.map((s) => <Badge key={s} tone="success">{titleCase(s)}</Badge>)}
              </div>
            ) : (
              <p className="mt-3 text-sm text-[var(--color-muted)]">Take an assessment to establish strengths.</p>
            )}
            <div className="mt-5 border-t border-[var(--color-line)] pt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Gaps</p>
              {p.gaps.length ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {p.gaps.map((g) => <Badge key={g} tone="danger">{titleCase(g)}</Badge>)}
                </div>
              ) : (
                <p className="mt-2 text-sm text-[var(--color-muted)]">No gaps for your target role.</p>
              )}
            </div>
          </Card>

          <Card>
            <SectionHeading eyebrow="Next steps" title="Recommendations" />
            <ul className="mt-3 space-y-2.5 text-sm leading-6 text-slate-700">
              {p.recommendations.map((r, i) => (
                <li key={i} className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500" />
                  {r}
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--color-line)] pt-4">
              <Link href="/role-fit" className="text-sm font-semibold text-violet-700 hover:underline">
                Recalculate role fit →
              </Link>
              <Link href={`/skill-passport/${p.slug}`} className="ml-auto text-sm font-semibold text-violet-700 hover:underline">
                Public view →
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </Protected>
  );
}
