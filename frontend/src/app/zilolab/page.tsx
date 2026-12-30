"use client";

import { useEffect, useState } from "react";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, Card, EmptyState, ErrorNote, PageHeader, SectionHeading, Spinner } from "@/components/common";
import { useApi } from "@/hooks/useApi";
import { assessmentService, codingService } from "@/services";
import type { Question } from "@/types";
import { titleCase } from "@/utils";

export default function ZiroLabPage() {
  const assessments = useApi(assessmentService.list, []);
  const coding = (assessments.data ?? []).find((a) => a.type === "coding");
  const detail = useApi(async () => (coding ? assessmentService.get(coding.id) : null), [coding?.id]);
  const [active, setActive] = useState<Question | null>(null);
  const [code, setCode] = useState("");
  const [result, setResult] = useState<Awaited<ReturnType<typeof codingService.run>> | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const questions = detail.data?.questions ?? [];

  useEffect(() => {
    if (questions.length && !active) {
      setActive(questions[0]);
      setCode(questions[0].starter_code ?? "");
    }
  }, [questions, active]);

  function select(question: Question) {
    setActive(question);
    setCode(question.starter_code ?? "");
    setResult(null);
    setError(null);
  }

  async function run() {
    if (!active) return;
    setRunning(true);
    setError(null);
    try {
      setResult(await codingService.run(code, active.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Runner failed");
    } finally {
      setRunning(false);
    }
  }

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="SkillGraph Lab"
          description="Practice in the browser. Every run executes against real test cases in an isolated Python process."
        >
          <Badge tone="neutral">Python runtime</Badge>
        </PageHeader>

        {detail.loading && <Spinner />}
        {detail.error && <ErrorNote message={detail.error} />}

        {!detail.loading && !questions.length ? (
          <EmptyState title="No lab problems yet" description="Coding challenges will appear here once published." />
        ) : (
          <div className="grid gap-5 lg:grid-cols-[0.8fr_1.4fr]">
            <div>
              <SectionHeading eyebrow="Problems" title="Challenge set" />
              <ul className="mt-3 space-y-2">
                {questions.map((question) => (
                  <li key={question.id}>
                    <button
                      onClick={() => select(question)}
                      className={`w-full rounded-xl border p-3.5 text-left transition ${
                        active?.id === question.id
                          ? "border-violet-400 bg-violet-50/60"
                          : "border-[var(--color-line)] bg-white hover:border-slate-300"
                      }`}
                    >
                      <p className="line-clamp-2 text-sm font-medium leading-6">{question.prompt}</p>
                      <p className="mt-1 text-xs text-[var(--color-muted)]">
                        {titleCase(question.skill)} · {question.test_cases?.length ?? 0} tests
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
              <Card className="mt-4 bg-slate-50">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Exam mode</p>
                <p className="mt-1.5 text-xs leading-5 text-[var(--color-muted)]">
                  Your lab runs are unscored practice. To update your Skill Passport, submit the coding
                  assessment from the Assessments page.
                </p>
              </Card>
            </div>

            <div>
              {active && (
                <>
                  <Card>
                    <div className="flex items-start justify-between gap-3">
                      <p className="whitespace-pre-wrap text-sm font-medium leading-6">{active.prompt}</p>
                      <Badge tone="dark">{active.difficulty}</Badge>
                    </div>
                    {active.test_cases?.length ? (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {active.test_cases.map((test, i) => (
                          <code key={i} className="rounded bg-slate-100 px-2 py-1 text-[11px] text-slate-700">
                            {active.function_name}({JSON.stringify(test.input[0]).slice(0, 24)}…) → {JSON.stringify(test.expected)}
                          </code>
                        ))}
                      </div>
                    ) : null}
                  </Card>

                  <div className="mt-4">
                    <textarea
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      spellCheck={false}
                      className="min-h-72 w-full resize-y rounded-xl border border-slate-800 bg-[var(--color-ink)] p-4 font-mono text-[13px] leading-6 text-slate-100 outline-none focus:border-violet-400"
                    />
                    <div className="mt-2 flex items-center gap-2">
                      <Button variant="brand" onClick={run} disabled={running || !code.trim()}>
                        {running ? "Running…" : "Run against tests"}
                      </Button>
                      {result && (
                        <span className={`text-sm font-semibold ${result.total && result.passed === result.total ? "text-emerald-600" : "text-amber-600"}`}>
                          {result.total ? `${result.passed}/${result.total} passing` : "Executed"}
                        </span>
                      )}
                    </div>
                    {error && <div className="mt-2"><ErrorNote message={error} /></div>}
                  </div>

                  {result && (
                    <div className="mt-4 space-y-2">
                      {result.results.map((r, i) => (
                        <div
                          key={i}
                          className={`rounded-lg border px-3 py-2 text-xs ${
                            r.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-700"
                          }`}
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
                      {result.stdout && (
                        <pre className="max-h-48 overflow-auto rounded-lg bg-slate-950 p-3 text-[11px] text-slate-200">{result.stdout}</pre>
                      )}
                      {result.stderr && (
                        <pre className="max-h-48 overflow-auto rounded-lg bg-rose-950 p-3 text-[11px] text-rose-100">{result.stderr}</pre>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </Protected>
  );
}
