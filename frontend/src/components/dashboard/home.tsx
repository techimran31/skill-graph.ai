"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/utils";
import { Icon } from "@/components/navbar/icons";
import type { Passport } from "@/types";
import { coachService, pointsService } from "@/services";

type Points = Awaited<ReturnType<typeof pointsService.get>>;
type Plan = Awaited<ReturnType<typeof coachService.today>>;

/* ------------------------------------------------------------------ */
/* What's New                                                          */
/* ------------------------------------------------------------------ */

const DISMISS_KEY = "ziro.whatsnew.dismissed.v1";

export function WhatsNewBanner() {
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    setHidden(window.localStorage.getItem(DISMISS_KEY) === "1");
  }, []);

  if (hidden) return null;

  return (
    <section id="whats-new" className="relative rounded-2xl border border-amber-200 bg-[#fffdf7] p-5 sm:p-6">
      <button
        type="button"
        aria-label="Dismiss announcements"
        onClick={() => {
          window.localStorage.setItem(DISMISS_KEY, "1");
          setHidden(true);
        }}
        className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-amber-50 hover:text-slate-600"
      >
        <Icon name="close" className="h-4 w-4" />
      </button>

      <div className="flex gap-4">
        <span className="hidden h-11 w-11 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-600 sm:grid">
          <Icon name="sparkles" className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="text-[15px] font-bold text-slate-900">🎉 New Ways to Earn SkillGraph Points</p>
          <p className="mt-1 text-[13px] text-slate-600">
            We just wired up more activities into the SkillGraph Points economy. Earn ZP by:
          </p>
          <div className="mt-3 grid gap-x-10 gap-y-1.5 sm:grid-cols-2">
            {[
              "Completing Assignments",
              "Practicing with Ayan",
              "Using Zaara",
              "Completing Recording Quizzes",
              "Maintaining Attendance",
              "Practicing in SkillGraph Lab",
            ].map((item) => (
              <p key={item} className="flex items-center gap-2 text-[13px] text-slate-700">
                <span className="h-1 w-1 rounded-full bg-amber-500" />
                {item}
              </p>
            ))}
          </div>
          <p className="mt-3 text-[13px] font-semibold text-slate-800">
            Start earning today and unlock rewards faster.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <a
              href="#ziro-points"
              className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-[13px] font-semibold text-white hover:bg-violet-700"
            >
              View All Earning Methods
              <Icon name="arrow" className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={() => {
                window.localStorage.setItem(DISMISS_KEY, "1");
                setHidden(true);
              }}
              className="text-[13px] font-medium text-slate-500 hover:text-slate-700"
            >
              Maybe later
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Greeting + target role                                             */
/* ------------------------------------------------------------------ */

export function GreetingBanner({ name }: { name: string }) {
  const hour = new Date().getHours();
  const part = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";
  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#fff2e2] via-[#fdeef1] to-[#ece2ff] px-6 py-6 sm:px-8 sm:py-7">
      <div className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-amber-700">
        <span className="grid h-6 w-6 place-items-center rounded-full bg-white/80 text-amber-600">
          <Icon name="sparkles" className="h-3.5 w-3.5" />
        </span>
        Today
      </div>
      <h1 className="mt-2 text-[28px] font-semibold tracking-tight text-slate-900 sm:text-[32px]">
        {part}, {name} 👋
      </h1>
      <p className="mt-1 text-[14px] text-slate-600">Let&apos;s make today count.</p>
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full opacity-60 blur-2xl"
        style={{ background: "radial-gradient(circle, rgba(167,139,250,0.55), transparent 70%)" }}
      />
    </section>
  );
}

