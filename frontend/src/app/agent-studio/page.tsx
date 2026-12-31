"use client";

import { useState } from "react";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, Card, ErrorNote, PageHeader, Spinner } from "@/components/common";
import { useApi } from "@/hooks/useApi";
import { ecosystemService, type CustomAgentItem } from "@/services";
import { cn } from "@/utils";

const MODELS = ["SkillGraph-LLM-Pro", "Gemini-2.5-Flash", "GPT-4o-mini", "Claude-3.5-Sonnet"];
const AVAILABLE_TOOLS = ["Web Search", "Python Code Runner", "SQL Query Engine", "RAG Vector Store", "GitHub API"];

export default function AgentStudioPage() {
  const agents = useApi(ecosystemService.customAgents, []);
  const [selected, setSelected] = useState<CustomAgentItem | null>(null);

  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [objective, setObjective] = useState("");
  const [instructions, setInstructions] = useState("");
  const [model, setModel] = useState(MODELS[0]);
  const [workflowType, setWorkflowType] = useState<"single" | "multi-agent">("single");
  const [tools, setTools] = useState<string[]>(["RAG Vector Store"]);
  const [memoryEnabled, setMemoryEnabled] = useState(true);
  const [creating, setCreating] = useState(false);

  const [testPrompt, setTestPrompt] = useState("");
  const [testResult, setTestResult] = useState<{
    reply: string;
    runs_count: number;
    eval_score: number;
    latency_ms: number;
  } | null>(null);
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleTool(tool: string) {
    setTools((prev) => (prev.includes(tool) ? prev.filter((t) => t !== tool) : [...prev, tool]));
  }

  async function createAgent(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      const created = await ecosystemService.createCustomAgent({
        name,
        role,
        objective,
        instructions,
        model,
        workflow_type: workflowType,
        tools,
        memory_enabled: memoryEnabled,
      });
      setName("");
      setRole("");
      setObjective("");
      setInstructions("");
      await agents.refetch();
      setSelected(created);
      setTestResult(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create agent");
    } finally {
      setCreating(false);
    }
  }

  async function runTest(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !testPrompt.trim()) return;
    setTesting(true);
    setError(null);
    try {
      const res = await ecosystemService.testCustomAgent(selected.id, testPrompt);
      setTestResult(res);
      await agents.refetch();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Test failed");
    } finally {
      setTesting(false);
    }
  }

  async function removeAgent(id: number) {
    await ecosystemService.deleteCustomAgent(id);
    if (selected?.id === id) {
      setSelected(null);
      setTestResult(null);
    }
    await agents.refetch();
  }

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="Agent Studio"
          description="Build custom AI agents, configure instructions, connect LLM models, add tools & memory, and test single or multi-agent workflows."
        >
          <Badge tone="brand">{(agents.data ?? []).length} Custom Agents</Badge>
        </PageHeader>

        {error && <div className="mb-4"><ErrorNote message={error} /></div>}

        <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
          <Card>
            <h2 className="text-lg font-semibold">Build New AI Agent</h2>
            <form onSubmit={createAgent} className="mt-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Agent name (e.g., SQL Reviewer)"
                  className="input"
                />
                <input
                  required
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="Role (e.g., Database Architect)"
                  className="input"
                />
              </div>

              <input
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                placeholder="Primary objective (e.g., Optimize slow SQL queries)"
                className="input"
              />

              <textarea
                required
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="System instructions and behavior guidelines…"
                className="input min-h-24"
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label">LLM Model</label>
                  <select value={model} onChange={(e) => setModel(e.target.value)} className="input">
                    {MODELS.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Workflow Type</label>
                  <select
                    value={workflowType}
                    onChange={(e) => setWorkflowType(e.target.value as "single" | "multi-agent")}
                    className="input"
                  >
                    <option value="single">Single-Agent Workflow</option>
                    <option value="multi-agent">Multi-Agent Workflow</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="label">Tools &amp; Integrations</label>
                <div className="flex flex-wrap gap-1.5">
                  {AVAILABLE_TOOLS.map((tool) => (
                    <button
                      key={tool}
                      type="button"
                      onClick={() => toggleTool(tool)}
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs font-medium",
                        tools.includes(tool)
                          ? "border-violet-600 bg-violet-600 text-white"
                          : "border-slate-200 bg-white text-slate-600",
                      )}
                    >
                      {tool}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={memoryEnabled}
                  onChange={(e) => setMemoryEnabled(e.target.checked)}
                  className="h-4 w-4 accent-violet-600"
                />
                Enable conversation &amp; context memory
              </label>

              <Button type="submit" variant="brand" disabled={creating}>
                {creating ? "Creating Agent…" : "Save & Deploy Agent"}
              </Button>
            </form>
          </Card>

          <div className="space-y-5">
            <Card>
              <h2 className="text-lg font-semibold">Saved Custom Agents</h2>
              {agents.loading && <Spinner />}
              <div className="mt-3 space-y-2.5">
                {(agents.data ?? []).length ? (
                  agents.data!.map((ag) => (
                    <div
                      key={ag.id}
                      className={cn(
                        "flex items-center justify-between gap-3 rounded-xl border p-3 transition",
                        selected?.id === ag.id ? "border-violet-500 bg-violet-50/50" : "border-slate-200",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(ag);
                          setTestResult(null);
                        }}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-slate-900">{ag.name}</p>
                          <Badge tone="brand">{ag.workflow_type}</Badge>
                          <Badge tone="neutral">{ag.model}</Badge>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {ag.role} · Eval {ag.eval_score}% · {ag.runs_count} runs
                        </p>
                      </button>
                      <Button size="sm" variant="ghost" onClick={() => removeAgent(ag.id)}>
                        Delete
                      </Button>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">No custom agents yet. Create your first agent on the left.</p>
                )}
              </div>
            </Card>

            {selected && (
              <Card>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Test &amp; Evaluate: {selected.name}</h3>
                  <Badge tone="success">Eval Score: {selected.eval_score}%</Badge>
                </div>
                <form onSubmit={runTest} className="mt-3 flex gap-2">
                  <input
                    value={testPrompt}
                    onChange={(e) => setTestPrompt(e.target.value)}
                    placeholder="Enter a test prompt to debug this agent…"
                    className="input flex-1"
                  />
                  <Button type="submit" variant="brand" disabled={testing || !testPrompt.trim()}>
                    {testing ? "Running…" : "Run Test"}
                  </Button>
                </form>

                {testResult && (
                  <div className="mt-4 rounded-xl bg-slate-50 p-4">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Latency: {testResult.latency_ms}ms</span>
                      <span>Total Runs: {testResult.runs_count}</span>
                    </div>
                    <pre className="mt-2 whitespace-pre-wrap font-sans text-sm leading-6 text-slate-800">
                      {testResult.reply}
                    </pre>
                  </div>
                )}
              </Card>
            )}
          </div>
        </div>
      </div>
    </Protected>
  );
}
