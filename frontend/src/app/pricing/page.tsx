"use client";

import { useState } from "react";
import { Badge, Button, ButtonLink, Card, ErrorNote, SectionHeading } from "@/components/common";
import { useAuth } from "@/context/AuthContext";
import { paymentService } from "@/services";
import { formatMoney } from "@/utils";

const plans = [
  {
    key: "free",
    name: "Free",
    price: 0,
    tagline: "Everything you need to get a baseline.",
    features: ["All four assessments", "Skill Passport (public link)", "Role fit analysis", "Job matches", "Basic learning plan"],
    cta: "Start free",
    href: "/register",
  },
  {
    key: "pro",
    name: "Pro",
    price: 49900,
    tagline: "For students actively applying.",
    features: [
      "Everything in Free",
      "Auto-Apply to 70%+ matches",
      "Priority course recommendations",
      "Interview Prep agent",
      "Application tracker with stages",
    ],
    cta: "Upgrade to Pro",
    highlight: true,
  },
  {
    key: "premium",
    name: "Premium",
    price: 99900,
    tagline: "For placement-season sprints.",
    features: ["Everything in Pro", "Unlimited Auto-Apply runs", "Study Planner agent", "Resume analysis", "Priority support"],
    cta: "Go Premium",
  },
];

export default function PricingPage() {
  const { user, refresh } = useAuth();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  async function checkout(plan: string) {
    setBusy(plan);
    setError(null);
    setDone(null);
    try {
      await paymentService.checkout(plan);
      await refresh();
      setDone(`You're now on the ${plan} plan.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="container-page py-14">
      <div className="mx-auto max-w-2xl text-center">
        <Badge tone="brand">Pricing</Badge>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Start free. Upgrade when you're applying.</h1>
        <p className="mt-3 text-sm leading-6 text-[var(--color-muted)]">
          Assessments and your passport are free forever. Paid plans add automation for placement season.
        </p>
      </div>

      {error && <div className="mx-auto mt-6 max-w-lg"><ErrorNote message={error} /></div>}
      {done && (
        <div className="mx-auto mt-6 max-w-lg rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-center text-sm text-emerald-800">
          {done} <ButtonLink href="/auto-apply" variant="ghost" size="sm" className="ml-2">Try Auto-Apply</ButtonLink>
        </div>
      )}

      <div className="mt-9 grid gap-5 lg:grid-cols-3">
        {plans.map((plan) => {
          const active = user?.plan === plan.key;
          return (
            <Card
              key={plan.key}
              className={`flex flex-col ${plan.highlight ? "border-violet-300 shadow-lg shadow-violet-100 ring-1 ring-violet-200" : ""}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">{plan.name}</p>
                  <p className="mt-0.5 text-xs text-[var(--color-muted)]">{plan.tagline}</p>
                </div>
                {plan.highlight && <Badge tone="brand">Most popular</Badge>}
                {active && <Badge tone="success">Current</Badge>}
              </div>
              <p className="mt-4 text-3xl font-semibold tracking-tight">
                {plan.price === 0 ? "₹0" : formatMoney(plan.price)}
                <span className="text-sm font-normal text-[var(--color-muted)]">{plan.price === 0 ? " forever" : " / month"}</span>
              </p>
              <ul className="mt-5 flex-1 space-y-2.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-slate-700">
                    <span className="mt-0.5 text-emerald-600">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                {plan.key === "free" ? (
                  user ? (
                    <Button variant="ghost" className="w-full" disabled>Included in your account</Button>
                  ) : (
                    <ButtonLink href={plan.href ?? "/register"} variant="ghost" className="w-full">{plan.cta}</ButtonLink>
                  )
                ) : active ? (
                  <Button variant="ghost" className="w-full" disabled>Active plan</Button>
                ) : user ? (
                  <Button
                    variant={plan.highlight ? "brand" : "primary"}
                    className="w-full"
                    onClick={() => checkout(plan.key)}
                    disabled={busy === plan.key}
                  >
                    {busy === plan.key ? "Processing…" : plan.cta}
                  </Button>
                ) : (
                  <ButtonLink href="/register" variant={plan.highlight ? "brand" : "primary"} className="w-full">
                    {plan.cta}
                  </ButtonLink>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <div className="mt-12">
        <SectionHeading eyebrow="FAQ" title="Common questions" />
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {[
            ["Is checkout real?", "This is a mock checkout for development. Swap the provider reference for a Razorpay or Stripe webhook before going live."],
            ["Can I use assessments for free forever?", "Yes. All four assessment tracks and the Skill Passport are free."],
            ["What does Auto-Apply actually do?", "It queues tracked applications for jobs where your match score is above your threshold. It does not submit to external portals without integration."],
            ["Can I cancel?", "Plans are month-to-month in this build; billing integration is a single endpoint swap."],
          ].map(([q, a]) => (
            <Card key={q}>
              <p className="text-sm font-semibold">{q}</p>
              <p className="mt-1.5 text-sm leading-6 text-[var(--color-muted)]">{a}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
