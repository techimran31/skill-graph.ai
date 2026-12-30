"use client";

import { useState } from "react";
import { Badge, Button, ButtonLink, Card, ErrorNote, SectionHeading } from "@/components/common";
import { Field, Input, Textarea } from "@/components/forms";
import { contactService } from "@/services";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "General enquiry", message: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);

  function update(key: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await contactService.send(form);
      setSent(res.message);
      setForm({ name: "", email: "", subject: "General enquiry", message: "" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send message");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container-page py-14">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <Badge tone="brand">Contact</Badge>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight">Let's talk about your placement goals.</h1>
          <p className="mt-3 max-w-md text-sm leading-6 text-[var(--color-muted)]">
            For colleges, training partners and hiring teams: we can map SkillGraph.AI's assessments to your placement
            benchmarks and share candidate passports directly.
          </p>

          <div className="mt-7 space-y-3">
            {[
              ["Colleges & TPOs", "Bulk candidate passports, cohort gap reports and readiness benchmarks."],
              ["Employers", "Verified candidate profiles with assessed skills and role fit."],
              ["Students", "Use the free assessments first — most questions are already answered in the FAQ."],
            ].map(([title, body]) => (
              <Card key={title}>
                <p className="text-sm font-semibold">{title}</p>
                <p className="mt-1 text-xs leading-5 text-[var(--color-muted)]">{body}</p>
              </Card>
            ))}
          </div>
        </div>

        <Card className="p-6">
          <SectionHeading title="Send a message" description="We reply within one business day." />
          <form onSubmit={submit} className="mt-5 space-y-4">
            {error && <ErrorNote message={error} />}
            {sent && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                {sent}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Your name" htmlFor="name">
                <Input id="name" required minLength={2} value={form.name} onChange={update("name")} />
              </Field>
              <Field label="Email" htmlFor="email">
                <Input id="email" type="email" required value={form.email} onChange={update("email")} />
              </Field>
            </div>
            <Field label="Subject" htmlFor="subject">
              <Input id="subject" value={form.subject} onChange={update("subject")} />
            </Field>
            <Field label="Message" htmlFor="message">
              <Textarea id="message" required minLength={5} value={form.message} onChange={update("message")} />
            </Field>
            <div className="flex items-center gap-3">
              <Button type="submit" variant="brand" disabled={busy}>
                {busy ? "Sending…" : "Send message"}
              </Button>
              <ButtonLink href="/register" variant="ghost">Create account instead</ButtonLink>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
