"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Spinner } from "@/components/common";
import { AppShell } from "@/components/shell/AppShell";

export function Protected({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (ready && !user) router.replace("/login?next=/dashboard");
  }, [ready, user, router]);

  if (!ready || !user) {
    return (
      <div className="container-page py-16">
        <Spinner label="Checking your session…" />
      </div>
    );
  }
  return <AppShell>{children}</AppShell>;
}
