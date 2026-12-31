"use client";

import { useEffect, useState } from "react";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, Card, ErrorNote, PageHeader, Spinner } from "@/components/common";
import { agentService } from "@/services";
import type { AgentMessage } from "@/types";
import { cn } from "@/utils";

const INTERVIEW_TYPES = ["Technical Interview", "HR Interview", "Behavioral (STAR)", "Role-Based Mock"];

export default function MockInterviewAgentPage() {
  const [mode, setMode] = useState(INTERVIEW_TYPES[0]);
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    agentService
      .history("mock-interview")
      .then(setMessages)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load session"))
      .finally(() => setLoading(false));
  }, []);

  async function send(text: string) {
    const clean = text.trim();
    if (!clean || sending) return;
    setInput("");
    setSending(true);
    setError(null);
    setMessages((prev) => [
      ...prev,
      { id: -Date.now(), agent_key: "mock-interview", sender: "user", content: clean, created_at: new Date().toISOString() },
    ]);
    try {
      const { reply } = await agentService.chat("mock-interview", clean);
      setMessages((prev) => [
        ...prev,
        { id: -Date.now() - 1, agent_key: "mock-interview", sender: "agent", content: reply, created_at: new Date().toISOString() },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Interview agent unavailable");
    } finally {
      setSending(false);
    }
  }

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="MockInterview Agent · CareerPilot AI"
          description="Practice role-based, technical, HR, and behavioral interviews with instant scoring and feedback."
        >
          <Badge tone="brand">5-25 ZP per session</Badge>
        </PageHeader>

        {error && <div className="mb-4"><ErrorNote message={error} /></div>}

        <div className="mb-4 flex flex-wrap items-center gap-2">
          {INTERVIEW_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setMode(t)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                mode === t ? "border-violet-600 bg-violet-600 text-white" : "border-slate-200 bg-white text-slate-600",
              )}
            >
              {t}
            </button>
          ))}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => send(`Start a ${mode} for my target career path. Ask me question 1.`)}
            disabled={sending}
          >
            Start New {mode}
          </Button>
        </div>

        <Card className="flex h-[540px] flex-col">
          <div className="flex-1 space-y-3 overflow-y-auto py-3">
            {loading && <Spinner label="Loading interview history…" />}
            {!loading && messages.length === 0 && (
              <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                Click <strong>Start New {mode}</strong> above or type your response below to begin your interactive mock interview.
              </div>
            )}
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
            {sending && <p className="text-xs text-slate-400">MockInterview Agent is evaluating…</p>}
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
              placeholder="Type your interview answer…"
              className="input flex-1"
            />
            <Button type="submit" variant="brand" disabled={sending || !input.trim()}>
              Submit Answer
            </Button>
          </form>
        </Card>
      </div>
    </Protected>
  );
}
