"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { TopBar } from "./TopBar";
import { Sidebar } from "./Sidebar";
import { Icon } from "@/components/navbar/icons";
import { cn } from "@/utils";

const STORAGE_KEY = "ziro.sidebar.collapsed.v1";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setCollapsed(window.localStorage.getItem(STORAGE_KEY) === "1");
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  function toggle() {
    setCollapsed((value) => {
      const next = !value;
      window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      return next;
    });
  }

  return (
    <div className="min-h-screen bg-[#f7f8fc]">
      <TopBar collapsed={collapsed} onToggleSidebar={toggle} onOpenMobile={() => setMobileOpen(true)} />

      <div className="flex">
        <div
          className={cn(
            "sticky top-[70px] hidden h-[calc(100vh-70px)] shrink-0 border-r border-slate-200/80 xl:block",
            collapsed ? "w-[76px]" : "w-[256px]",
            collapsed && "overflow-hidden",
          )}
        >
          {collapsed ? (
            <div className="flex flex-col items-center gap-1 pt-4">
              {[
                { icon: "grid", href: "/dashboard", label: "Dashboard" },
                { icon: "sparkles", href: "/agent-studio", label: "AI Coach" },
                { icon: "target", href: "/role-fit", label: "Role fit" },
                { icon: "list", href: "/assessments", label: "Assessments" },
                { icon: "graduation", href: "/zirolearn", label: "Learn" },
                { icon: "idcard", href: "/skill-passport", label: "Passport" },
                { icon: "briefcase", href: "/auto-apply", label: "Jobs" },
              ].map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  title={item.label}
                  className="grid h-10 w-10 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-violet-700"
                >
                  <Icon name={item.icon} className="h-5 w-5" />
                </Link>
              ))}
            </div>
          ) : (
            <Sidebar />
          )}
        </div>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 xl:hidden">
            <button
              type="button"
              aria-label="Close menu"
              className="absolute inset-0 bg-slate-900/40"
              onClick={() => setMobileOpen(false)}
            />
            <div className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] overflow-hidden bg-white shadow-2xl">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="absolute right-2 top-3 z-10 grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close menu"
              >
                <Icon name="close" className="h-4 w-4" />
              </button>
              <Sidebar onNavigate={() => setMobileOpen(false)} />
            </div>
          </div>
        )}

        <div className="min-w-0 flex-1">{children}</div>
      </div>

      <Link
        href="/contact"
        className="fixed bottom-5 right-5 z-30 flex items-center gap-2 rounded-full bg-violet-700 px-4 py-3 text-[13px] font-semibold text-white shadow-[0_10px_30px_-8px_rgba(109,40,217,0.7)] transition hover:bg-violet-800"
      >
        <Icon name="headphones" className="h-4 w-4" />
        Any technical issue?
      </Link>
    </div>
  );
}
