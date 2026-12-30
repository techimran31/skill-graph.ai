import { Badge, ButtonLink, Card, SectionHeading } from "@/components/common";

export const metadata = { title: "About — SkillGraph.AI" };

const principles = [
  {
    title: "Assess, don't assume",
    body: "Every score on a SkillGraph.AI passport comes from a graded attempt — MCQ correctness, executed test cases, or a communication rubric.",
  },
  {
    title: "Gaps over grades",
    body: "A percentage alone is useless. We translate scores into weighted role gaps and the exact next resource to close them.",
  },
  {
    title: "Proof recruiters can read",
    body: "One shareable page: verified skills, readiness label, strengths and what the student is actively improving.",
  },
];

export default function AboutPage() {
  return (
    <div>
      <section className="border-b border-[var(--color-line)] bg-white">
        <div className="container-page py-16">
          <Badge tone="brand">About SkillGraph.AI</Badge>
          <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-tight tracking-tight">
            Career readiness should be measurable, not aspirational.
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-7 text-[var(--color-muted)]">
            Students are told to "upskill" without knowing which skill, at what level, for which role. SkillGraph.AI flips
            that: pick a role, get measured, see the weighted gap, follow the plan, and prove the result.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink href="/register" variant="brand">Create your passport</ButtonLink>
            <ButtonLink href="/pricing" variant="ghost">See pricing</ButtonLink>
          </div>
        </div>
      </section>

      <section className="container-page py-14">
        <SectionHeading eyebrow="How it works" title="Eight steps, one loop" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Register", "Create a student profile with education and projects."],
            ["Select a role", "Data Analyst, Data Scientist, AI/ML Engineer, Full Stack."],
            ["Assess", "Technical, aptitude, coding and communication tracks."],
            ["AI evaluation", "Scores, strengths and gaps per skill."],
            ["Role fit", "Weighted comparison against role requirements."],
            ["Personalised learning", "Courses and drills ranked by gap urgency."],
            ["Skill Passport", "A live, shareable readiness report."],
            ["Opportunities", "Matched jobs, interview prep and application tracking."],
          ].map(([title, body], index) => (
            <Card key={title}>
              <p className="text-xs font-bold text-violet-500">STEP {String(index + 1).padStart(2, "0")}</p>
              <p className="mt-2 font-semibold">{title}</p>
              <p className="mt-1.5 text-sm leading-6 text-[var(--color-muted)]">{body}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y border-[var(--color-line)] bg-white py-14">
        <div className="container-page">
          <SectionHeading eyebrow="Principles" title="What we optimise for" />
          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            {principles.map((item) => (
              <Card key={item.title}>
                <p className="font-semibold">{item.title}</p>
                <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">{item.body}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-14">
        <div className="card flex flex-wrap items-center justify-between gap-5 p-8">
          <div>
            <h2 className="text-xl font-semibold">Built with a transparent stack</h2>
            <p className="mt-1.5 text-sm text-[var(--color-muted)]">
              Next.js frontend, FastAPI + SQLAlchemy backend, deterministic scoring, and an optional OpenAI-compatible
              LLM layer with rule-based fallbacks.
            </p>
          </div>
          <ButtonLink href="/contact" variant="ghost">Talk to us</ButtonLink>
        </div>
      </section>
    </div>
  );
}
