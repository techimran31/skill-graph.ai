"use client";

import { Protected } from "@/components/common/Protected";
import { Badge, ButtonLink, Card, PageHeader, ProgressBar, Spinner } from "@/components/common";
import { ProgressRing } from "@/components/charts";
import { useApi } from "@/hooks/useApi";
import {
  assessmentService,
  ecosystemService,
  passportService,
} from "@/services";
import { titleCase } from "@/utils";

export default function CareerProgressPage() {
  const passport = useApi(passportService.mine, []);
  const paths = useApi(ecosystemService.careerPaths, []);
  const projects = useApi(ecosystemService.projects, []);
  const attempts = useApi(assessmentService.attempts, []);
  const readiness = useApi(ecosystemService.placementReadiness, []);

  const selectedPath =
    paths.data?.paths.find((p) => p.is_selected) ?? paths.data?.paths[0] ?? null;

  const techSkills = (passport.data?.skills ?? []).filter((s) => s.skill !== "communication");
  const softSkills = (passport.data?.skills ?? []).filter((s) => s.skill === "communication");
  const techAvg = techSkills.length
    ? Math.round(techSkills.reduce((sum, s) => sum + s.score, 0) / techSkills.length)
    : 0;
  const softAvg = softSkills.length
    ? Math.round(softSkills.reduce((sum, s) => sum + s.score, 0) / softSkills.length)
    : 0;

  const avgAssessment = attempts.data?.length
    ? Math.round(attempts.data.reduce((sum, a) => sum + a.score, 0) / attempts.data.length)
    : 0;

  const completedProjects = (projects.data ?? []).filter((p) => p.progress === 100).length;

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="Career Progress"
          description="Track your career path completion, technical & soft skill growth, projects, and placement readiness."
        >
          <ButtonLink href="/my-path" variant="ghost">
            Update My Path
          </ButtonLink>
          <ButtonLink href="/skill-passport" variant="brand">
            Skill Passport
          </ButtonLink>
        </PageHeader>

        {passport.loading && <Spinner label="Calculating career progress…" />}

        <div className="grid gap-5 lg:grid-cols-4">
          <Card className="flex flex-col items-center justify-center text-center">
            <ProgressRing
              value={readiness.data?.overall_score ?? passport.data?.readiness_score ?? 0}
              size={130}
              stroke={10}
              sublabel="Placement Score"
            />
            <p className="mt-2 text-sm font-semibold">{readiness.data?.status ?? "Developing"}</p>
          </Card>

          <Card>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Career Path Completion</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">{selectedPath?.progress_pct ?? 0}%</p>
            <p className="mt-1 text-xs text-slate-600">{selectedPath?.title ?? "No path selected"}</p>
            <ProgressBar value={selectedPath?.progress_pct ?? 0} className="mt-3" />
          </Card>

          <Card>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Assessment Performance</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">{avgAssessment}%</p>
            <p className="mt-1 text-xs text-slate-600">{attempts.data?.length ?? 0} assessments completed</p>
            <ProgressBar value={avgAssessment} className="mt-3" />
          </Card>

          <Card>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Project Completion</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">
              {completedProjects}/{(projects.data ?? []).length}
            </p>
            <p className="mt-1 text-xs text-slate-600">Portfolio &amp; BuildAI projects</p>
            <ProgressBar
              value={
                (projects.data ?? []).length
                  ? Math.round((completedProjects / projects.data!.length) * 100)
                  : 0
              }
              className="mt-3"
            />
          </Card>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <Card>
            <h2 className="text-lg font-semibold">Technical vs Soft Skills Development</h2>
            <div className="mt-4 space-y-4">
              <div>
                <div className="flex justify-between text-sm">
                  <span className="font-medium">Technical Skills Average</span>
                  <span className="font-semibold tabular-nums">{techAvg}%</span>
                </div>
                <ProgressBar value={techAvg} className="mt-1.5" />
              </div>
              <div>
                <div className="flex justify-between text-sm">
                  <span className="font-medium">Communication &amp; Soft Skills</span>
                  <span className="font-semibold tabular-nums">{softAvg}%</span>
                </div>
                <ProgressBar value={softAvg} className="mt-1.5" />
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              {(passport.data?.skills ?? []).map((s) => (
                <div key={s.skill} className="flex items-center justify-between text-sm">
                  <span>{titleCase(s.skill)}</span>
                  <div className="flex items-center gap-2">
                    <span className="tabular-nums font-medium">{Math.round(s.score)}%</span>
                    <Badge tone={s.status === "strong" ? "success" : s.status === "developing" ? "warn" : "danger"}>
                      {s.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold">Personalized Improvement Recommendations</h2>
            <ul className="mt-3 space-y-2.5">
              {(readiness.data?.recommendations ?? passport.data?.recommendations ?? []).map((rec, i) => (
                <li key={i} className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                  {rec}
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              <ButtonLink href="/assessments" variant="brand" size="sm">
                Take Assessment
              </ButtonLink>
              <ButtonLink href="/buildai-projects" variant="ghost" size="sm">
                Build Projects
              </ButtonLink>
            </div>
          </Card>
        </div>
      </div>
    </Protected>
  );
}
