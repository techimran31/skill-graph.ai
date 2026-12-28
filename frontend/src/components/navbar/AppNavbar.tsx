"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { notificationService } from "@/services";
import { Button, ButtonLink } from "@/components/common/Button";
import { cn, initials } from "@/utils";

const appLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/assessments", label: "Assessments" },
  { href: "/role-fit", label: "Role Fit" },
  { href: "/zirolearn", label: "ZiroLearn" },
  { href: "/skill-passport", label: "Passport" },
  { href: "/auto-apply", label: "Jobs" },
];

const publicLinks = [
  { href: "/about", label: "About" },
  { href: "/pricing", label: "Pricing" },
  { href: "/internship", label: "Internship" },
  { href: "/contact", label: "Contact" },
];

export function AppNavbar() {
  const { user, ready, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!user) {
      setUnread(0);
      return;
    }
    notificationService
      .list()
      .then((items) => setUnread(items.filter((n) => !n.is_read).length))
      .catch(() => setUnread(0));
  }, [user, pathname]);

  const links = user ? appLinks : publicLinks;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-line)] bg-white/90 backdrop-blur">
      <nav className="container-page flex h-16 items-center justify-between gap-4">
        <Link href={user ? "/dashboard" : "/"} className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--color-ink)] text-sm font-bold text-white">
            Z
          </span>
          <span className="text-[15px] font-semibold tracking-tight">Ziro</span>
          {user && <span className="ml-1 hidden text-xs text-[var(--color-muted)] sm:inline">Career OS</span>}
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900",
                pathname === link.href && "bg-violet-50 text-violet-700",
              )}
            >
              {link.label}
            </Link>
          ))}
          {user && (
            <Link
              href="/agent-studio"
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900",
                pathname === "/agent-studio" && "bg-violet-50 text-violet-700",
              )}
            >
              Agents
            </Link>
          )}
        </div>

        <div className="hidden items-center gap-2.5 lg:flex">
          {!user && ready && (
            <>
              <ButtonLink href="/login" variant="ghost">
                Log in
              </ButtonLink>
              <ButtonLink href="/register" variant="brand">
                Get started
              </ButtonLink>
            </>
          )}
          {user && (
            <>
              <Link
                href="/dashboard#notifications"
                className="relative grid h-9 w-9 place-items-center rounded-lg border border-[var(--color-line)] text-slate-600"
                aria-label="Notifications"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.7 21a2 2 0 0 1-3.4 0" />
                </svg>
                {unread > 0 && (
                  <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                    {unread}
                  </span>
                )}
              </Link>
              <div className="group relative">
                <button className="flex items-center gap-2 rounded-lg border border-[var(--color-line)] py-1 pl-1 pr-3 text-sm">
                  <span className="grid h-7 w-7 place-items-center rounded-md bg-violet-50 text-[11px] font-bold text-violet-700">
                    {initials(user.full_name)}
                  </span>
                  <span className="max-w-28 truncate font-medium">{user.full_name.split(" ")[0]}</span>
                </button>
                <div className="invisible absolute right-0 top-full z-50 w-52 rounded-xl border border-[var(--color-line)] bg-white p-1.5 opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                  <div className="px-2.5 py-2">
                    <p className="truncate text-sm font-semibold">{user.full_name}</p>
                    <p className="truncate text-xs text-[var(--color-muted)]">{user.email}</p>
                    <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-violet-600">
                      {user.plan} plan
                    </p>
                  </div>
                  <Link href="/dashboard" className="block rounded-md px-2.5 py-2 text-sm hover:bg-slate-50">
                    Dashboard
                  </Link>
                  <Link href="/skill-passport" className="block rounded-md px-2.5 py-2 text-sm hover:bg-slate-50">
                    Skill Passport
                  </Link>
                  <Link href="/pricing" className="block rounded-md px-2.5 py-2 text-sm hover:bg-slate-50">
                    Billing
                  </Link>
                  <button
                    onClick={async () => {
                      await logout();
                      router.push("/");
                    }}
                    className="block w-full rounded-md px-2.5 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"
                  >
                    Log out
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        <button
          className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--color-line)] lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
          </svg>
        </button>
      </nav>

      {open && (
        <div className="border-t border-[var(--color-line)] bg-white lg:hidden">
          <div className="container-page flex flex-col gap-1 py-3">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {link.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link href="/agent-studio" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  Agent Studio
                </Link>
                <Button
                  variant="ghost"
                  className="mt-1 justify-start text-rose-600"
                  onClick={async () => {
                    await logout();
                    router.push("/");
                  }}
                >
                  Log out
                </Button>
              </>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <ButtonLink href="/login" variant="ghost">
                  Log in
                </ButtonLink>
                <ButtonLink href="/register" variant="brand">
                  Get started
                </ButtonLink>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
