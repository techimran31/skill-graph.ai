"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, Card, ErrorNote, PageHeader, Spinner } from "@/components/common";
import { ButtonLink } from "@/components/common/Button";
import { Textarea } from "@/components/forms";
import { useApi } from "@/hooks/useApi";
import { assessmentService, codingService } from "@/services";
import type { Assessment, Question } from "@/types";
import { cn, titleCase } from "@/utils";

type RunResult = Awaited<ReturnType<typeof codingService.run>>;

function QuestionCard({
  question,
  index,
  value,
  onChange,
}: {
  question: Question;
  index: number;
  value: string;
  onChange: (value: string) => void;
}) {
  const [run, setRun] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);

  async function execute() {
    setRunning(true);
    setRunError(null);
    try {
      const result = await codingService.run(value, question.id);
      setRun(result);
    } catch (err) {
      setRunError(err instanceof Error ? err.message : "Runner failed");
    } finally {
      setRunning(false);
    }
  }

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-slate-100 text-xs font-bold text-slate-700">
            {index + 1}
          </span>
          <div>
            <p className="whitespace-pre-wrap text-sm font-medium leading-6">{question.prompt}</p>
            <p className="mt-1 text-xs text-[var(--color-muted)]">
              {titleCase(question.skill)} · {question.difficulty}
            </p>
          </div>
        </div>
        <Badge tone={question.kind === "coding" ? "dark" : "brand"}>{titleCase(question.kind)}</Badge>
      </div>

      <div className="mt-4">
        {question.kind === "mcq" && (
          <div className="space-y-2">
            {(question.options ?? []).map((option, optionIndex) => (
              <label
                key={option}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 text-sm transition",
                  value === String(optionIndex)
                    ? "border-violet-400 bg-violet-50/70"
                    : "border-[var(--color-line)] hover:border-slate-300",
                )}
              >
                <input
                  type="radio"
                  name={`q-${question.id}`}
                  checked={value === String(optionIndex)}
                  onChange={() => onChange(String(optionIndex))}
                  className="accent-violet-600"
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
        )}

        {question.kind === "coding" && (
          <div>
            {question.test_cases?.length ? (
              <p className="mb-2 text-xs text-[var(--color-muted)]">
                {question.test_cases.length} hidden-style test cases · implement{" "}
                <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px]">
                  {question.function_name}
                </code>
              </p>
            ) : null}
            <textarea
              value={value}
              onChange={(e) => onChange(e.target.value)}
              spellCheck={false}
              className="min-h-56 w-full resize-y rounded-lg border border-slate-700 bg-[var(--color-ink)] p-3.5 font-mono text-[13px] leading-6 text-slate-100 outline-none focus:border-violet-400"
            />
            <div className="mt-2 flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={execute} disabled={running || !value.trim()} type="button">
                {running ? "Running…" : "Run tests"}
              </Button>
              {run && (
                <span
                  className={cn(
                    "text-xs font-semibold",
                    run.total && run.passed === run.total ? "text-emerald-600" : "text-amber-600",
                  )}
                >
                  {run.total ? `${run.passed}/${run.total} passed` : "Executed"}
                </span>
              )}
            </div>
            {runError && <p className="mt-2 text-xs text-rose-600">{runError}</p>}
            {run && (
              <div className="mt-3 space-y-2">
                {run.results.map((r, i) => (
                  <div
                    key={i}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-xs",
                      r.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-700",
                    )}
                  >
                    <span className="font-semibold">Case {i + 1}: {r.ok ? "pass" : "fail"}</span>
                    {!r.ok && r.error && <span className="ml-2 font-mono">{r.error}</span>}
                    {!r.ok && !r.error && (
                      <span className="ml-2 font-mono">
                        got {JSON.stringify(r.got)} · expected {JSON.stringify(r.expected)}
                      </span>
                    )}
                  </div>
                ))}
                {run.stdout && (
                  <pre className="max-h-40 overflow-auto rounded-lg bg-slate-950 p-3 text-[11px] text-slate-200">
                    {run.stdout}
                  </pre>
                )}
                {run.stderr && (
                  <pre className="max-h-40 overflow-auto rounded-lg bg-rose-950 p-3 text-[11px] text-rose-100">
                    {run.stderr}
                  </pre>
                )}
              </div>
            )}
          </div>
        )}

        {question.kind === "text" && (
          <Textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Use the STAR method: Situation, Task, Action, Result. Aim for 120-180 words."
            className="min-h-40"
          />
        )}
      </div>
    </Card>
  );
}

function Runner({ assessment }: { assessment: Assessment }) {
  const router = useRouter();
  const questions = assessment.questions ?? [];
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(assessment.duration_minutes * 60);

  useEffect(() => {
    const initial: Record<string, string> = {};
    for (const q of questions) initial[q.id] = q.kind === "coding" ? q.starter_code ?? "" : "";
    setAnswers(initial);
  }, [questions]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const answered = useMemo(
    () => questions.filter((q) => (answers[q.id] ?? "").trim().length > 0).length,
    [answers, questions],
  );

  const minutes = Math.floor(Math.max(secondsLeft, 0) / 60);
  const seconds = Math.max(secondsLeft, 0) % 60;

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const attempt = await assessmentService.submit(assessment.id, answers);
      router.push(`/assessments/${assessment.id}/result/${attempt.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed");
      setBusy(false);
    }
  }

  return (
    <div className="container-page py-8">
      <div className="sticky top-16 z-30 -mx-5 mb-6 border-b border-[var(--color-line)] bg-[#f6f7fb]/95 px-5 py-3 backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link href="/assessments" className="text-xs text-slate-500 hover:text-violet-700">
              ← All assessments
            </Link>
            <h1 className="text-lg font-semibold tracking-tight">{assessment.title}</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold tabular-nums text-slate-700 ring-1 ring-[var(--color-line)]">
              ⏱ {minutes}:{seconds.toString().padStart(2, "0")}
            </span>
            <span className="text-xs text-[var(--color-muted)]">
              {answered}/{questions.length} answered
            </span>
            <Button variant="brand" onClick={submit} disabled={busy || answered === 0}>
              {busy ? "Evaluating…" : "Submit"}
            </Button>
          </div>
        </div>
      </div>

      {error && <div className="mb-4"><ErrorNote message={error} /></div>}

      <div className="space-y-4">
        {questions.map((question, index) => (
          <QuestionCard
            key={question.id}
            question={question}
            index={index}
            value={answers[question.id] ?? ""}
            onChange={(value) => setAnswers((prev) => ({ ...prev, [question.id]: value }))}
          />
        ))}
      </div>

      <div className="mt-6 flex justify-end">
        <Button variant="brand" size="lg" onClick={submit} disabled={busy || answered === 0}>
          {busy ? "Evaluating…" : "Submit for AI evaluation"}
        </Button>
      </div>
    </div>
  );
}

export default function AssessmentRunnerPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const assessment = useApi(() => assessmentService.get(id), [id]);

  return (
    <Protected>
      {assessment.loading ? (
        <div className="container-page py-10"><Spinner /></div>
      ) : assessment.error ? (
        <div className="container-page py-10">
          <ErrorNote message={assessment.error} />
          <div className="mt-4"><ButtonLink href="/assessments" variant="ghost">Back to assessments</ButtonLink></div>
        </div>
      ) : assessment.data ? (
        <Runner assessment={assessment.data} />
      ) : null}
    </Protected>
  );
}
