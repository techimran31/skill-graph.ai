"use client";

import { useState } from "react";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, ButtonLink, Card, ErrorNote, PageHeader, Spinner } from "@/components/common";
import { useApi } from "@/hooks/useApi";
import { agentService, applicationService, jobService } from "@/services";
import type { Job } from "@/types";
import { cn, titleCase } from "@/utils";

const STATUSES = ["saved", "applied", "screening", "interviewing", "offer", "rejected"];

export default function JobFinderAgentPage() {
  const matches = useApi(jobService.matches, []);
  const applications = useApi(applicationService.list, []);
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [tab, setTab] = useState<"matches" | "tracked" | "agent">("matches");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiReply, setAiReply] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trackedIds = new Set((applications.data ?? []).map((a) => a.job_id));
  const jobs = (matches.data ?? []).filter((j) => {
    const q = search.toLowerCase();
    const matchesQ =
      !q ||
      j.title.toLowerCase().includes(q) ||
      j.company.toLowerCase().includes(q) ||
      j.required_skills.some((s) => s.toLowerCase().includes(q));
    const matchesLoc = locationFilter === "all" || j.location.toLowerCase().includes(locationFilter.toLowerCase());
    const matchesType = typeFilter === "all" || j.job_type === typeFilter;
    return matchesQ && matchesLoc && matchesType;
  });

  async function saveOrApply(job: Job) {
    setBusyId(job.id);
    setError(null);
    try {
      await applicationService.create(job.id);
      await applications.refetch();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not track job");
    } finally {
      setBusyId(null);
    }
  }

  async function updateStatus(id: number, status: string) {
    await applicationService.update(id, status);
    await applications.refetch();
  }

  async function askAgent(e: React.FormEvent) {
    e.preventDefault();
    if (!aiPrompt.trim()) return;
    setAiBusy(true);
    try {
      const res = await agentService.chat("job-finder", aiPrompt);
      setAiReply(res.reply);
    } finally {
      setAiBusy(false);
    }
  }

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="JobFinder Agent · CareerPilot AI"
          description="Discover matched job opportunities scored against your Skill Passport, Career Path, and verified skills."
        >
          <ButtonLink href="/skill-passport" variant="ghost">
            Skill Passport
          </ButtonLink>
        </PageHeader>

        {error && <div className="mb-4"><ErrorNote message={error} /></div>}

        <div className="mb-5 flex gap-1 rounded-xl border border-slate-200 bg-white p-1 text-sm font-medium">
          {[
            { key: "matches", label: `Matched Jobs (${jobs.length})` },
            { key: "tracked", label: `Saved & Applied (${(applications.data ?? []).length})` },
            { key: "agent", label: "Ask JobFinder AI" },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key as "matches" | "tracked" | "agent")}
              className={cn(
                "flex-1 rounded-lg px-3 py-2 transition",
                tab === t.key ? "bg-violet-600 text-white" : "text-slate-600 hover:bg-slate-50",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "matches" && (
          <>
            <Card className="mb-5">
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by role, company, or skill (e.g., Python, SQL)…"
                  className="input"
                />
                <select value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} className="input">
                  <option value="all">All Locations</option>
                  <option value="Remote">Remote</option>
                  <option value="Bengaluru">Bengaluru</option>
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Pune">Pune</option>
                </select>
                <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input">
                  <option value="all">All Job Types</option>
                  <option value="full_time">Full Time</option>
                  <option value="internship">Internship</option>
                </select>
              </div>
            </Card>

            {matches.loading && <Spinner label="Matching jobs to your profile…" />}

            <div className="grid gap-4 lg:grid-cols-2">
              {jobs.map((job) => (
                <Card key={job.id}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">{job.title}</h3>
                      <p className="text-sm text-slate-600">
                        {job.company} · {job.location} · {titleCase(job.job_type)}
                      </p>
                    </div>
                    <Badge tone={(job.match_score ?? 0) >= 70 ? "success" : "brand"}>
                      {Math.round(job.match_score ?? 0)}% Match
                    </Badge>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{job.description}</p>
                  {job.salary && <p className="mt-2 text-xs font-semibold text-emerald-700">Package: {job.salary}</p>}

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {job.required_skills.map((s) => (
                      <Badge key={s} tone="neutral">{titleCase(s)}</Badge>
                    ))}
                  </div>

                  {job.missing_skills?.length ? (
                    <p className="mt-2 text-xs text-rose-600">
                      Missing skills: {job.missing_skills.map(titleCase).join(", ")}
                    </p>
                  ) : null}

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant={trackedIds.has(job.id) ? "ghost" : "brand"}
                      disabled={trackedIds.has(job.id) || busyId === job.id}
                      onClick={() => saveOrApply(job)}
                    >
                      {trackedIds.has(job.id) ? "Tracked ✓" : "Save & Track"}
                    </Button>
                    {job.apply_url && (
                      <a href={job.apply_url} target="_blank" rel="noreferrer" className="text-xs font-semibold text-violet-700 hover:underline">
                        External Apply Link →
                      </a>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}

        {tab === "tracked" && (
          <div className="space-y-3">
            {(applications.data ?? []).map((app) => (
              <Card key={app.id} className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-900">{app.job.title} · {app.job.company}</p>
                  <p className="text-xs text-slate-500">Match Score: {Math.round(app.match_score)}%</p>
                </div>
                <select
                  value={app.status}
                  onChange={(e) => updateStatus(app.id, e.target.value)}
                  className="input w-auto text-xs"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{titleCase(s)}</option>
                  ))}
                </select>
              </Card>
            ))}
          </div>
        )}

        {tab === "agent" && (
          <Card>
            <h2 className="text-lg font-semibold">Ask JobFinder Agent</h2>
            <p className="mt-1 text-sm text-slate-600">
              Analyze a job description, check your candidate-job match, or get tailored job recommendations.
            </p>
            <form onSubmit={askAgent} className="mt-3 space-y-3">
              <textarea
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Paste a job description or ask: 'Which roles match my current Skill Passport best?'"
                className="input min-h-28"
              />
              <Button type="submit" variant="brand" disabled={aiBusy || !aiPrompt.trim()}>
                {aiBusy ? "Analyzing…" : "Analyze with JobFinder Agent"}
              </Button>
            </form>
            {aiReply && (
              <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 font-sans text-sm leading-6 text-slate-800">
                {aiReply}
              </pre>
            )}
          </Card>
        )}
      </div>
    </Protected>
  );
}
