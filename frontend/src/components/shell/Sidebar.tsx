"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useApi } from "@/hooks/useApi";
import { pointsService } from "@/services";
import { cn } from "@/utils";
import { Icon } from "@/components/navbar/icons";
import { useAuth } from "@/context/AuthContext";

type Item = {
  label: string;
  href: string;
  icon: string;
  pointsBadge?: boolean;
};

type Group = { title: string; items: Item[] };

const GROUPS: Group[] = [
  {
    title: "MY JOURNEY",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: "grid" },
      { label: "My Path", href: "/my-path", icon: "route" },
      { label: "Career Progress", href: "/career-progress", icon: "trending" },
      { label: "Skill Passport", href: "/skill-passport", icon: "idcard" },
      { label: "SkillGraph Points", href: "/points", icon: "coins", pointsBadge: true },
      { label: "Refer & Earn ₹2500", href: "/refer-earn", icon: "users" },
    ],
  },
  {
    title: "PRACTICE",
    items: [
      { label: "Aptitude Practice", href: "/practice/aptitude", icon: "brain" },
      { label: "SkillGraph Lab", href: "/zilolab", icon: "flask" },
      { label: "AI Mentors", href: "/ai-mentors", icon: "bot" },
      { label: "AI Tools", href: "/ai-tools", icon: "zap" },
    ],
  },
  {
    title: "EXAMS",
    items: [
      { label: "RoleFit Exams", href: "/role-fit", icon: "target" },
      { label: "CompanySets", href: "/company-sets", icon: "building" },
      { label: "Skill Assessments", href: "/assessments", icon: "list" },
      { label: "Placement Readiness", href: "/placement-readiness", icon: "shield" },
      { label: "My Results", href: "/my-results", icon: "chart" },
    ],
  },
  {
    title: "BUILD & PORTFOLIO",
    items: [
      { label: "BuildAI Projects", href: "/buildai-projects", icon: "rocket" },
      { label: "Agent Studio", href: "/agent-studio", icon: "sparkles" },
      { label: "SkillGraph Workspace", href: "/ziroworkspace", icon: "briefcase" },
    ],
  },
  {
    title: "CAREERPILOT AI",
    items: [
      { label: "JobFinder Agent", href: "/careerpilot/job-finder", icon: "search" },
      { label: "ResumeBuilder Agent", href: "/careerpilot/resume-builder", icon: "file" },
      { label: "LinkedIn Analyzer Agent", href: "/careerpilot/linkedin-analyzer", icon: "compass" },
      { label: "MockInterview Agent", href: "/careerpilot/mock-interview", icon: "mic" },
      { label: "CareerCoach Agent", href: "/careerpilot/career-coach", icon: "graduation" },
    ],
  },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const points = useApi(pointsService.get, [pathname]);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  function toggleGroup(title: string) {
    setCollapsedGroups((prev) => ({ ...prev, [title]: !prev[title] }));
  }

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <aside className="flex h-full flex-col bg-white">
      <div className="border-b border-slate-100 px-5 pb-4 pt-5">
        <p className="truncate text-[15px] font-semibold text-slate-900">{user?.full_name}</p>
        <p className="mt-0.5 text-[11px] text-slate-500">
          {user?.plan === "free" ? "Free plan" : `${user?.plan} plan`} · SkillGraph.AI
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 py-3" aria-label="App">
        {GROUPS.map((group) => {
          const isCollapsed = !!collapsedGroups[group.title];
          return (
            <div key={group.title} className="mb-3">
              <button
                type="button"
                onClick={() => toggleGroup(group.title)}
                className="flex w-full items-center justify-between px-3 py-1.5 text-[11.5px] font-bold tracking-[0.06em] text-violet-800 hover:text-violet-950"
                aria-expanded={!isCollapsed}
              >
                <span>{group.title}</span>
                <Icon
                  name="chevron"
                  className={cn("h-3.5 w-3.5 text-slate-400 transition-transform", !isCollapsed && "rotate-180")}
                />
              </button>

              {!isCollapsed && (
                <ul className="mt-0.5 space-y-0.5">
                  {group.items.map((item) => {
                    const active = isActive(item.href);
                    return (
                      <li key={item.label}>
                        <Link
                          href={item.href}
                          onClick={onNavigate}
                          className={cn(
                            "group flex items-center gap-2.5 rounded-lg px-3 py-[7px] text-[13px] transition",
                            active
                              ? "bg-violet-100/90 font-semibold text-violet-900 shadow-[inset_3px_0_0_#6d28d9]"
                              : "text-slate-700 hover:bg-slate-100/80",
                          )}
                        >
                          <Icon
                            name={item.icon}
                            className={cn("h-[16px] w-[16px] shrink-0", active ? "text-violet-700" : "text-slate-500")}
                          />
                          <span className="min-w-0 flex-1 truncate">{item.label}</span>
                          {item.pointsBadge && (
                            <span className="rounded-full bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">
                              {points.data?.balance ?? 0} ZP
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 px-4 py-3">
        <Link
          href="/pricing"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-lg bg-violet-50 px-3 py-2 text-[12px] font-semibold text-violet-700 transition hover:bg-violet-100"
        >
          <Icon name="card" className="h-3.5 w-3.5" />
          Plans &amp; Billing
        </Link>
      </div>
    </aside>
  );
}
