"use client";

import { Protected } from "@/components/common/Protected";
import { ErrorNote, Spinner } from "@/components/common";
import {
  AITeam,
  CoachCard,
  GreetingBanner,
  HackHub,
  ProgressSection,
  QuickAccess,
  Rewards,
  TargetRolePill,
  WhatsNewBanner,
} from "@/components/dashboard/home";
import { useAuth } from "@/context/AuthContext";
import { useApi } from "@/hooks/useApi";
import { coachService, passportService, pointsService } from "@/services";

function DashboardContent() {
  const { user } = useAuth();
  const points = useApi(pointsService.get, []);
  const plan = useApi(coachService.today, []);
  const passport = useApi(passportService.mine, []);
  const passportData = passport.data ?? null;

  return (
    <div className="mx-auto w-full max-w-[1180px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="space-y-5">
        <WhatsNewBanner />
        <GreetingBanner name={user?.full_name.split(" ")[0] ?? "there"} />
        <TargetRolePill role={passportData?.target_role} />

        {passport.error && <ErrorNote message={passport.error} />}

        <CoachCard plan={plan.data} />

        <QuickAccess />

        <HackHub
          readiness={passportData?.readiness_score ?? 0}
          disciplineDays={points.data?.discipline_days ?? 0}
        />

        {passport.loading ? (
          <Spinner label="Loading progress…" />
        ) : (
          <ProgressSection passport={passportData} />
        )}

        <Rewards points={points.data} />

        <AITeam />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Protected>
      <DashboardContent />
    </Protected>
  );
}
