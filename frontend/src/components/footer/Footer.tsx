import Link from "next/link";

const columns = [
  {
    title: "Platform",
    links: [
      { href: "/assessments", label: "Assessments" },
      { href: "/role-fit", label: "Role Fit Analysis" },
      { href: "/skill-passport", label: "Skill Passport" },
      { href: "/agent-studio", label: "Agent Studio" },
    ],
  },
  {
    title: "Product suite",
    links: [
      { href: "/zilolab", label: "ZiroLab" },
      { href: "/ziroworkspace", label: "ZiroWorkspace" },
      { href: "/zirolearn", label: "ZiroLearn" },
      { href: "/auto-apply", label: "Auto Apply" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/pricing", label: "Pricing" },
      { href: "/internship", label: "Internships" },
      { href: "/contact", label: "Contact" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[var(--color-line)] bg-white">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--color-ink)] text-sm font-bold text-white">
              Z
            </span>
            <span className="font-semibold">Ziro</span>
          </div>
          <p className="mt-3 max-w-xs text-sm leading-6 text-[var(--color-muted)]">
            The career operating system for students — assess your skills, close the gaps and get hired.
          </p>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{column.title}</p>
            <ul className="mt-3 space-y-2">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-slate-700 hover:text-violet-700">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-[var(--color-line)]">
        <div className="container-page flex flex-wrap items-center justify-between gap-2 py-5 text-xs text-[var(--color-muted)]">
          <p>© {new Date().getFullYear()} Ziro. Built for career readiness.</p>
          <p>Made with FastAPI · Next.js</p>
        </div>
      </div>
    </footer>
  );
}
