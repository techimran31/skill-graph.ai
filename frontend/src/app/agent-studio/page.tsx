"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, Card, ErrorNote, Spinner } from "@/components/common";
import { agentService } from "@/services";
import type { AgentMessage } from "@/types";
import { cn } from "@/utils";

const PROMPTS = [
  "What should I do next?",
  "Review my profile",
  "Give me a practice task",
  "How do I get interview-ready?",
];

const ACCENT: Record<string, string> = {
  zaara: "from-violet-500 to-fuchsia-500",
  ayan: "from-sky-500 to-blue-600",
  veda: "from-amber-500 to-orange-500",
  "resume-ai": "from-emerald-500 to-teal-600",
  "career-ai": "from-rose-500 to-red-500",
  "skill-ai": "from-violet-500 to-purple-600",
  "placement-ai": "from-orange-500 to-amber-500",
  "build-ai": "from-red-500 to-orange-500",
  "company-sets": "from-blue-500 to-indigo-600",
  "apply-jobs": "from-amber-500 to-yellow-500",
};

function Studio() {
  const params = useSearchParams();
  const requested = params.get("agent") ?? "";
  const agents = useApiSafe();
  const [agentKey, setAgentKey] = useState("");
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!agents.data?.length || agentKey) return;
    const valid = agents.data.some((a) => a.key === requested);
    setAgentKey(valid ? requested : agents.data[0].key);
  }, [agents.data, requested, agentKey]);

  useEffect(() => {
    if (!agentKey) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    setMessages([]);
    agentService
      .history(agentKey)
      .then((items) => {
        if (!cancelled) setMessages(items);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load history");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [agentKey]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || loading || !agentKey) return;
    setInput("");
    setError(null);
    setMessages((prev) => [
      ...prev,
      { id: -Date.now(), agent_key: agentKey, sender: "user", content: message, created_at: new Date().toISOString() },
    ]);
    setLoading(true);
    try {
      const { reply } = await agentService.chat(agentKey, message);
      setMessages((prev) => [
        ...prev,
        { id: -Date.now() - 1, agent_key: agentKey, sender: "agent", content: reply, created_at: new Date().toISOString() },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Agent unavailable");
    } finally {
      setLoading(false);
    }
  }

  const active = agents.data?.find((a) => a.key === agentKey);

  return (
    <div className="mx-auto w-full max-w-[1180px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-violet-600">Your AI team</p>
          <h1 className="mt-1 text-[26px] font-semibold tracking-tight">Agent Studio</h1>
          <p className="mt-1 text-[13px] text-slate-500">
            Mentors that can see your verified skills, gaps and learning plan.
          </p>
        </div>
        <Badge tone="success">10 agents · available 24×7</Badge>
      </div>

      {agents.error && <div className="mt-4"><ErrorNote message={agents.error} /></div>}

      <div className="mt-5 grid gap-4 xl:grid-cols-[300px_1fr]">
        <div className="order-2 xl:order-1">
          <div className="grid max-h-[220px] grid-cols-2 gap-2 overflow-y-auto rounded-2xl border border-slate-100 bg-white p-2 xl:max-h-none xl:grid-cols-1">
            {agents.loading && <Spinner label="Loading agents…" />}
            {(agents.data ?? []).map((agent) => (
              <button
                key={agent.key}
                type="button"
                onClick={() => setAgentKey(agent.key)}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl p-2 text-left transition",
                  agentKey === agent.key ? "bg-violet-50 ring-1 ring-violet-200" : "hover:bg-slate-50",
                )}
              >
                <span
                  className={cn(
                    "grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br text-[11px] font-bold text-white",
                    ACCENT[agent.key] ?? "from-violet-500 to-fuchsia-500",
                  )}
                >
                  {agent.name.slice(0, 2)}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-semibold">{agent.name}</span>
                  <span className="block truncate text-[10.5px] text-slate-500">{agent.role}</span>
                </span>
              </button>
            ))}
          </div>
          <div className="mt-3 rounded-2xl bg-white p-4 ring-1 ring-slate-100">
            <p className="text-[10.5px] font-bold uppercase tracking-wide text-slate-500">Suggested prompts</p>
            <div className="mt-2 flex flex-wrap gap-1.5 xl:flex-col xl:items-start">
              {PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => send(prompt)}
                  className="rounded-full border border-slate-200 px-2.5 py-1 text-[11px] text-slate-600 hover:border-violet-300 hover:text-violet-700"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </div>

        <Card className="order-1 flex h-[560px] flex-col p-0 xl:order-2">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  "grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br text-[11px] font-bold text-white",
                  ACCENT[agentKey] ?? "from-violet-500 to-fuchsia-500",
                )}
              >
                {active?.name.slice(0, 2) ?? "AI"}
              </span>
              <div>
                <p className="text-[14px] font-semibold">{active?.name ?? "Agent"}</p>
                <p className="text-[11px] text-slate-500">{active?.role ?? "Loading…"}</p>
              </div>
            </div>
            <span className="h-2 w-2 rounded-full bg-emerald-500" title="online" />
          </div>

          <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
            {loading && !messages.length && <Spinner label="Loading conversation…" />}
            {!loading && !messages.length && (
              <div className="mx-auto max-w-sm py-12 text-center">
                <p className="text-sm font-medium">Start with a question</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  {active?.name} can see your target role, assessed skills and recommended courses.
                </p>
              </div>
            )}
            {messages.map((message) => (
              <div key={message.id} className={cn("flex", message.sender === "user" ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-[13px] leading-6",
                    message.sender === "user"
                      ? "rounded-br-sm bg-[var(--color-ink)] text-white"
                      : "rounded-bl-sm bg-slate-100 text-slate-800",
                  )}
                >
                  {message.content}
                </div>
              </div>
            ))}
            {loading && messages.length > 0 && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-sm bg-slate-100 px-4 py-2.5 text-sm text-slate-500">thinking…</div>
              </div>
            )}
          </div>

          {error && <div className="px-5 pb-2"><ErrorNote message={error} /></div>}

          <form
            onSubmit={(event) => {
              event.preventDefault();
              send(input);
            }}
            className="flex gap-2 border-t border-slate-100 p-3.5"
          >
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={`Message ${active?.name ?? "agent"}…`}
              className="input"
            />
            <Button type="submit" variant="brand" disabled={!input.trim() || loading}>
              Send
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}

function useApiSafe() {
  const [state, setState] = useState<{
    data: { key: string; name: string; role: string }[] | null;
    error: string | null;
    loading: boolean;
  }>({ data: null, error: null, loading: true });

  useEffect(() => {
    let cancelled = false;
    agentService
      .list()
      .then((data) => {
        if (!cancelled) setState({ data, error: null, loading: false });
      })
      .catch((error) => {
        if (!cancelled)
          setState({ data: null, error: error instanceof Error ? error.message : "Failed", loading: false });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}

export default function AgentStudioPage() {
  return (
    <Protected>
      <Suspense fallback={<div className="mx-auto max-w-[1180px] px-6 py-10"><Spinner /></div>}>
        <Studio />
      </Suspense>
    </Protected>
  );
}
