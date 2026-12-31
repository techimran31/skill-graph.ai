"use client";

import Link from "next/link";
import { Protected } from "@/components/common/Protected";
import { Badge, ButtonLink, Card, ErrorNote, ProgressBar, Spinner } from "@/components/common";
import { Icon } from "@/components/navbar/icons";
import { useAuth } from "@/context/AuthContext";
import { useApi } from "@/hooks/useApi";
import {
  assessmentService,
  coachService,
  ecosystemService,
  learningService,
  passportService,
  pointsService,
} from "@/services";
import { cn, titleCase } from "@/utils";

function DashboardContent() {
  const { user } = useAuth();
  const points = useApi(pointsService.get, []);
  const plan = useApi(coachService.today, []);
  const passport = useApi(passportService.mine, []);
  const paths = useApi(ecosystemService.careerPaths, []);
  const assessments = useApi(assessmentService.list, []);
  const recs = useApi(learningService.recommendations, []);
  const board = useApi(ecosystemService.leaderboard, []);

  const passportData = passport.data ?? null;
  const selectedPath =
    paths.data?.paths.find((p) => p.is_selected) ?? paths.data?.paths[0] ?? null;

  const skillsCompleted = (passportData?.skills ?? []).filter((s) => s.score >= 60).length;
  const skillsRemaining = Math.max((passportData?.skills ?? []).length - skillsCompleted, 0);
  const readiness = Math.round(passportData?.readiness_score ?? 0);
  const streak = points.data?.discipline_days ?? 0;
  const zpBalance = points.data?.balance ?? 0;
  const overallProgress = selectedPath?.progress_pct ?? Math.round(passportData?.overall_score ?? 0);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="space-y-6">
        {/* Hero Greeting & Selected Career Path */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#f6f3ff] via-[#fdf2f8] to-[#eef6ff] p-6 ring-1 ring-violet-100 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-violet-700 shadow-sm">
                <Icon name="sparkles" className="h-3.5 w-3.5 text-violet-600" />
                My Journey · SkillGraph.AI
              </span>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                {greeting}, {user?.full_name.split(" ")[0] ?? "Learner"}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {selectedPath
                  ? `Active Career Path: ${selectedPath.title} (${selectedPath.completed_modules}/${selectedPath.total_modules} modules completed)`
                  : "Select a career path to personalize your learning roadmap and job matches."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <ButtonLink href="/my-path" variant="brand" size="sm">
                {selectedPath ? "View My Path" : "Choose Career Path"}
              </ButtonLink>
              <ButtonLink href="/careerpilot/career-coach" variant="ghost" size="sm">
                CareerCoach Agent
              </ButtonLink>
            </div>
          </div>
        </section>

        {passport.error && <ErrorNote message={passport.error} />}

        {/* Top KPI Metrics */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Card className="p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Overall Progress</p>
            <p className="mt-1.5 text-2xl font-semibold tabular-nums text-slate-900">{overallProgress}%</p>
            <ProgressBar value={overallProgress} className="mt-2.5" />
          </Card>

          <Card className="p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Career Readiness</p>
            <p className="mt-1.5 text-2xl font-semibold tabular-nums text-violet-700">{readiness}%</p>
            <p className="mt-1 text-xs text-slate-500">{passportData?.readiness_label ?? "Building baseline"}</p>
          </Card>

          <Card className="p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Skills Mastered</p>
            <p className="mt-1.5 text-2xl font-semibold tabular-nums text-emerald-700">
              {skillsCompleted}
              <span className="ml-1.5 text-sm font-normal text-slate-500">/ {skillsCompleted + skillsRemaining}</span>
            </p>
            <p className="mt-1 text-xs text-slate-500">{skillsRemaining} remaining to target</p>
          </Card>

          <Card className="p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Learning Streak</p>
            <p className="mt-1.5 text-2xl font-semibold tabular-nums text-orange-600">{streak} / 7 days</p>
            <p className="mt-1 text-xs text-slate-500">
              {plan.data ? `${plan.data.completed}/${plan.data.total} daily goals done` : "Daily goals active"}
            </p>
          </Card>

          <Card className="p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">SkillGraph Points</p>
            <p className="mt-1.5 text-2xl font-semibold tabular-nums text-amber-600">{zpBalance} ZP</p>
            <Link href="/points" className="mt-1 inline-block text-xs font-semibold text-violet-700 hover:underline">
              {points.data?.tier.label ?? "Starter Tier"} →
            </Link>
          </Card>
        </section>

        {/* Daily Goals + AI Career Recommendations */}
        <section className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
          <Card>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-violet-700">Daily Goals</p>
                <h2 className="mt-0.5 text-lg font-semibold">Today&apos;s Action Plan</h2>
              </div>
              <Badge tone="brand">
                {plan.data?.completed ?? 0}/{plan.data?.total ?? 5} completed
              </Badge>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              {plan.data?.summary ?? "Complete your daily goals to build your streak and readiness."}
            </p>
            <ul className="mt-4 space-y-2">
              {(plan.data?.tasks ?? []).map((task) => (
                <li key={task.id}>
                  <Link
                    href={task.href}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 transition hover:border-violet-200 hover:bg-violet-50/40"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={cn(
                          "grid h-5 w-5 shrink-0 place-items-center rounded-full border",
                          task.done
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-slate-300 bg-white text-transparent",
                        )}
                      >
                        <Icon name="check" className="h-3 w-3" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-800">{task.label}</p>
                        <p className="text-xs text-slate-500">{task.hint}</p>
                      </div>
                    </div>
                    <Icon name="arrow" className="h-4 w-4 shrink-0 text-slate-400" />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="bg-gradient-to-br from-white via-violet-50/30 to-indigo-50/40">
            <p className="text-[11px] font-bold uppercase tracking-wide text-violet-700">
              Personalized AI Recommendations
            </p>
            <h2 className="mt-0.5 text-lg font-semibold">Next Best Career Moves</h2>
            {passport.loading ? (
              <Spinner />
            ) : (
              <ul className="mt-3 space-y-2.5">
                {(passportData?.recommendations?.length
                  ? passportData.recommendations
                  : [
                      "Select your primary career path in My Path to unlock a tailored roadmap.",
                      "Complete a Skill Assessment to generate your verified Skill Passport.",
                      "Use CareerPilot AI to optimize your resume and LinkedIn profile.",
                    ]
                ).map((rec, i) => (
                  <li key={i} className="flex gap-2.5 rounded-xl bg-white p-3 text-sm text-slate-700 ring-1 ring-slate-100">
                    <Icon name="sparkles" className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <ButtonLink href="/careerpilot/career-coach" variant="brand" size="sm">
                Ask CareerCoach Agent
              </ButtonLink>
              <ButtonLink href="/placement-readiness" variant="ghost" size="sm">
                Check Placement Readiness
              </ButtonLink>
            </div>
          </Card>
        </section>

        {/* Upcoming Assessments & Recommended Learning */}
        <section className="grid gap-5 lg:grid-cols-2">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Examinations</p>
                <h2 className="mt-0.5 text-lg font-semibold">Upcoming Assessments &amp; Exams</h2>
              </div>
              <Link href="/assessments" className="text-xs font-semibold text-violet-700 hover:underline">
                View all →
              </Link>
            </div>
            <div className="mt-3 space-y-2.5">
              {(assessments.data ?? []).slice(0, 4).map((a) => (
                <Link
                  key={a.id}
                  href={`/assessments/${a.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-violet-200 hover:bg-violet-50/30"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{a.title}</p>
                    <p className="text-xs text-slate-500">
                      {titleCase(a.type)} · {a.duration_minutes} min
                    </p>
                  </div>
                  <Badge tone="neutral">Start</Badge>
                </Link>
              ))}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Learning</p>
                <h2 className="mt-0.5 text-lg font-semibold">Recommended Activities</h2>
              </div>
              <Link href="/my-path" className="text-xs font-semibold text-violet-700 hover:underline">
                My Path →
              </Link>
            </div>
            <div className="mt-3 space-y-2.5">
              {(recs.data ?? []).slice(0, 4).map((course) => (
                <Link
                  key={course.id}
                  href="/my-path"
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-violet-200 hover:bg-violet-50/30"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{course.title}</p>
                    <p className="text-xs text-slate-500">
                      {titleCase(course.skill)} · {course.level} · {course.duration_hours}h
                    </p>
                  </div>
                  <Badge tone="brand">Priority {course.priority ?? 1}</Badge>
                </Link>
              ))}
              {!recs.data?.length && (
                <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                  Take a skill assessment or select a career path to get personalized learning recommendations.
                </p>
              )}
            </div>
          </Card>
        </section>

        {/* Recent Activities & Achievements */}
        <section className="grid gap-5 lg:grid-cols-2">
          <Card>
            <h2 className="text-lg font-semibold">Recent Activities</h2>
            <div className="mt-3 space-y-2">
              {(points.data?.recent ?? []).length ? (
                points.data!.recent.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm">
                    <span className="font-medium text-slate-700">{titleCase(item.source)}</span>
                    <Badge tone="success">+{item.points} ZP</Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">No recent activity yet. Start an assessment or lab challenge!</p>
              )}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Achievements &amp; Milestones</h2>
              <Link href="/points" className="text-xs font-semibold text-violet-700 hover:underline">
                Leaderboard →
              </Link>
            </div>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {(board.data?.achievements ?? []).map((ach) => (
                <div
                  key={ach.key}
                  className={cn(
                    "rounded-xl border p-3",
                    ach.unlocked ? "border-emerald-200 bg-emerald-50/50" : "border-slate-100 bg-slate-50/60 opacity-75",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-900">{ach.title}</p>
                    <Badge tone={ach.unlocked ? "success" : "neutral"}>
                      {ach.unlocked ? "Unlocked" : "Locked"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{ach.desc}</p>
                </div>
              ))}
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Protected>
      <DashboardContent />
    </Protected>
  );
}
