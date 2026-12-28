"use client";

import { useState } from "react";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, ButtonLink, Card, EmptyState, ErrorNote, PageHeader, SectionHeading, Spinner } from "@/components/common";
import { useAuth } from "@/context/AuthContext";
import { useApi } from "@/hooks/useApi";
import { ApiError } from "@/services/api";
import { applicationService, jobService } from "@/services";
import type { Job } from "@/types";
import { formatDate, titleCase } from "@/utils";

const statuses = ["saved", "applied", "screening", "interviewing", "offer", "rejected"];

const statusTone: Record<string, "neutral" | "brand" | "success" | "warn" | "danger"> = {
  saved: "neutral",
  applied: "brand",
  screening: "warn",
  interviewing: "warn",
  offer: "success",
  rejected: "danger",
};

export default function AutoApplyPage() {
  const { user } = useAuth();
  const matches = useApi(jobService.matches, []);
  const applications = useApi(applicationService.list, []);
  const [tab, setTab] = useState<"jobs" | "tracker">("jobs");
  const [busy, setBusy] = useState<number | null>(null);
  const [autoBusy, setAutoBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [selected, setSelected] = useState<Job | null>(null);

  const trackedJobIds = new Set((applications.data ?? []).map((a) => a.job_id));

  async function track(job: Job) {
    setBusy(job.id);
    setError(null);
    try {
      await applicationService.create(job.id);
      await applications.refetch();
      setNotice(`Tracking ${job.title}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not track job");
    } finally {
      setBusy(null);
    }
  }

  async function autoApply() {
    setAutoBusy(true);
    setError(null);
    setNotice(null);
    try {
      const created = await applicationService.autoApply(70);
      await applications.refetch();
      setNotice(
        created.length
          ? `${created.length} application${created.length === 1 ? "" : "s"} queued (70%+ match).`
          : "No untracked jobs above the 70% threshold yet.",
      );
      setTab("tracker");
    } catch (err) {
      if (err instanceof ApiError && err.status === 402) {
        setError("Auto-Apply is a Pro feature. Upgrade from Pricing to queue applications automatically.");
      } else {
        setError(err instanceof Error ? err.message : "Auto-apply failed");
      }
    } finally {
      setAutoBusy(false);
    }
  }

  async function updateStatus(id: number, status: string) {
    setBusy(id);
    try {
      await applicationService.update(id, status);
      await applications.refetch();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setBusy(null);
    }
  }

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="Career opportunities"
          description="Job matches are scored against your verified skill scores, not keywords on a resume."
        >
          <Button variant="ghost" onClick={autoApply} disabled={autoBusy}>
            {autoBusy ? "Queueing…" : "⚡ Auto-Apply (70%+)"}
          </Button>
          <ButtonLink href="/skill-passport" variant="brand">My passport</ButtonLink>
        </PageHeader>

        {error && (
          <div className="mb-4">
            <ErrorNote message={error} />
            {error.includes("Pro feature") && (
              <div className="mt-2"><ButtonLink href="/pricing" variant="ghost" size="sm">See plans</ButtonLink></div>
            )}
          </div>
        )}
        {notice && (
          <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {notice}
          </div>
        )}

        <div id="tracker" className="mb-5 flex scroll-mt-24 gap-1 rounded-xl border border-[var(--color-line)] bg-white p-1 text-sm font-medium">
          {(["jobs", "tracker"] as const).map((key) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex-1 rounded-lg px-3 py-2 transition ${
                tab === key ? "bg-[var(--color-ink)] text-white" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              {key === "jobs" ? "Matched jobs" : `Application tracker (${applications.data?.length ?? 0})`}
            </button>
          ))}
        </div>

        {tab === "jobs" && (
          <>
            {matches.loading && <Spinner />}
            {matches.data?.length ? (
              <div className="space-y-3">
                {matches.data.map((job) => (
                  <Card key={job.id} className="transition hover:border-slate-300">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold">{job.title}</p>
                          <Badge tone={job.job_type === "internship" ? "warn" : "neutral"}>
                            {titleCase(job.job_type)}
                          </Badge>
                          {(job.match_score ?? 0) >= 70 && <Badge tone="success">Strong match</Badge>}
                        </div>
                        <p className="mt-0.5 text-sm text-[var(--color-muted)]">
                          {job.company} · {job.location} · {job.salary}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {job.required_skills.map((skill) => {
                            const missing = job.missing_skills?.includes(skill);
                            return (
                              <span
                                key={skill}
                                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                  missing ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"
                                }`}
                              >
                                {titleCase(skill)}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-2">
                        <div className="text-right">
                          <p className={`text-xl font-semibold tabular-nums ${(job.match_score ?? 0) >= 70 ? "text-emerald-600" : (job.match_score ?? 0) >= 50 ? "text-amber-600" : "text-rose-600"}`}>
                            {Math.round(job.match_score ?? 0)}%
                          </p>
                          <p className="text-[10px] uppercase tracking-wide text-slate-400">match</p>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm" onClick={() => setSelected(job)}>
                            Details
                          </Button>
                          {trackedJobIds.has(job.id) ? (
                            <Badge tone="success">Tracked</Badge>
                          ) : (
                            <Button variant="brand" size="sm" onClick={() => track(job)} disabled={busy === job.id}>
                              {busy === job.id ? "…" : "Track"}
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              !matches.loading && (
                <EmptyState
                  title="No matches yet"
                  description="Complete an assessment so we can score jobs against your verified skills."
                  action={<ButtonLink href="/assessments" variant="brand">Take an assessment</ButtonLink>}
                />
              )
            )}
          </>
        )}

        {tab === "tracker" && (
          <>
            {applications.loading && <Spinner />}
            {applications.data?.length ? (
              <div className="space-y-3">
                {applications.data.map((application) => (
                  <Card key={application.id} className="flex flex-wrap items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium">{application.job.title}</p>
                        {application.auto_applied && <Badge tone="brand">auto-applied</Badge>}
                        <Badge tone={statusTone[application.status] ?? "neutral"}>{titleCase(application.status)}</Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                        {application.job.company} · {Math.round(application.match_score)}% match · added {formatDate(application.created_at)}
                      </p>
                    </div>
                    <select
                      value={application.status}
                      onChange={(e) => updateStatus(application.id, e.target.value)}
                      disabled={busy === application.id}
                      className="input w-auto py-1.5 text-sm"
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>{titleCase(status)}</option>
                      ))}
                    </select>
                  </Card>
                ))}
              </div>
            ) : (
              !applications.loading && (
                <EmptyState
                  title="No applications tracked"
                  description="Track a matched job, or let Auto-Apply queue everything above your threshold."
                  action={<Button variant="brand" onClick={() => setTab("jobs")}>Browse matches</Button>}
                />
              )
            )}
          </>
        )}

        {selected && (
          <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4" onClick={() => setSelected(null)}>
            <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold">{selected.title}</p>
                  <p className="text-sm text-[var(--color-muted)]">{selected.company} · {selected.location}</p>
                </div>
                <button onClick={() => setSelected(null)} className="text-slate-400 hover:text-slate-700">✕</button>
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700">{selected.description}</p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-slate-100 px-2.5 py-1">{titleCase(selected.job_type)}</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1">{selected.salary}</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1">{Math.round(selected.match_score ?? 0)}% match</span>
              </div>
              <div className="mt-5 flex gap-2">
                {!trackedJobIds.has(selected.id) ? (
                  <Button variant="brand" onClick={() => { track(selected); setSelected(null); }}>
                    Track application
                  </Button>
                ) : (
                  <Badge tone="success">Already tracked</Badge>
                )}
                <Button variant="ghost" onClick={() => setSelected(null)}>Close</Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Protected>
  );
}
