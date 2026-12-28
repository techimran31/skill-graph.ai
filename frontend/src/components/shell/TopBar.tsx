"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useApi } from "@/hooks/useApi";
import { notificationService } from "@/services";
import { pointsService } from "@/services";
import { cn } from "@/utils";
import { Icon } from "@/components/navbar/icons";

export function TopBar({
  collapsed,
  onToggleSidebar,
  onOpenMobile,
}: {
  collapsed: boolean;
  onToggleSidebar: () => void;
  onOpenMobile: () => void;
}) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<"account" | "bell" | null>(null);
  const [installNote, setInstallNote] = useState(false);
  const points = useApi(pointsService.get, [pathname]);
  const notifications = useApi(notificationService.list, [pathname]);

  const unread = useMemo(
    () => (notifications.data ?? []).filter((n) => !n.is_read).length,
    [notifications.data],
  );

  useEffect(() => {
    function close(event: MouseEvent) {
      const target = event.target as HTMLElement;
      if (!target.closest("[data-topbar-menu]")) setOpenMenu(null);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  if (!user) return null;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white">
      <div className="flex h-[70px] items-center gap-3 px-3 sm:px-5">
        <button
          type="button"
          onClick={onOpenMobile}
          className="grid h-9 w-9 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 xl:hidden"
          aria-label="Open menu"
        >
          <Icon name="menu" className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={onToggleSidebar}
          className="hidden h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 xl:grid"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <Icon name="panel" className="h-5 w-5" />
        </button>

        <Link href="/dashboard" className="ml-1 shrink-0" aria-label="skill graph.ai dashboard">
          <span className="inline-block rounded-xl border-2 border-violet-500 px-2 pb-1 pt-0.5 leading-none sm:px-2.5">
            <span className="block text-[15px] font-extrabold leading-tight tracking-tight text-slate-900 sm:text-[18px]">
              skill graph<span className="text-violet-600">.</span>ai
            </span>
            <span className="mt-0.5 hidden text-center text-[7px] font-bold uppercase tracking-[0.05em] text-violet-600 sm:block">
              #1 AI Career Intelligence Platform
            </span>
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-1 sm:gap-2.5">
          <Link
            href="/dashboard#whats-new"
            className="hidden items-center gap-1.5 rounded-full border border-amber-200 bg-[#fffbf3] px-3 py-2 text-[12.5px] font-semibold text-amber-800 transition hover:border-amber-300 sm:flex"
          >
            <Icon name="sparkles" className="h-4 w-4 text-amber-500" />
            What&apos;s New
            <span className="ml-0.5 h-1.5 w-1.5 rounded-full bg-rose-500" />
          </Link>

          <div className="relative" data-topbar-menu>
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === "bell" ? null : "bell")}
              className="relative grid h-9 w-9 place-items-center rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label={`Notifications${unread ? ` (${unread} unread)` : ""}`}
              aria-expanded={openMenu === "bell"}
            >
              <Icon name="bell" className="h-5 w-5" />
              {unread > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white ring-2 ring-white">
                  {unread}
                </span>
              )}
            </button>
            {openMenu === "bell" && (
              <div className="absolute right-0 top-full z-50 mt-2 w-[340px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <p className="text-sm font-semibold">Notifications</p>
                  <button
                    type="button"
                    className="text-[11px] font-semibold text-violet-700 hover:underline"
                    onClick={async () => {
                      await notificationService.markAllRead();
                      notifications.refetch();
                    }}
                  >
                    Mark all read
                  </button>
                </div>
                <ul className="max-h-80 overflow-y-auto">
                  {(notifications.data ?? []).slice(0, 8).map((n) => (
                    <li key={n.id} className="border-b border-slate-100 last:border-0">
                      <Link
                        href={n.link ?? "/dashboard"}
                        onClick={() => setOpenMenu(null)}
                        className="flex gap-2.5 px-4 py-3 hover:bg-slate-50"
                      >
                        <span className={cn("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", n.is_read ? "bg-slate-200" : "bg-violet-500")} />
                        <span>
                          <span className="block text-[13px] font-medium text-slate-800">{n.title}</span>
                          <span className="mt-0.5 block text-[11.5px] leading-4 text-slate-500">{n.message}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                  {notifications.data?.length === 0 && (
                    <li className="px-4 py-8 text-center text-xs text-slate-500">You&apos;re all caught up.</li>
                  )}
                </ul>
              </div>
            )}
          </div>

          <Link
            href="/dashboard#ziro-points"
            className="flex items-center gap-1.5 rounded-full bg-violet-100/80 px-2.5 py-2 text-[12.5px] font-semibold text-violet-800 transition hover:bg-violet-100"
            title="Ziro Points balance"
          >
            <Icon name="coins" className="h-4 w-4 text-violet-600" />
            <span className="whitespace-nowrap">ZP: {points.data?.balance ?? 0}</span>
          </Link>

          <span className="hidden max-w-[220px] truncate text-[13px] text-slate-600 lg:block">
            {user.email}
          </span>

          <div className="relative" data-topbar-menu>
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === "account" ? null : "account")}
              className="flex items-center gap-1 rounded-lg px-1.5 py-1.5 text-[13px] font-semibold text-slate-800 hover:bg-slate-100"
              aria-expanded={openMenu === "account"}
            >
              <Icon name="user" className="h-4 w-4 md:hidden" />
              <span className="hidden md:inline">My Account</span>
              <Icon name="chevron" className={cn("h-3.5 w-3.5 text-slate-400 transition", openMenu === "account" && "-rotate-180")} />
            </button>
            {openMenu === "account" && (
              <div className="absolute right-0 top-full z-50 mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
                <div className="px-3 py-2">
                  <p className="truncate text-sm font-semibold">{user.full_name}</p>
                  <p className="truncate text-[11px] text-slate-500">{user.email}</p>
                </div>
                <div className="my-1 h-px bg-slate-100" />
                {[
                  { label: "My Account", href: "/account", icon: "user" },
                  { label: "Change Password", href: "/account#password", icon: "key" },
                  { label: "Help & Support", href: "/contact", icon: "headphones" },
                  { label: "Take Ziro Tour", href: "/about", icon: "sparkles" },
                ].map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setOpenMenu(null)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-slate-700 hover:bg-slate-50"
                  >
                    <Icon name={item.icon} className="h-4 w-4 text-slate-400" />
                    {item.label}
                  </Link>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setInstallNote(true);
                    setTimeout(() => setInstallNote(false), 4000);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] text-slate-700 hover:bg-slate-50"
                >
                  <Icon name="download" className="h-4 w-4 text-slate-400" />
                  Install Ziro App
                </button>
                {installNote && (
                  <p className="mx-2 mb-1 rounded-lg bg-slate-50 px-2.5 py-2 text-[11px] leading-4 text-slate-600">
                    Use your browser&apos;s <strong>Install app</strong> option to add Ziro to your desktop.
                  </p>
                )}
                <div className="my-1 h-px bg-slate-100" />
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    window.location.href = "/";
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] text-rose-600 hover:bg-rose-50"
                >
                  <Icon name="logout" className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
