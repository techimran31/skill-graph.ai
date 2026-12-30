import Link from "next/link";
import { Badge, ButtonLink, Card, ProgressBar } from "@/components/common";
import { ProgressRing } from "@/components/charts";

const workflow = [
  { step: "01", title: "Create your profile", body: "Add education, projects and the role you're aiming for." },
  { step: "02", title: "Take assessments", body: "Technical, aptitude, coding and communication — scored by AI." },
  { step: "03", title: "See your role fit", body: "Compare your skills against real job requirements." },
  { step: "04", title: "Close the gaps", body: "Follow a personalised course and practice plan." },
  { step: "05", title: "Publish your passport", body: "Share one verified profile with recruiters." },
  { step: "06", title: "Apply with confidence", body: "Match with jobs and track every application." },
];

const products = [
  { href: "/zilolab", name: "SkillGraph Lab", body: "Skill lab with hands-on challenges and coding practice." },
  { href: "/ziroworkspace", name: "SkillGraph Workspace", body: "Team projects, reviews and portfolio proof." },
  { href: "/zirolearn", name: "SkillGraph Learn", body: "Courses and drills ranked by your exact gaps." },
  { href: "/agent-studio", name: "Agent Studio", body: "Career coach, interviewer and study planner agents." },
  { href: "/auto-apply", name: "Auto Apply", body: "Apply to everything above your match threshold." },
  { href: "/skill-passport", name: "Skill Passport", body: "A live, shareable readiness report." },
];

export default function HomePage() {
  return (
    <div>
      <section className="relative overflow-hidden bg-[var(--color-ink)] text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(60% 55% at 78% 18%, rgba(124,58,237,0.55) 0%, transparent 60%), radial-gradient(45% 40% at 10% 92%, rgba(217,70,239,0.32) 0%, transparent 65%)",
          }}
        />
        <div className="container-page relative grid gap-14 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-28">
          <div>
            <Badge tone="dark" className="border border-white/15 bg-white/10 text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Career readiness, measured
            </Badge>
            <h1 className="mt-5 max-w-xl text-[40px] font-semibold leading-[1.08] tracking-tight sm:text-[54px]">
              Prove your skills. <span className="text-violet-300">Land the role.</span>
            </h1>
            <p className="mt-5 max-w-lg text-[15px] leading-7 text-slate-300">
              SkillGraph.AI assesses technical, aptitude, coding and communication skills, then turns the gaps into a
              personalised learning plan and a verified Skill Passport recruiters can trust.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/register" variant="brand" size="lg">
                Start free assessment
              </ButtonLink>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-6 py-3 text-base font-semibold text-white transition hover:bg-white/10"
              >
                View a dashboard
              </Link>
            </div>
            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-white/10 pt-6">
              {[
                ["4", "assessment types"],
                ["5", "career roles"],
                ["0", "guesswork"],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="text-2xl font-semibold">{value}</dt>
                  <dd className="mt-0.5 text-xs uppercase tracking-wide text-slate-400">{label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur">
              <div className="rounded-xl bg-white p-5 text-[var(--color-ink)] shadow-2xl">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Skill Passport</p>
                    <p className="mt-1 text-lg font-semibold">Asha Rao</p>
                    <p className="text-xs text-[var(--color-muted)]">Data Analyst candidate</p>
                  </div>
                  <ProgressRing value={68} size={84} stroke={8} sublabel="role fit" />
                </div>
                <div className="mt-4 space-y-3">
                  {[
                    ["SQL", 82],
                    ["Data visualisation", 74],
                    ["Statistics", 46],
                    ["Communication", 65],
                  ].map(([label, value]) => (
                    <div key={label as string}>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="font-medium text-slate-700">{label}</span>
                        <span className="tabular-nums text-slate-500">{value}%</span>
                      </div>
                      <ProgressBar value={value as number} />
                    </div>
                  ))}
                </div>
                <div className="mt-4 rounded-lg bg-amber-50 px-3 py-2.5 text-xs text-amber-800">
                  Next best action: <strong>Statistics Foundations</strong> — closes a 34-point weighted gap.
                </div>
              </div>
            </div>
            <div className="absolute -bottom-6 -left-4 hidden rounded-xl border border-white/10 bg-white p-3 text-xs text-[var(--color-ink)] shadow-xl sm:block">
              <p className="font-semibold">Auto-Apply</p>
              <p className="mt-0.5 text-[var(--color-muted)]">3 applications queued · 70%+ match</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-violet-600">The workflow</p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight">From signup to signed offer</h2>
          </div>
          <ButtonLink href="/register" variant="ghost">
            Create your account →
          </ButtonLink>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {workflow.map((item) => (
            <Card key={item.step} className="transition hover:-translate-y-0.5 hover:shadow-md">
              <p className="text-xs font-bold text-violet-500">{item.step}</p>
              <p className="mt-2 font-semibold">{item.title}</p>
              <p className="mt-1.5 text-sm leading-6 text-[var(--color-muted)]">{item.body}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y border-[var(--color-line)] bg-white py-16">
        <div className="container-page">
          <h2 className="text-2xl font-semibold tracking-tight">One platform, six products</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-muted)]">
            Each product works standalone — together they form a complete readiness loop.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <Link key={product.href} href={product.href} className="group">
                <Card className="h-full transition group-hover:border-violet-200 group-hover:shadow-md">
                  <p className="font-semibold group-hover:text-violet-700">{product.name} →</p>
                  <p className="mt-1.5 text-sm leading-6 text-[var(--color-muted)]">{product.body}</p>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="card flex flex-col items-start justify-between gap-6 bg-[var(--color-ink)] px-8 py-10 text-white sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Your next role starts with a baseline.</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">
              Take the free technical assessment in under 30 minutes and get an instant readiness score.
            </p>
          </div>
          <ButtonLink href="/register" variant="brand" size="lg">
            Get my score
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}
