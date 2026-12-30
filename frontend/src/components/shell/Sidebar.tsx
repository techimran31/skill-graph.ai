"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useApi } from "@/hooks/useApi";
import { pointsService } from "@/services";
import { cn } from "@/utils";
import { Icon } from "@/components/navbar/icons";
import { useAuth } from "@/context/AuthContext";

type Item = {
  label: string;
  href: string;
  icon: string;
  badge?: string;
  locked?: boolean;
  pointsBadge?: boolean;
  muted?: boolean;
};

type Group = { title: string; items: Item[] };

const GROUPS: Group[] = [
  {
    title: "My Journey",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: "grid" },
      { label: "My Path", href: "/zirolearn", icon: "route" },
      { label: "AI Career Coach", href: "/agent-studio?agent=career-ai", icon: "sparkles" },
      { label: "Career Progress", href: "/dashboard#progress", icon: "trending" },
      { label: "Skill Passport", href: "/skill-passport", icon: "idcard" },
      { label: "SkillGraph Points", href: "/dashboard#ziro-points", icon: "coins", pointsBadge: true },
      { label: "Refer & Earn ₹2500", href: "/contact", icon: "users" },
    ],
  },
  {
    title: "Practice",
    items: [
      { label: "Zaara English", href: "/agent-studio?agent=zaara", icon: "languages", badge: "1/day" },
      { label: "Aptitude Practice", href: "/assessments", icon: "brain", badge: "1/day" },
      { label: "SkillGraph Lab", href: "/zilolab", icon: "flask", badge: "1/day" },
      { label: "AI Mentors", href: "/agent-studio", icon: "bot" },
      { label: "AI Tools", href: "/pricing", icon: "zap", locked: true },
    ],
  },
  {
    title: "Exams",
    items: [
      { label: "RoleFit Exams", href: "/role-fit", icon: "target" },
      { label: "CompanySets", href: "/agent-studio?agent=company-sets", icon: "building", locked: true },
      { label: "Skill Assessments", href: "/assessments", icon: "list" },
      { label: "Placement Readiness", href: "/skill-passport", icon: "shield" },
      { label: "My Results", href: "/assessments", icon: "file" },
    ],
  },
  {
    title: "Build & Portfolio",
    items: [
      { label: "AI Workspace", href: "/agent-studio", icon: "sparkles" },
      { label: "BuildAI Projects", href: "/programs/buildai", icon: "rocket" },
      { label: "Resume AI", href: "/resume", icon: "file" },
      { label: "Agent Studio", href: "/agent-studio", icon: "bot" },
      { label: "SkillGraph Workspace", href: "/ziroworkspace", icon: "briefcase" },
    ],
  },
  {
    title: "Support",
    items: [
      { label: "Interview Room", href: "/agent-studio?agent=ayan", icon: "mic" },
      { label: "Book Mentor 1:1", href: "/contact", icon: "message" },
      { label: "Monthly Reviews", href: "/contact", icon: "calendar" },
      { label: "Help Center", href: "/contact", icon: "headphones" },
      { label: "How to Use SkillGraph.AI", href: "/about", icon: "compass" },
    ],
  },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const search = useSearchParams();
  const points = useApi(pointsService.get, [pathname]);

  const allItems = GROUPS.flatMap((group) => group.items);
  const currentQuery = search.toString();

  function matches(item: Item) {
    const clean = item.href.split("#")[0];
    const [path, query] = clean.split("?");
    if (query) return pathname === path && currentQuery === query;
    return pathname === path || pathname.startsWith(`${path}/`);
  }

  // Prefer an item whose query matches exactly, otherwise the first path match.
  const activeLabel =
    allItems.find((item) => item.href.includes("?") && matches(item))?.label ??
    allItems.find(matches)?.label;

  return (
    <aside className="flex h-full flex-col bg-white">
      <div className="border-b border-slate-100 px-5 pb-4 pt-5">
        <p className="truncate text-[15px] font-semibold text-slate-900">{user?.full_name}</p>
        <p className="mt-0.5 text-[11px] text-slate-500">
          {user?.plan === "free" ? "Free plan" : `${user?.plan} plan`} · Career OS
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 py-3" aria-label="App">
        {GROUPS.map((group) => (
          <div key={group.title} className="mb-4">
            <p className="px-3 pb-1.5 text-[13px] font-semibold text-violet-800">{group.title}</p>
            <ul>
              {group.items.map((item) => {
                const active = item.label === activeLabel;
                return (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      className={cn(
                        "group flex items-center gap-2.5 rounded-lg px-3 py-[7px] text-[13.5px] transition",
                        active
                          ? "bg-violet-100/80 font-semibold text-violet-900"
                          : "text-slate-700 hover:bg-slate-100/80",
                        item.muted && "text-slate-400",
                      )}
                    >
                      <Icon
                        name={item.icon}
                        className={cn("h-[17px] w-[17px] shrink-0", active ? "text-violet-700" : "text-slate-500")}
                      />
                      <span className="min-w-0 flex-1 truncate">{item.label}</span>
                      {item.pointsBadge && (
                        <span className="rounded-full bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">
                          {points.data?.balance ?? 0} ZP
                        </span>
                      )}
                      {item.badge && (
                        <span className="rounded-full bg-amber-50 px-1.5 py-0.5 text-[9.5px] font-semibold text-amber-700">
                          ⚡ {item.badge}
                        </span>
                      )}
                      {item.locked && <Icon name="lock" className="h-3.5 w-3.5 text-rose-400" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        <div className="mb-2 rounded-lg bg-slate-50">
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2 text-[13px] font-semibold text-violet-800">
              More
              <Icon name="chevron" className="h-3.5 w-3.5 transition group-open:rotate-180" />
            </summary>
            <ul className="px-1 pb-1.5">
              <li>
                <a
                  href="http://localhost:8000/health"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] text-slate-600 hover:bg-white"
                >
                  <Icon name="external" className="h-4 w-4 text-slate-400" />
                  System Status
                </a>
              </li>
              <li>
                <Link href="/pricing" className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] text-slate-600 hover:bg-white">
                  <Icon name="card" className="h-4 w-4 text-slate-400" />
                  Plans & Billing
                </Link>
              </li>
            </ul>
          </details>
        </div>
      </nav>

      <div className="border-t border-slate-100 px-4 py-3">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Need help?</p>
        <Link href="/contact" className="mt-1 flex items-center gap-1.5 text-[12px] font-semibold text-violet-700">
          <Icon name="headphones" className="h-3.5 w-3.5" />
          Contact support
        </Link>
      </div>
    </aside>
  );
}
