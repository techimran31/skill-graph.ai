"use client";

import { useState } from "react";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, Card, ErrorNote, PageHeader } from "@/components/common";
import { ecosystemService } from "@/services";
import { cn } from "@/utils";

const TOOLS = [
  { key: "code-explanation", label: "Code Explanation", placeholder: "Paste code snippet to explain step-by-step…" },
  { key: "code-debugging", label: "Code Debugging", placeholder: "Paste buggy code + error message…" },
  { key: "sql-generator", label: "SQL Query Generation", placeholder: "Describe the tables and query you need…" },
  { key: "python-generator", label: "Python Code Generation", placeholder: "Describe the Python function or script to generate…" },
  { key: "concept-explainer", label: "Technical Concept Explanation", placeholder: "Enter a concept (e.g., RAG, Transformer Attention, ACID)…" },
  { key: "prompt-generator", label: "Prompt Generation", placeholder: "Describe the AI task you want a structured prompt for…" },
  { key: "project-ideas", label: "Project Idea Generation", placeholder: "Enter your target role and tech stack…" },
  { key: "doc-generator", label: "Documentation Generation", placeholder: "Paste code or API spec to generate documentation…" },
  { key: "roadmap-generator", label: "Learning Roadmap Generation", placeholder: "Enter skill/role & available weeks…" },
];

export default function AIToolsPage() {
  const [selectedTool, setSelectedTool] = useState(TOOLS[0]);
  const [inputText, setInputText] = useState("");
  const [context, setContext] = useState("");
  const [output, setOutput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runTool(e: React.FormEvent) {
    e.preventDefault();
    if (inputText.trim().length < 2) return;
    setBusy(true);
    setError(null);
    try {
      const res = await ecosystemService.runAiTool(selectedTool.key, inputText, context);
      setOutput(res.output);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Tool execution failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="AI Tools Library"
          description="9 specialized AI utilities for coding, debugging, SQL, prompt engineering, documentation, and roadmaps."
        >
          <Badge tone="brand">9 AI Tools Active</Badge>
        </PageHeader>

        {error && <div className="mb-4"><ErrorNote message={error} /></div>}

        <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
          <div className="space-y-1.5">
            {TOOLS.map((tool) => (
              <button
                key={tool.key}
                type="button"
                onClick={() => {
                  setSelectedTool(tool);
                  setOutput("");
                }}
                className={cn(
                  "w-full rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition",
                  selectedTool.key === tool.key
                    ? "border-violet-500 bg-violet-50 text-violet-900"
                    : "border-slate-200 bg-white text-slate-700 hover:border-violet-300",
                )}
              >
                {tool.label}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <Card>
              <h2 className="text-lg font-semibold text-slate-900">{selectedTool.label}</h2>
              <form onSubmit={runTool} className="mt-3 space-y-3">
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={selectedTool.placeholder}
                  className="input min-h-36 font-mono text-xs"
                  required
                />
                <input
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  placeholder="Optional context (e.g., language version, target role, constraints)"
                  className="input"
                />
                <Button type="submit" variant="brand" disabled={busy || inputText.trim().length < 2}>
                  {busy ? "Generating…" : `Run ${selectedTool.label}`}
                </Button>
              </form>
            </Card>

            {output && (
              <Card className="bg-slate-50">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wide text-violet-700">AI Output</p>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => navigator.clipboard.writeText(output)}
                  >
                    Copy
                  </Button>
                </div>
                <pre className="mt-3 whitespace-pre-wrap font-sans text-sm leading-6 text-slate-800">
                  {output}
                </pre>
              </Card>
            )}
          </div>
        </div>
      </div>
    </Protected>
  );
}
