import { Badge, ButtonLink, Card, SectionHeading } from "@/components/common";

export const metadata = { title: "Internship — SkillGraph.AI" };

const tracks = [
  {
    role: "Data Analyst Intern",
    duration: "6 months · Remote",
    work: "Own weekly reporting for a simulated retail client, build three dashboards, and present insights in a review.",
    outcomes: ["SQL + visualization assessment at 75%+", "One portfolio project", "Roles: Data Analyst, BI Analyst"],
  },
  {
    role: "Data Science Intern",
    duration: "6 months · Hybrid",
    work: "Frame a churn problem, build and validate models, and write an evaluation memo with business recommendations.",
    outcomes: ["Statistics + ML assessment at 70%+", "One modelling project", "Roles: Data Scientist, ML Analyst"],
  },
  {
    role: "AI/ML Engineering Intern",
    duration: "6 months · Remote",
    work: "Build a retrieval-augmented assistant, set up an eval harness, and ship a small inference API.",
    outcomes: ["Python + ML assessment at 75%+", "One deployed project", "Roles: AI/ML Engineer, Backend Engineer"],
  },
  {
    role: "Full Stack Intern",
    duration: "6 months · Hybrid",
    work: "Ship features across Next.js and FastAPI with code review, tests and a production release.",
    outcomes: ["Coding assessment at 70%+", "One full-stack project", "Roles: Full Stack, Frontend, Backend"],
  },
];

export default function InternshipPage() {
  return (
    <div>
      <section className="border-b border-[var(--color-line)] bg-white">
        <div className="container-page grid gap-8 py-16 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <Badge tone="brand">Internships</Badge>
            <h1 className="mt-4 max-w-xl text-4xl font-semibold leading-tight tracking-tight">
              Internships you qualify for — measured, not guessed.
            </h1>
            <p className="mt-4 max-w-lg text-[15px] leading-7 text-[var(--color-muted)]">
              Each track has a published skill threshold. Hit the threshold on your assessments, publish your
              passport, and your application is evaluated on demonstrated ability.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/register" variant="brand">Start with an assessment</ButtonLink>
              <ButtonLink href="/role-fit" variant="ghost">Check my fit</ButtonLink>
            </div>
          </div>
          <Card className="self-start bg-[var(--color-ink)] text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">Eligibility</p>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-200">
              {[
                "Student or recent graduate",
                "Completed at least the technical assessment",
                "Skill Passport readiness ≥ 60% for the target role",
                "One published project in SkillGraph Workspace",
              ].map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="text-emerald-400">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      <section className="container-page py-14">
        <SectionHeading eyebrow="Tracks" title="Open internship tracks" description="All tracks are simulated placements inside this build; swap the application endpoint to connect real employers." />
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {tracks.map((track) => (
            <Card key={track.role} className="flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{track.role}</p>
                  <p className="mt-0.5 text-xs text-[var(--color-muted)]">{track.duration}</p>
                </div>
                <Badge tone="success">Open</Badge>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-700">{track.work}</p>
              <ul className="mt-3 space-y-1.5">
                {track.outcomes.map((outcome) => (
                  <li key={outcome} className="flex gap-2 text-xs text-[var(--color-muted)]">
                    <span className="text-violet-500">→</span>
                    {outcome}
                  </li>
                ))}
              </ul>
              <div className="mt-5 border-t border-[var(--color-line)] pt-4">
                <ButtonLink href="/assessments" variant="ghost" size="sm">Qualify now</ButtonLink>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
