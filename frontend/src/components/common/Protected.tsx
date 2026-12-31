"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Spinner } from "@/components/common";
import { AppShell } from "@/components/shell/AppShell";

export function Protected({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (ready && !user) {
      const search = typeof window !== "undefined" ? window.location.search : "";
      const next = `${pathname}${search}` || "/dashboard";
      router.replace(`/login?next=${encodeURIComponent(next)}`);
    }
  }, [ready, user, router, pathname]);

  if (!ready || !user) {
    return (
      <div className="container-page py-16">
        <Spinner label="Checking your session…" />
      </div>
    );
  }
  return <AppShell>{children}</AppShell>;
}