export function TargetRolePill({ role }: { role: string | null | undefined }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-[#fff8f0] px-3.5 py-1.5 text-[12.5px] font-medium text-orange-800">
        <Icon name="target" className="h-3.5 w-3.5 text-orange-500" />
        {role ? (
          <>
            Target role: <strong className="font-semibold">{role}</strong>
          </>
        ) : (
          "Set your target role to unlock role fit"
        )}
        <Link href="/role-fit" className="ml-1 rounded-full border border-orange-300 px-2 py-0.5 text-[11px] font-semibold hover:bg-orange-100">
          {role ? "Change" : "Set role"}
        </Link>
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* AI Career Coach                                                    */
/* ------------------------------------------------------------------ */

export function CoachCard({ plan }: { plan: Plan | null }) {
  const completed = plan?.completed ?? 0;
  const total = plan?.total ?? 5;
  const percent = total ? Math.round((completed / total) * 100) : 0;

  return (
    <section className="rounded-2xl border border-violet-100 bg-gradient-to-br from-white via-[#fbf8ff] to-[#f3ecff] p-5 sm:p-6">
      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <div>
          <div className="flex items-start gap-3.5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-md shadow-violet-200">
              <Icon name="bot" className="h-5 w-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-violet-700">
                  SkillGraph Daily · AI Career Coach
                </p>
                <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-semibold text-violet-700">
                  Personalized
                </span>
              </div>
              <h2 className="mt-1 text-[20px] font-semibold leading-tight tracking-tight text-slate-900">
                Your AI Career Coach has planned your day.
              </h2>
            </div>
          </div>

          <p className="mt-3 max-w-xl text-[13.5px] leading-6 text-slate-600">
            {plan?.summary ?? "Let's build your plan from your verified skills and target role."}
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-violet-100 bg-white/80 px-4 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Today</p>
              <p className="mt-0.5 text-[15px] font-semibold text-slate-900">
                {completed}/{total} completed
              </p>
            </div>
            <div className="rounded-xl border border-violet-100 bg-white/80 px-4 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Last 48 hours</p>
              <p className="mt-0.5 truncate text-[15px] font-semibold text-slate-900">
                {plan?.last_48h ?? "No recent activity"}
              </p>
            </div>
          </div>

          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-violet-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-slate-500">Top 5 progress · based on verified SkillGraph.AI activity</p>
        </div>

        <div className="flex flex-col">
          <ul className="space-y-2">
            {(plan?.tasks ?? []).slice(0, 5).map((task) => (
              <li key={task.id}>
                <Link
                  href={task.href}
                  className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-white px-3 py-2 text-[12.5px] text-slate-700 transition hover:border-violet-300 hover:text-violet-800"
                >
                  <span
                    className={cn(
                      "grid h-4 w-4 shrink-0 place-items-center rounded-full border",
                      task.done ? "border-violet-600 bg-violet-600 text-white" : "border-slate-300 text-transparent",
                    )}
                  >
                    <Icon name="check" className="h-3 w-3" />
                  </span>
                  <span className="truncate">{task.label}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/agent-studio?agent=career-ai" className="mt-2 text-[12px] font-semibold text-violet-700 hover:underline">
            View all {total}
          </Link>
          <Link
            href="/agent-studio?agent=career-ai"
            className="mt-2.5 inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-[13.5px] font-semibold text-white transition hover:bg-violet-700"
          >
            Start Today&apos;s Plan
            <Icon name="arrow" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Quick access                                                       */
/* ------------------------------------------------------------------ */

const SHORTCUTS = [
  { label: "Ask SkillGraph AI", href: "/agent-studio", icon: "message", bg: "bg-violet-100", fg: "text-violet-600" },
  { label: "Career Vault", href: "/ziroworkspace", icon: "file", bg: "bg-indigo-100", fg: "text-indigo-600" },
  { label: "Assessments", href: "/assessments", icon: "list", bg: "bg-sky-100", fg: "text-sky-600" },
  { label: "Projects", href: "/ziroworkspace", icon: "rocket", bg: "bg-orange-100", fg: "text-orange-600" },
  { label: "Apply Jobs", href: "/auto-apply", icon: "zap", bg: "bg-amber-100", fg: "text-amber-600" },
  { label: "Hackathons", href: "/dashboard#hackathons", icon: "trophy", bg: "bg-rose-100", fg: "text-rose-500" },
  { label: "RoleFit", href: "/role-fit", icon: "target", bg: "bg-fuchsia-100", fg: "text-fuchsia-600" },
  { label: "Internships", href: "/internship", icon: "building", bg: "bg-emerald-100", fg: "text-emerald-600" },
  { label: "Placement Hub", href: "/skill-passport", icon: "graduation", bg: "bg-blue-100", fg: "text-blue-600" },
];

export function QuickAccess() {
  return (
    <section>
      <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-500">Shortcuts</p>
      <h2 className="mt-1 text-[20px] font-semibold tracking-tight">Quick Access</h2>
      <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-5 lg:grid-cols-9">
        {SHORTCUTS.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="flex flex-col items-center gap-2 rounded-2xl bg-white px-2 py-4 text-center shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-slate-100 transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className={cn("grid h-10 w-10 place-items-center rounded-xl", item.bg, item.fg)}>
              <Icon name={item.icon} className="h-5 w-5" />
            </span>
            <span className="text-[11.5px] font-medium leading-tight text-slate-700">{item.label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* HackHub                                                            */
/* ------------------------------------------------------------------ */

const HACKATHONS = [
  {
    title: "NASA Space Apps Challenge 2026",
    org: "NASA",
    tag: "Global Awards judged by NASA and partners",
    days: 3,
  },
  {
    title: "Code for a Billion: Bharat Agentic-AI Hackathon 2026",
    org: "Code for India",
    tag: "₹18 lakh cash prizes",
    days: 6,
  },
  {
    title: "Homingo Hack Days: AI Engineering Hackathon",
    org: "Homingo",
    tag: "₹5,000 top prize + certificates & perks",
    days: 10,
  },
];

export function HackHub({
  readiness,
  disciplineDays,
}: {
  readiness: number;
  disciplineDays: number;
}) {
  return (
    <section id="hackathons" className="scroll-mt-24">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-500">SkillGraph HackHub</p>
          <h2 className="mt-1 text-[20px] font-semibold tracking-tight">Hackathons for you</h2>
        </div>
        <Link href="/internship" className="flex items-center gap-1 text-[12.5px] font-semibold text-orange-600 hover:underline">
          See all <Icon name="arrow" className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-3 overflow-hidden rounded-2xl bg-white ring-1 ring-slate-100">
        {HACKATHONS.map((hackathon) => (
          <Link
            key={hackathon.title}
            href="/internship"
            className="group flex items-start gap-3.5 border-b border-slate-100 px-4 py-4 last:border-0 hover:bg-amber-50/40 sm:px-5"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-500">
              <Icon name="trophy" className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14.5px] font-semibold text-slate-900">{hackathon.title}</span>
              <span className="mt-0.5 block text-[12px] text-slate-500">{hackathon.org}</span>
              <span className="mt-1.5 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-orange-500 px-2.5 py-0.5 text-[10.5px] font-semibold text-white">
                  {hackathon.tag}
                </span>
                <span className="flex items-center gap-1 text-[11px] font-medium text-rose-600">
                  <Icon name="calendar" className="h-3 w-3" />
                  Closes in {hackathon.days} days
                </span>
              </span>
            </span>
            <Icon name="arrow" className="mt-2 h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-orange-500" />
          </Link>
        ))}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-white p-5 ring-1 ring-slate-100">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-600 text-white">
            <Icon name="trending" className="h-[18px] w-[18px]" />
          </span>
          <p className="mt-3 text-[10.5px] font-bold uppercase tracking-wide text-slate-500">Career Readiness</p>
          <p className="mt-1 text-[26px] font-semibold leading-none tracking-tight">
            {Math.round(readiness)}
            <span className="ml-0.5 text-[15px] font-medium text-slate-400">%</span>
          </p>
          <p className="mt-1 text-[11.5px] text-slate-500">Overall</p>
        </div>
        <div className="rounded-2xl bg-white p-5 ring-1 ring-slate-100">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-orange-500 text-white">
            <Icon name="calendar" className="h-[18px] w-[18px]" />
          </span>
          <p className="mt-3 text-[10.5px] font-bold uppercase tracking-wide text-slate-500">Discipline</p>
          <p className="mt-1 text-[26px] font-semibold leading-none tracking-tight">
            {disciplineDays}
            <span className="ml-0.5 text-[15px] font-medium text-slate-400">/7 days</span>
          </p>
          <p className="mt-1 text-[11.5px] text-slate-500">
            {disciplineDays >= 5 ? "Great consistency" : "Needs more action"}
          </p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Progress                                                           */
/* ------------------------------------------------------------------ */

export function ProgressSection({
  passport,
}: {
  passport: Passport | null;
}) {
  const assessed = passport?.assessments_completed ?? 0;
  const skills = passport?.skills.length ?? 0;

  return (
    <section id="progress" className="scroll-mt-24">
      <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-500">Progress</p>
      <h2 className="mt-1 text-[20px] font-semibold tracking-tight">Your progress</h2>
      <div className="mt-3 rounded-2xl bg-white p-5 ring-1 ring-slate-100">
        <div className="rounded-xl border-l-[3px] border-orange-300 bg-orange-50/30 px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-violet-100 text-violet-600">
              <Icon name="list" className="h-4 w-4" />
            </span>
            <p className="text-[15px] font-semibold">Skill Assessment Progress</p>
          </div>
          <p className="mt-2.5 text-[12.5px] text-slate-600">
            Topics Assessed: <span className="font-semibold text-slate-800">{skills || "—"}</span>
            {assessed > 0 && <span className="ml-2 text-slate-500">· {assessed} attempts</span>}
          </p>
          <p className="mt-1 text-[12.5px] text-slate-600">
            Take topic-wise assessments to discover strengths and weak areas.
          </p>
          <Link
            href="/assessments"
            className="mt-3 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-violet-700"
          >
            Take Skill Assessment
            <Icon name="arrow" className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Ziro Points                                                        */
/* ------------------------------------------------------------------ */

const EARN_ICONS: Record<string, string> = {
  zaara: "mic",
  assignment: "file",
  rolefit: "target",
  ayan: "mic",
  zilolab: "flask",
  aptitude: "zap",
  quiz: "play",
  attendance: "calendar",
};

export function Rewards({ points }: { points: Points | null }) {
  const balance = points?.balance ?? 0;
  const earn = points?.earn_methods ?? [];

  return (
    <section id="ziro-points" className="scroll-mt-24">
      <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-500">Rewards</p>
      <h2 className="mt-1 text-[20px] font-semibold tracking-tight">SkillGraph Points</h2>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-violet-100 bg-violet-50/60 px-5 py-3.5">
        <p className="text-[13px] text-slate-700">
          {balance > 0
            ? "Every verified activity adds ZP. Spend it on premium AI features."
            : "Your activity earns ZP. Start with an assessment to open your wallet."}
        </p>
        <div className="flex gap-2">
          <a
            href="#earn-zp"
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-violet-700"
          >
            <Icon name="zap" className="h-4 w-4" />
            Earn ZP
          </a>
          <a
            href="#earn-zp"
            className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[12.5px] font-semibold text-slate-700 hover:bg-slate-50"
          >
            See Tasks
          </a>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 via-violet-600 to-fuchsia-500 p-5 text-white sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white/15">
              <Icon name="coins" className="h-[18px] w-[18px]" />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-white/80">SkillGraph Wallet</p>
              <p className="text-[11.5px] text-white/70">from {points?.tier.min ?? 0} ZP</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold">
            <Icon name="sparkles" className="h-3.5 w-3.5" />
            {points?.tier.label ?? "Starter Tier"}
          </span>
        </div>

        <p className="mt-4 text-[11px] font-medium uppercase tracking-wide text-white/70">Current Balance</p>
        <p className="text-[38px] font-semibold leading-none tracking-tight">
          {balance}
          <span className="ml-1 text-[14px] font-medium text-white/70">ZP</span>
        </p>

        <div className="mt-4">
          <p className="text-[11.5px] text-white/80">
            {points?.next_tier_at
              ? `${points.points_to_next_tier} ZP to ${points.next_tier?.label ?? "next tier"}`
              : "Top tier reached"}
          </p>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/25">
            <div
              className="h-full rounded-full bg-white transition-all"
              style={{ width: `${points?.tier_progress ?? 0}%` }}
            />
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-white/60">
            <span>{points?.tier.min ?? 0}</span>
            <span>{points?.next_tier_at ?? "Max"}</span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            ["Today", `${points?.today ?? 0} ZP`],
            ["This week", `${points?.week ?? 0} ZP`],
            ["Lifetime", `+${points?.lifetime ?? 0} ZP`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg bg-white/10 px-3 py-2">
              <p className="text-[9.5px] font-medium uppercase tracking-wide text-white/60">{label}</p>
              <p className="mt-0.5 text-[13px] font-semibold">{value}</p>
            </div>
          ))}
        </div>
      </div>

      <details open className="group mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-3.5 text-[14px] font-medium text-slate-800">
          Ways to earn &amp; spend ZP
          <Icon name="chevron" className="h-4 w-4 text-slate-400 transition group-open:rotate-180" />
        </summary>
        <div id="earn-zp" className="grid gap-6 border-t border-slate-100 p-5 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-wide text-slate-500">Earn</p>
                <p className="text-[17px] font-semibold">Earn ZP Today</p>
              </div>
              <Link href="/role-fit" className="text-[11.5px] font-semibold text-violet-700 hover:underline">
                More ways to earn →
              </Link>
            </div>
            <ul className="mt-3 space-y-2">
              {earn.map((method, index) => (
                <li key={method.key}>
                  <Link
                    href={method.href}
                    className={cn(
                      "flex items-center gap-3 rounded-xl border px-3.5 py-2.5 transition hover:border-violet-200 hover:bg-violet-50/40",
                      index === 0 ? "border-orange-200 bg-orange-50/50" : "border-slate-100",
                    )}
                  >
                    <span
                      className={cn(
                        "grid h-9 w-9 shrink-0 place-items-center rounded-full",
                        index === 0 ? "bg-orange-500 text-white" : "bg-emerald-50 text-emerald-600",
                      )}
                    >
                      <Icon name={EARN_ICONS[method.key] ?? "zap"} className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5 text-[13px] font-medium text-slate-900">
                        {index === 0 && (
                          <span className="text-[9.5px] font-bold uppercase tracking-wide text-orange-600">
                            ★ Recommended
                          </span>
                        )}
                      </span>
                      <span className="block truncate text-[13px] font-medium text-slate-900">{method.label}</span>
                      <span className="block truncate text-[11px] text-slate-500">{method.desc}</span>
                    </span>
                    <span className="shrink-0 text-[11.5px] font-semibold text-emerald-700">{method.points}</span>
                    <Icon name="arrow" className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[10.5px] leading-4 text-slate-500">
              Watching recorded classes does not directly earn ZP. Complete the recording quiz to earn eligible ZP.
            </p>
          </div>

          <div>
            <div>
              <p className="text-[10.5px] font-bold uppercase tracking-wide text-slate-500">Rewards</p>
              <p className="text-[17px] font-semibold">Spend Your ZP</p>
            </div>
            <div className="mt-3 rounded-2xl bg-gradient-to-br from-violet-700 to-fuchsia-600 p-5 text-white">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/15">
                    <Icon name="sparkles" className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-white/80">
                      Premium AI feature
                    </p>
                    <p className="text-[16px] font-semibold">AI Resume Review</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[15px] font-bold">10 ZP</p>
                  <p className="text-[9.5px] text-white/70">per review</p>
                </div>
              </div>
              <p className="mt-2.5 text-[12px] leading-5 text-white/85">
                Turn your resume into a role-specific, ATS-ready document using any job description.
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {["JD analysis", "ATS score", "Line-by-line tips", "Skill extraction"].map((tag) => (
                  <span key={tag} className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium">
                    {tag}
                  </span>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link
                  href="/resume"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-[12px] font-semibold text-violet-800 hover:bg-violet-50"
                >
                  <Icon name="sparkles" className="h-3.5 w-3.5" />
                  Open Resume AI
                </Link>
                <Link href="/pricing" className="self-center text-[11.5px] font-semibold text-white/90 hover:underline">
                  View history
                </Link>
              </div>
            </div>
            <Link
              href="/pricing"
              className="mt-3 flex items-center gap-3 rounded-xl border border-slate-100 bg-white px-4 py-3 hover:border-violet-200"
            >
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-violet-100 text-violet-600">
                <Icon name="coins" className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-[13px] font-semibold">Explore ZP Uses</span>
                <span className="block text-[11px] text-slate-500">
                  Use ZP for SkillGraph.AI access and available AI-powered tools.
                </span>
              </span>
            </Link>
          </div>
        </div>
      </details>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* AI Team                                                            */
/* ------------------------------------------------------------------ */

const TEAM = [
  {
    key: "zaara",
    name: "Zaara",
    role: "Communication Coach",
    status: "LIVE",
    icon: "languages",
    avatar: "from-violet-400 to-fuchsia-400",
    accent: "text-violet-700",
    bullets: ["Live voice-based English drills", "Instant pronunciation feedback", "Interview-style conversation practice"],
    cta: "Start Speaking",
    href: "/agent-studio?agent=zaara",
  },
  {
    key: "ayan",
    name: "Ayan",
    role: "Interview Coach",
    status: "LIVE",
    icon: "mic",
    avatar: "from-sky-400 to-blue-500",
    accent: "text-blue-700",
    bullets: ["Role-specific mock interviews", "Structured feedback & scores", "Track readiness over time"],
    cta: "Start Interview",
    href: "/agent-studio?agent=ayan",
  },
  {
    key: "veda",
    name: "Veda",
    role: "Learning Mentor",
    status: "LIVE",
    icon: "brain",
    avatar: "from-amber-400 to-orange-500",
    accent: "text-orange-700",
    bullets: ["Concept and learning support", "Personalized next-step guidance", "Connect learning with career goals"],
    cta: "Ask Veda",
    href: "/agent-studio?agent=veda",
  },
  {
    key: "resume-ai",
    name: "Resume AI",
    role: "Resume Expert",
    status: "AVAILABLE",
    icon: "file",
    avatar: "from-emerald-400 to-teal-500",
    accent: "text-emerald-700",
    bullets: ["JD-based resume tailoring", "ATS-ready formatting", "Line-by-line rewrite suggestions"],
    cta: "Improve Resume",
    href: "/resume",
  },
  {
    key: "career-ai",
    name: "Career AI",
    role: "Career Mentor",
    status: "AVAILABLE",
    icon: "compass",
    avatar: "from-rose-400 to-red-500",
    accent: "text-rose-700",
    bullets: ["Personalized career roadmap", "Skill-gap analysis", "Weekly action nudges"],
    cta: "Ask Now",
    href: "/agent-studio?agent=career-ai",
  },
  {
    key: "skill-ai",
    name: "Skill AI",
    role: "Skill Trainer",
    status: "AVAILABLE",
    icon: "target",
    avatar: "from-violet-500 to-purple-600",
    accent: "text-purple-700",
    bullets: ["Role-fit skill map", "Micro-assessments per skill", "Curated practice paths"],
    cta: "Explore",
    href: "/agent-studio?agent=skill-ai",
  },
  {
    key: "placement-ai",
    name: "Placement AI",
    role: "Placement Guide",
    status: "AVAILABLE",
    icon: "briefcase",
    avatar: "from-orange-400 to-amber-500",
    accent: "text-orange-700",
    bullets: ["Readiness signals across skills", "Recommended companies & roles", "Placement-ready checklist"],
    cta: "Open",
    href: "/agent-studio?agent=placement-ai",
  },
  {
    key: "build-ai",
    name: "BuildAI",
    role: "Project Mentor",
    status: "LIVE",
    icon: "rocket",
    avatar: "from-red-400 to-orange-500",
    accent: "text-red-700",
    bullets: ["Blueprint-guided project builds", "Weekly sprints & task tracking", "Mentor reviews on submissions"],
    cta: "Start Building",
    href: "/agent-studio?agent=build-ai",
  },
  {
    key: "company-sets",
    name: "CompanySets",
    role: "Interview Prep AI",
    status: "AVAILABLE",
    icon: "building",
    avatar: "from-blue-400 to-indigo-500",
    accent: "text-blue-700",
    bullets: ["Role-specific question sets", "AI-graded answers with rubric", "Track scores across companies"],
    cta: "Practice Now",
    href: "/agent-studio?agent=company-sets",
  },
  {
    key: "apply-jobs",
    name: "Apply Jobs",
    role: "Job Match AI",
    status: "LIVE",
    icon: "zap",
    avatar: "from-amber-400 to-yellow-500",
    accent: "text-amber-700",
    bullets: ["Curated job matches", "One-click application flow", "Track your applications"],
    cta: "Explore Jobs",
    href: "/agent-studio?agent=apply-jobs",
  },
];

export function AITeam() {
  return (
    <section id="ai-team" className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-500">
            Your AI team · Available 24×7
          </p>
          <h2 className="mt-1 text-[20px] font-semibold tracking-tight">Meet Your AI Team</h2>
        </div>
        <p className="text-[12px] text-slate-500">Pick the right mentor for your current task</p>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {TEAM.map((agent) => (
          <div
            key={agent.key}
            className="flex flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br text-white shadow-inner",
                    agent.avatar,
                  )}
                >
                  <Icon name={agent.icon} className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[15px] font-semibold leading-tight">{agent.name}</p>
                  <p className="text-[11.5px] text-slate-500">{agent.role}</p>
                </div>
              </div>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[9px] font-bold tracking-wide",
                  agent.status === "LIVE"
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-violet-50 text-violet-600",
                )}
              >
                {agent.status}
              </span>
            </div>

            <ul className="mt-3 flex-1 space-y-1.5">
              {agent.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2 text-[12px] leading-5 text-slate-600">
                  <Icon
                    name="check"
                    className={cn("mt-0.5 h-3.5 w-3.5 shrink-0", agent.accent)}
                  />
                  {bullet}
                </li>
              ))}
            </ul>

            <div className="mt-4 flex items-end justify-between border-t border-slate-100 pt-3">
              <div>
                <Link href={agent.href} className={cn("text-[12.5px] font-semibold hover:underline", agent.accent)}>
                  {agent.cta}
                </Link>
                <p className="text-[10.5px] text-slate-400">Ready to help</p>
              </div>
              <Link
                href={agent.href}
                aria-label={`Open ${agent.name}`}
                className={cn(
                  "grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br text-white transition hover:opacity-90",
                  agent.avatar,
                )}
              >
                <Icon name="arrow" className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
