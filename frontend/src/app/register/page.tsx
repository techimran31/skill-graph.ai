"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/common/Button";
import { Field, FormError, Input } from "@/components/forms";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ full_name: "", email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function update(key: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await register(form.full_name, form.email, form.password);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create account");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container-page grid gap-10 py-16 lg:grid-cols-[1fr_0.85fr]">
      <div className="hidden lg:block">
        <h2 className="max-w-md text-3xl font-semibold leading-tight tracking-tight">
          Six steps from where you are to interview-ready.
        </h2>
        <ol className="mt-8 space-y-5 border-l-2 border-violet-100 pl-5">
          {[
            "Create your student profile",
            "Pick a target career role",
            "Complete technical, aptitude, coding and communication assessments",
            "Get AI-scored strengths and gaps",
            "Follow a personalised learning plan",
            "Publish your Skill Passport and apply",
          ].map((item, index) => (
            <li key={item} className="relative">
              <span className="absolute -left-[29px] grid h-5 w-5 place-items-center rounded-full bg-violet-600 text-[10px] font-bold text-white">
                {index + 1}
              </span>
              <p className="text-sm text-slate-700">{item}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="mx-auto w-full max-w-md">
        <div className="card p-7">
          <h1 className="text-xl font-semibold tracking-tight">Create your account</h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">Free forever for the core assessments.</p>
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <FormError message={error} />
            <Field label="Full name" htmlFor="full_name">
              <Input
                id="full_name"
                required
                minLength={2}
                value={form.full_name}
                onChange={update("full_name")}
                placeholder="Asha Rao"
                autoComplete="name"
              />
            </Field>
            <Field label="Email" htmlFor="email">
              <Input
                id="email"
                type="email"
                required
                value={form.email}
                onChange={update("email")}
                placeholder="you@college.edu"
                autoComplete="email"
              />
            </Field>
            <Field label="Password" htmlFor="password" hint="At least 8 characters.">
              <Input
                id="password"
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={update("password")}
                placeholder="••••••••"
                autoComplete="new-password"
              />
            </Field>
            <Button type="submit" variant="brand" className="w-full" disabled={busy}>
              {busy ? "Creating account…" : "Create free account"}
            </Button>
          </form>
          <p className="mt-5 text-center text-sm text-[var(--color-muted)]">
            Already registered?{" "}
            <Link href="/login" className="font-semibold text-violet-700 hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
