import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, ButtonLink, Card, SectionHeading } from "@/components/common";
import { PROGRAMS, findProgram } from "../programs";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return PROGRAMS.map((program) => ({ slug: program.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const program = findProgram(slug);
  return { title: program ? `${program.title} — SkillGraph.AI` : "Program — SkillGraph.AI" };
}

export default async function ProgramPage({ params }: Params) {
  const { slug } = await params;
  const program = findProgram(slug);
  if (!program) notFound();

  return (
    <div>
      <section className="border-b border-[var(--color-line)] bg-gradient-to-b from-violet-50/80 via-white to-white">
        <div className="container-page py-12">
          <nav className="flex items-center gap-1.5 text-xs text-slate-500">
            <Link href="/" className="hover:text-violet-700">Home</Link>
            <span>/</span>
            <span>Programs</span>
            <span>/</span>
            <span className="text-slate-800">{program.title}</span>
          </nav>

          <div className="mt-5 grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
            <div>
              <Badge tone="brand">{program.kicker}</Badge>
              <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                {program.title}
              </h1>
              <p className="mt-2 text-lg text-violet-700">{program.tagline}</p>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--color-muted)]">{program.description}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <ButtonLink href="/register" variant="brand" size="lg">Start free assessment</ButtonLink>
                <ButtonLink href="/contact" variant="ghost" size="lg">Talk to us</ButtonLink>
              </div>
            </div>

            <Card className="self-start">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Program at a glance</p>
              <dl className="mt-3 space-y-2.5 text-sm">
                {[
                  ["For", program.audience],
                  ["Duration", program.duration],
                  ["Level", program.level],
                  ["Format", program.format],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                    <dt className="text-slate-500">{label}</dt>
                    <dd className="text-right font-medium text-slate-800">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {program.tools.map((tool) => (
                  <span key={tool} className="rounded-full bg-violet-50 px-2.5 py-1 text-[11px] font-medium text-violet-700">
                    {tool}
                  </span>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>

      <section className="container-page grid gap-6 py-12 lg:grid-cols-2">
        <Card>
          <SectionHeading eyebrow="Curriculum" title="What you'll learn" />
          <ul className="mt-4 space-y-3">
            {program.learn.map((item) => (
              <li key={item} className="flex gap-2.5 text-sm leading-6 text-slate-700">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500" />
                {item}
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <SectionHeading eyebrow="Outcomes" title="What you'll walk away with" />
          <ul className="mt-4 space-y-3">
            {program.outcomes.map((item) => (
              <li key={item} className="flex gap-2.5 text-sm leading-6 text-slate-700">
                <span className="mt-0.5 text-emerald-600">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </Card>
      </section>

      <section className="container-page pb-14">
        <div className="card flex flex-wrap items-center justify-between gap-5 bg-[var(--color-ink)] p-7 text-white">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">Included in SkillGraph.AI</p>
            <h2 className="mt-1.5 text-xl font-semibold">Proof, not just completion</h2>
            <p className="mt-1.5 max-w-xl text-sm leading-6 text-slate-300">
              Every program feeds the same loop: assessments update your skill scores, role fit recalculates,
              your learning plan adapts, and your Skill Passport stays current.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {program.poweredBy.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-full border border-white/20 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/10"
                >
                  {item.label} →
                </Link>
              ))}
            </div>
          </div>
          <ButtonLink href="/register" variant="brand">Get started</ButtonLink>
        </div>
      </section>
    </div>
  );
}
