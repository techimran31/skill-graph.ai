"use client";

import { Protected } from "@/components/common/Protected";
import { Badge, ButtonLink, Card, PageHeader, ProgressBar, Spinner } from "@/components/common";
import { useApi } from "@/hooks/useApi";
import { ecosystemService, pointsService } from "@/services";
import { cn, formatDate, titleCase } from "@/utils";

export default function PointsPage() {
  const points = useApi(pointsService.get, []);
  const board = useApi(ecosystemService.leaderboard, []);

  const data = points.data;

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="SkillGraph Points"
          description="Earn points for learning modules, assessments, mock interviews, projects, streaks, and referrals."
        >
          <ButtonLink href="/refer-earn" variant="brand">
            Refer &amp; Earn ₹2500
          </ButtonLink>
        </PageHeader>

        {points.loading && <Spinner label="Loading rewards ledger…" />}

        {data && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-4">
              <Card>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Points Balance</p>
                <p className="mt-1 text-3xl font-semibold tabular-nums text-violet-700">{data.balance} ZP</p>
              </Card>
              <Card>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Current Tier</p>
                <p className="mt-1 text-xl font-semibold text-slate-900">{data.tier.label}</p>
                <ProgressBar value={data.tier_progress} className="mt-2.5" />
                <p className="mt-1 text-xs text-slate-500">
                  {data.next_tier ? `${data.points_to_next_tier} ZP to ${data.next_tier.label}` : "Max tier reached"}
                </p>
              </Card>
              <Card>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">This Week</p>
                <p className="mt-1 text-3xl font-semibold tabular-nums text-emerald-700">+{data.week} ZP</p>
              </Card>
              <Card>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Learning Streak</p>
                <p className="mt-1 text-3xl font-semibold tabular-nums text-orange-600">{data.discipline_days}/7 days</p>
              </Card>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <Card>
                <h2 className="text-lg font-semibold">Ways to Earn SkillGraph Points</h2>
                <div className="mt-3 space-y-2.5">
                  {data.earn_methods.map((m) => (
                    <a
                      key={m.key}
                      href={m.href}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-violet-200 hover:bg-violet-50/30"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{m.label}</p>
                        <p className="text-xs text-slate-500">{m.desc}</p>
                      </div>
                      <Badge tone="brand">{m.points}</Badge>
                    </a>
                  ))}
                </div>
              </Card>

              <Card>
                <h2 className="text-lg font-semibold">Leaderboard</h2>
                <div className="mt-3 space-y-2">
                  {(board.data?.leaderboard ?? []).map((row) => (
                    <div
                      key={`${row.rank}-${row.name}`}
                      className={cn(
                        "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm",
                        row.is_me ? "bg-violet-50 ring-1 ring-violet-200 font-semibold" : "bg-slate-50",
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 text-center font-bold text-slate-500">#{row.rank}</span>
                        <div>
                          <p className="text-slate-900">{row.name}</p>
                          <p className="text-xs text-slate-500">{row.path} · {row.streak}d streak</p>
                        </div>
                      </div>
                      <Badge tone={row.is_me ? "brand" : "neutral"}>{row.points} ZP</Badge>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <Card>
                <h2 className="text-lg font-semibold">Transaction History</h2>
                <div className="mt-3 space-y-2">
                  {data.recent.length ? (
                    data.recent.map((tx, idx) => (
                      <div key={idx} className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm">
                        <div>
                          <p className="font-medium text-slate-800">{titleCase(tx.source)}</p>
                          <p className="text-xs text-slate-500">{formatDate(tx.when)}</p>
                        </div>
                        <Badge tone="success">+{tx.points} ZP</Badge>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500">Complete an assessment or project to earn your first points.</p>
                  )}
                </div>
              </Card>

              <Card>
                <h2 className="text-lg font-semibold">Achievements &amp; Reward Milestones</h2>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {(board.data?.achievements ?? []).map((ach) => (
                    <div
                      key={ach.key}
                      className={cn(
                        "rounded-xl border p-3",
                        ach.unlocked ? "border-emerald-200 bg-emerald-50/50" : "border-slate-100 bg-slate-50",
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold">{ach.title}</p>
                        <Badge tone={ach.unlocked ? "success" : "neutral"}>
                          {ach.unlocked ? "Unlocked" : "Locked"}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{ach.desc}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        )}
      </div>
    </Protected>
  );
}
