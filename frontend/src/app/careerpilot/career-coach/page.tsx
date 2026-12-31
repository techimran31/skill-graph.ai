"use client";

import { useEffect, useState } from "react";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, ButtonLink, Card, ErrorNote, PageHeader, Spinner } from "@/components/common";
import { useApi } from "@/hooks/useApi";
import { agentService, passportService, roleFitService } from "@/services";
import type { AgentMessage } from "@/types";
import { cn, titleCase } from "@/utils";

export default function CareerCoachAgentPage() {
  const passport = useApi(passportService.mine, []);
  const fit = useApi(() => roleFitService.mine(), []);
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    agentService.history("career-coach").then(setMessages).catch(() => {});
  }, []);

  async function send(text: string) {
    const clean = text.trim();
    if (!clean || sending) return;
    setInput("");
    setSending(true);
    setError(null);
    setMessages((prev) => [
      ...prev,
      { id: -Date.now(), agent_key: "career-coach", sender: "user", content: clean, created_at: new Date().toISOString() },
    ]);
    try {
      const { reply } = await agentService.chat("career-coach", clean);
      setMessages((prev) => [
        ...prev,
        { id: -Date.now() - 1, agent_key: "career-coach", sender: "agent", content: reply, created_at: new Date().toISOString() },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "CareerCoach unavailable");
    } finally {
      setSending(false);
    }
  }

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="CareerCoach Agent · CareerPilot AI"
          description="Analyze skill gaps against target roles, get personalized roadmaps, and plan certifications & projects."
        >
          <ButtonLink href="/my-path" variant="ghost">
            My Path
          </ButtonLink>
        </PageHeader>

        {error && <div className="mb-4"><ErrorNote message={error} /></div>}

        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="space-y-4">
            <Card>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Integrated Profile Snapshot</p>
              {passport.loading ? (
                <Spinner />
              ) : (
                <>
                  <p className="mt-2 text-lg font-semibold text-slate-900">
                    {passport.data?.target_role ?? "Select a Career Path"}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    Readiness: <strong>{Math.round(passport.data?.readiness_score ?? 0)}%</strong> ·{" "}
                    {passport.data?.assessments_completed ?? 0} assessments completed
                  </p>
                </>
              )}
            </Card>

            <Card>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Top Technical Skill Gaps</p>
              <div className="mt-2.5 space-y-2">
                {(fit.data?.gaps ?? []).slice(0, 4).map((g) => (
                  <div key={g.skill} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm">
                    <span className="font-medium">{titleCase(g.skill)}</span>
                    <Badge tone="warn">
                      {Math.round(g.current)} / {Math.round(g.required)}
                    </Badge>
                  </div>
                ))}
                {!fit.data?.gaps?.length && (
                  <p className="text-xs text-slate-500">Take an assessment or select a role in My Path to see gaps.</p>
                )}
              </div>
            </Card>
          </div>

          <Card className="flex h-[520px] flex-col">
            <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3">
              {[
                "Analyze my skill gaps and build a 4-week roadmap",
                "Which certifications and projects should I prioritize?",
                "Am I ready to apply for jobs?",
              ].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => send(q)}
                  className="rounded-full border border-violet-200 bg-violet-50/60 px-3 py-1 text-xs font-medium text-violet-800 hover:bg-violet-100"
                >
                  {q}
                </button>
              ))}
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto py-3">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-6",
                    m.sender === "user" ? "ml-auto bg-violet-600 text-white" : "bg-slate-100 text-slate-800",
                  )}
                >
                  {m.content}
                </div>
              ))}
              {sending && <p className="text-xs text-slate-400">CareerCoach Agent is thinking…</p>}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex gap-2 border-t border-slate-100 pt-3"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask CareerCoach Agent for personalized guidance…"
                className="input flex-1"
              />
              <Button type="submit" variant="brand" disabled={sending || !input.trim()}>
                Ask
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </Protected>
  );
}
