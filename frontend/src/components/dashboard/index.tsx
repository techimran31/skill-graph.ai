"use client";

import { useAuth } from "@/context/AuthContext";
import { cn, titleCase } from "@/utils";
import { ProgressBar } from "@/components/common";

export function StatCard({
  label,
  value,
  hint,
  tone = "brand",
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: "brand" | "success" | "warn";
}) {
  const dot = { brand: "bg-violet-500", success: "bg-emerald-500", warn: "bg-amber-500" }[tone];
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2">
        <span className={cn("h-1.5 w-1.5 rounded-full", dot)} />
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      </div>
      <p className="mt-2.5 text-2xl font-semibold tabular-nums tracking-tight">{value}</p>
      {hint && <p className="mt-1 text-xs text-[var(--color-muted)]">{hint}</p>}
    </div>
  );
}

export function SkillBars({
  skills,
  limit = 8,
}: {
  skills: { skill: string; score: number }[];
  limit?: number;
}) {
  if (!skills.length) {
    return <p className="text-sm text-[var(--color-muted)]">No skill scores yet — take an assessment first.</p>;
  }
  return (
    <ul className="space-y-3.5">
      {skills.slice(0, limit).map((s) => (
        <li key={s.skill}>
          <div className="mb-1 flex items-center justify-between text-sm">
            <span className="font-medium text-slate-700">{titleCase(s.skill)}</span>
            <span className="tabular-nums text-xs text-slate-500">{Math.round(s.score)}</span>
          </div>
          <ProgressBar value={s.score} />
        </li>
      ))}
    </ul>
  );
}

export function Greeting() {
  const { user } = useAuth();
  const hour = new Date().getHours();
  const part = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return (
    <p className="text-sm text-[var(--color-muted)]">
      {part}, <span className="font-medium text-slate-800">{user?.full_name.split(" ")[0]}</span> — here's where
      you stand today.
    </p>
  );
}
