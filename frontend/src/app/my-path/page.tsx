"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, ButtonLink, Card, ErrorNote, PageHeader, ProgressBar, Spinner } from "@/components/common";
import { Icon } from "@/components/navbar/icons";
import { useAuth } from "@/context/AuthContext";
import { useApi } from "@/hooks/useApi";
import { ecosystemService, type CareerPathItem } from "@/services";
import { cn } from "@/utils";

function MyPathContent() {
  const { refresh } = useAuth();
  const searchParams = useSearchParams();
  const requestedPath = searchParams.get("path");
  const paths = useApi(ecosystemService.careerPaths, []);
  const [activeSlug, setActiveSlug] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [toggling, setToggling] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!paths.data?.paths.length) return;
    if (requestedPath && paths.data.paths.some((p) => p.slug === requestedPath)) {
      setActiveSlug(requestedPath);
      return;
    }
    if (!activeSlug) {
      setActiveSlug(paths.data.selected_slug ?? paths.data.paths[0].slug);
    }
  }, [paths.data, requestedPath, activeSlug]);

  const active: CareerPathItem | undefined = paths.data?.paths.find((p) => p.slug === activeSlug);

  async function selectPrimary(slug: string) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await ecosystemService.selectCareerPath(slug);
      await paths.refetch();
      await refresh();
      setNotice(`${res.title} is now your primary career path.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not select career path");
    } finally {
      setBusy(false);
    }
  }

  async function toggleModule(moduleKey: string) {
    if (!active) return;
    setToggling(moduleKey);
    try {
      await ecosystemService.togglePathModule(active.slug, moduleKey);
      await paths.refetch();
    } finally {
      setToggling(null);
    }
  }

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="My Path · Career Roadmaps"
          description="Choose your primary career path and track beginner-to-advanced modules, exercises, and projects."
        >
          <ButtonLink href="/career-progress" variant="ghost">
            Career Progress
          </ButtonLink>
        </PageHeader>

        {error && <div className="mb-4"><ErrorNote message={error} /></div>}
        {notice && (
          <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {notice}
          </div>
        )}

        {paths.loading && <Spinner label="Loading career paths…" />}

        {/* 6 Career Path Cards */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(paths.data?.paths ?? []).map((path) => {
            const isViewing = path.slug === activeSlug;
            return (
              <button
                key={path.slug}
                type="button"
                onClick={() => setActiveSlug(path.slug)}
                className={cn(
                  "rounded-2xl border p-4 text-left transition",
                  isViewing
                    ? "border-violet-500 bg-violet-50/70 ring-1 ring-violet-400"
                    : "border-slate-200 bg-white hover:border-violet-300",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-base font-semibold text-slate-900">{path.title}</p>
                  {path.is_selected && <Badge tone="success">Primary</Badge>}
                </div>
                <p className="mt-1 text-xs text-slate-600">{path.tagline}</p>
                <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                  <span>{path.estimated_duration}</span>
                  <span>{path.salary_range}</span>
                </div>
                <div className="mt-2.5">
                  <ProgressBar value={path.progress_pct} />
                  <p className="mt-1 text-[11px] text-slate-500">
                    {path.completed_modules}/{path.total_modules} modules · {path.progress_pct}%
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Path Detail */}
        {active && (
          <div className="mt-6 space-y-5">
            <Card>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-semibold text-slate-900">{active.title}</h2>
                    <Badge tone="brand">{active.estimated_duration}</Badge>
                    <Badge tone="neutral">{active.salary_range}</Badge>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{active.overview}</p>
                </div>
                {active.is_selected ? (
                  <Badge tone="success">Selected Primary Path</Badge>
                ) : (
                  <Button variant="brand" onClick={() => selectPrimary(active.slug)} disabled={busy}>
                    {busy ? "Saving…" : "Set as Primary Career Path"}
                  </Button>
                )}
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Required Skills &amp; Technologies
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {active.skills.map((skill) => (
                      <Badge key={skill} tone="neutral">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Target Job Roles
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {active.job_roles.map((role) => (
                      <Badge key={role} tone="brand">
                        {role}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </Card>

            {/* Structured Roadmap */}
            <Card>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-violet-700">
                    Beginner → Advanced Roadmap
                  </p>
                  <h3 className="text-lg font-semibold">Structured Modules &amp; Practical Exercises</h3>
                </div>
                <span className="text-sm font-semibold tabular-nums text-violet-700">
                  {active.progress_pct}% Complete
                </span>
              </div>
              <ProgressBar value={active.progress_pct} className="mt-3" />

              <div className="mt-4 space-y-3">
                {active.modules.map((mod, idx) => (
                  <div
                    key={mod.key}
                    className={cn(
                      "rounded-xl border p-4 transition",
                      mod.completed ? "border-emerald-200 bg-emerald-50/40" : "border-slate-200 bg-white",
                    )}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => toggleModule(mod.key)}
                          disabled={toggling === mod.key}
                          className={cn(
                            "mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border transition",
                            mod.completed
                              ? "border-emerald-600 bg-emerald-600 text-white"
                              : "border-slate-300 bg-white text-transparent hover:border-violet-500",
                          )}
                          aria-label={`Mark ${mod.title} completed`}
                        >
                          <Icon name="check" className="h-3.5 w-3.5" />
                        </button>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-slate-400">0{idx + 1}</span>
                            <p className="font-semibold text-slate-900">{mod.title}</p>
                            <Badge tone={mod.level === "Beginner" ? "neutral" : mod.level === "Intermediate" ? "brand" : "warn"}>
                              {mod.level}
                            </Badge>
                            <span className="text-xs text-slate-500">{mod.duration}</span>
                          </div>
                          <p className="mt-1 text-sm text-slate-600">
                            <strong className="font-medium text-slate-800">Practical Exercise:</strong> {mod.exercise}
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant={mod.completed ? "ghost" : "brand"}
                        onClick={() => toggleModule(mod.key)}
                        disabled={toggling === mod.key}
                      >
                        {mod.completed ? "Completed" : "Mark Complete"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Recommended Projects & Next Actions */}
            <div className="grid gap-5 md:grid-cols-2">
              <Card>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Portfolio</p>
                <h3 className="mt-0.5 text-lg font-semibold">Recommended Projects</h3>
                <ul className="mt-3 space-y-2">
                  {active.projects.map((proj) => (
                    <li key={proj} className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800">
                      <Icon name="rocket" className="h-4 w-4 text-violet-600" />
                      {proj}
                    </li>
                  ))}
                </ul>
                <div className="mt-4">
                  <ButtonLink href="/buildai-projects" variant="brand" size="sm">
                    Open BuildAI Projects
                  </ButtonLink>
                </div>
              </Card>

              <Card>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Verification &amp; Jobs</p>
                <h3 className="mt-0.5 text-lg font-semibold">Assessments &amp; Opportunities</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Validate your {active.title} skills with RoleFit Exams and unlock matched openings in CareerPilot AI.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <ButtonLink href="/role-fit" variant="brand" size="sm">
                    Take RoleFit Exam
                  </ButtonLink>
                  <ButtonLink href="/assessments" variant="ghost" size="sm">
                    Skill Assessments
                  </ButtonLink>
                  <ButtonLink href="/careerpilot/job-finder" variant="ghost" size="sm">
                    Find Matching Jobs
                  </ButtonLink>
                </div>
              </Card>
            </div>
          </div>
        )}
      </div>
    </Protected>
  );
}

export default function MyPathPage() {
  return (
    <Suspense fallback={<div className="container-page py-8"><Spinner /></div>}>
      <MyPathContent />
    </Suspense>
  );
}
