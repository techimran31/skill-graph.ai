"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV } from "./navData";
import { Icon } from "./icons";
import { cn } from "@/utils";

function Logo() {
  return (
    <Link href="/" className="shrink-0" aria-label="skill graph.ai home">
      <span className="inline-block rounded-2xl border-2 border-violet-500 px-3 pb-1 pt-1 leading-none transition hover:border-violet-600">
        <span className="block text-[21px] font-extrabold tracking-tight text-slate-900">
          skill graph<span className="text-violet-600">.</span>ai
        </span>
        <span className="mt-0.5 block text-center text-[8px] font-bold uppercase tracking-[0.06em] text-violet-600">
          #1 AI Career Intelligence Platform
        </span>
      </span>
    </Link>
  );
}

function Badge({ badge }: { badge: "HOT" | "NEW" }) {
  return (
    <span
      className={cn(
        "ml-1.5 rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide",
        badge === "HOT" ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-600",
      )}
    >
      {badge}
    </span>
  );
}

export function MarketingNavbar() {
  const pathname = usePathname();
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openEntry = NAV.find((entry) => entry.key === openKey);

  useEffect(() => {
    setOpenKey(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenKey(null);
        setMobileOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  function scheduleClose() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenKey(null), 140);
  }

  function cancelClose() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }

  return (
    <header
      className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur"
      onMouseLeave={scheduleClose}
      onMouseEnter={cancelClose}
    >
      <div className="container-page flex h-[74px] items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Main">
          {NAV.map((entry) => {
            const isOpen = openKey === entry.key;
            const isActive = pathname === entry.href || pathname.startsWith(`${entry.href}/`);

            if (!entry.columns) {
              return (
                <Link
                  key={entry.key}
                  href={entry.href ?? "/"}
                  onMouseEnter={() => setOpenKey(null)}
                  className={cn(
                    "whitespace-nowrap rounded-lg px-3 py-2 text-[13.5px] font-medium text-slate-700 transition hover:bg-violet-50 hover:text-violet-700",
                    isActive && "text-violet-700",
                  )}
                >
                  {entry.label}
                </Link>
              );
            }

            return (
              <button
                key={entry.key}
                type="button"
                aria-expanded={isOpen}
                aria-haspopup="true"
                onMouseEnter={() => setOpenKey(entry.key)}
                onClick={() => setOpenKey(isOpen ? null : entry.key)}
                className={cn(
                  "flex items-center gap-1 whitespace-nowrap rounded-lg px-3 py-2 text-[13.5px] font-medium text-slate-700 transition hover:bg-violet-50 hover:text-violet-700",
                  isOpen && "bg-violet-50/80 text-violet-700",
                )}
              >
                {entry.label}
                <Icon
                  name="chevron"
                  className={cn("h-3.5 w-3.5 text-slate-400 transition", isOpen && "-rotate-180 text-violet-500")}
                />
              </button>
            );
          })}
        </nav>

        <div className="hidden xl:block">
          <Link
            href="/login"
            className="inline-flex items-center rounded-lg bg-violet-600 px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-sm transition hover:bg-violet-700"
          >
            Sign In
          </Link>
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-slate-700 xl:hidden"
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((v) => !v)}
        >
          <Icon name={mobileOpen ? "close" : "menu"} className="h-5 w-5" />
        </button>
      </div>

      {openEntry?.columns && (
        <div className="absolute left-0 right-0 top-full hidden justify-center px-4 pb-6 xl:flex">
          <div
            className="mega-panel overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_24px_60px_-16px_rgba(15,23,42,0.24)]"
            style={{ width: entryWidth(openEntry.columns.length) }}
            onMouseEnter={cancelClose}
          >
            {openEntry.banner && (
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-violet-100 bg-gradient-to-r from-violet-50 via-violet-50/70 to-white px-6 py-4">
                <div>
                  <p className="text-[15px] font-bold text-slate-900">{openEntry.banner.title}</p>
                  <p className="mt-0.5 text-[12.5px] text-slate-600">{openEntry.banner.desc}</p>
                </div>
                <Link
                  href={openEntry.banner.href}
                  className="inline-flex items-center gap-2 rounded-full bg-violet-600 px-4 py-2 text-[12.5px] font-semibold text-white transition hover:bg-violet-700"
                >
                  {openEntry.banner.cta}
                  <Icon name="arrow" className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
            <div
              className="grid gap-2 px-4 py-4"
              style={{ gridTemplateColumns: `repeat(${openEntry.columns.length}, minmax(0, 1fr))` }}
            >
              {openEntry.columns.map((column) => (
                <div key={column.title} className="px-1">
                  <p className="mb-1.5 flex items-center gap-1.5 px-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-violet-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
                    {column.title}
                  </p>
                  <ul>
                    {column.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          onClick={() => setOpenKey(null)}
                          className="group flex items-start gap-3 rounded-xl p-2 transition hover:bg-violet-50/80"
                        >
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-violet-100/80 text-violet-600 transition group-hover:bg-violet-600 group-hover:text-white">
                            <Icon name={link.icon} className="h-[19px] w-[19px]" />
                          </span>
                          <span className="min-w-0">
                            <span className="flex items-center text-[13.5px] font-semibold leading-5 text-slate-900 group-hover:text-violet-700">
                              {link.label}
                              {link.badge && <Badge badge={link.badge} />}
                            </span>
                            <span className="mt-0.5 block text-[12px] leading-[1.45] text-slate-500">
                              {link.desc}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {mobileOpen && (
        <div className="absolute inset-x-0 top-[74px] z-40 h-[calc(100dvh-74px)] overflow-y-auto border-t border-slate-200 bg-white xl:hidden">
          <div className="container-page py-4">
            {NAV.map((entry) =>
              entry.columns ? (
                <div key={entry.key} className="border-b border-slate-100 py-1">
                  <button
                    type="button"
                    className="flex w-full items-center justify-between px-1 py-3 text-left text-[15px] font-semibold text-slate-900"
                    onClick={() => setMobileSection(mobileSection === entry.key ? null : entry.key)}
                    aria-expanded={mobileSection === entry.key}
                  >
                    {entry.label}
                    <Icon
                      name="chevron"
                      className={cn(
                        "h-4 w-4 text-slate-400 transition",
                        mobileSection === entry.key && "-rotate-180",
                      )}
                    />
                  </button>
                  {mobileSection === entry.key && (
                    <div className="pb-4">
                      {entry.banner && (
                        <Link
                          href={entry.banner.href}
                          className="mb-3 flex items-center justify-between gap-2 rounded-xl bg-violet-50 px-3 py-2.5"
                        >
                          <span>
                            <span className="block text-[12px] font-semibold text-violet-900">{entry.banner.cta}</span>
                            <span className="block text-[11px] text-violet-700/80">{entry.banner.desc}</span>
                          </span>
                          <Icon name="arrow" className="h-4 w-4 shrink-0 text-violet-600" />
                        </Link>
                      )}
                      {entry.columns.map((column) => (
                        <div key={column.title} className="mb-3">
                          <p className="px-1 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-violet-600">
                            {column.title}
                          </p>
                          <ul>
                            {column.links.map((link) => (
                              <li key={link.label}>
                                <Link
                                  href={link.href}
                                  className="flex items-center gap-2.5 rounded-lg px-1 py-2 text-[13.5px] text-slate-700"
                                >
                                  <Icon name={link.icon} className="h-4 w-4 shrink-0 text-violet-500" />
                                  <span className="flex items-center">
                                    {link.label}
                                    {link.badge && <Badge badge={link.badge} />}
                                  </span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={entry.key}
                  href={entry.href ?? "/"}
                  className="block border-b border-slate-100 px-1 py-3.5 text-[15px] font-semibold text-slate-900"
                >
                  {entry.label}
                </Link>
              ),
            )}
            <div className="mt-5 flex flex-col gap-2 pb-8">
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold text-white"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-800"
              >
                Create free account
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function entryWidth(columns: number) {
  return `min(${columns >= 3 ? 1120 : 860}px, calc(100vw - 2rem))`;
}
