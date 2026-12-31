"use client";

import { useEffect, useState } from "react";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, Card, ErrorNote, PageHeader, Spinner } from "@/components/common";
import { agentService } from "@/services";
import type { AgentMessage } from "@/types";
import { cn } from "@/utils";

const MENTORS = [
  { key: "python-mentor", name: "Python Mentor", domain: "Python, OOP, Async & FastAPI", badge: "Python" },
  { key: "java-mentor", name: "Java Mentor", domain: "Core Java, Spring Boot, Hibernate & JPA", badge: "Java" },
  { key: "aiml-mentor", name: "AI/ML Mentor", domain: "ML, Deep Learning, LLMs, RAG & MLOps", badge: "AI / ML" },
  { key: "ds-mentor", name: "Data Science Mentor", domain: "Statistics, EDA, Feature Engineering", badge: "Data Science" },
  { key: "da-mentor", name: "Data Analytics Mentor", domain: "SQL, Excel, Power BI & Pandas", badge: "Analytics" },
  { key: "fullstack-mentor", name: "Full Stack Development Mentor", domain: "React.js, REST APIs, DBs & Deployment", badge: "Full Stack" },
  { key: "interview-mentor", name: "Interview Preparation Mentor", domain: "DSA, System Design & Behavioral", badge: "Interviews" },
];

export default function AIMentorsPage() {
  const [activeKey, setActiveKey] = useState(MENTORS[0].key);
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    agentService
      .history(activeKey)
      .then((res) => {
        if (!cancelled) setMessages(res);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load chat history");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeKey]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;
    setInput("");
    setSending(true);
    setError(null);
    setMessages((prev) => [
      ...prev,
      { id: -Date.now(), agent_key: activeKey, sender: "user", content: text, created_at: new Date().toISOString() },
    ]);
    try {
      const { reply } = await agentService.chat(activeKey, text);
      setMessages((prev) => [
        ...prev,
        { id: -Date.now() - 1, agent_key: activeKey, sender: "agent", content: reply, created_at: new Date().toISOString() },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Mentor unavailable");
    } finally {
      setSending(false);
    }
  }

  const active = MENTORS.find((m) => m.key === activeKey)!;

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="AI Mentors"
          description="Ask questions, clarify concepts, and receive personalized technical guidance across 7 specialized domains."
        />

        {error && <div className="mb-4"><ErrorNote message={error} /></div>}

        <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
          <div className="space-y-2">
            {MENTORS.map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => setActiveKey(m.key)}
                className={cn(
                  "w-full rounded-2xl border p-3.5 text-left transition",
                  activeKey === m.key
                    ? "border-violet-500 bg-violet-50/70 ring-1 ring-violet-400"
                    : "border-slate-200 bg-white hover:border-violet-300",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">{m.name}</p>
                  <Badge tone="brand">{m.badge}</Badge>
                </div>
                <p className="mt-1 text-xs text-slate-500">{m.domain}</p>
              </button>
            ))}
          </div>

          <Card className="flex h-[560px] flex-col">
            <div className="border-b border-slate-100 pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">{active.name}</h2>
                  <p className="text-xs text-slate-500">{active.domain}</p>
                </div>
                <Badge tone="success">Online 24×7</Badge>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto py-4">
              {loading && <Spinner label="Loading conversation…" />}
              {!loading && messages.length === 0 && (
                <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                  Ask <strong>{active.name}</strong> anything about {active.domain}. Try: &ldquo;Explain a core concept with a real-world example and give me a practice exercise.&rdquo;
                </div>
              )}
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-6",
                    msg.sender === "user"
                      ? "ml-auto bg-violet-600 text-white"
                      : "bg-slate-100 text-slate-800",
                  )}
                >
                  {msg.content}
                </div>
              ))}
              {sending && <p className="text-xs text-slate-400">{active.name} is typing…</p>}
            </div>

            <form onSubmit={send} className="flex gap-2 border-t border-slate-100 pt-3">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Ask ${active.name} a question…`}
                className="input flex-1"
              />
              <Button type="submit" variant="brand" disabled={sending || !input.trim()}>
                Send
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </Protected>
  );
}
