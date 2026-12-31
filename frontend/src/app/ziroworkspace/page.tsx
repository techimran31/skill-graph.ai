"use client";

import { useEffect, useState } from "react";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, ButtonLink, Card, PageHeader, ProgressBar, Spinner } from "@/components/common";
import { useAuth } from "@/context/AuthContext";
import { useApi } from "@/hooks/useApi";
import { codingService, ecosystemService, type UserProjectItem } from "@/services";
import { cn } from "@/utils";

export default function SkillGraphWorkspacePage() {
  const { user } = useAuth();
  const projects = useApi(ecosystemService.projects, []);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [code, setCode] = useState("def solve(n):\n    return n * n\n\nprint(solve(7))");
  const [runOut, setRunOut] = useState<string>("");
  const [running, setRunning] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);

  const items = projects.data ?? [];
  const active: UserProjectItem | undefined = items.find((p) => p.id === activeId) ?? items[0];

  useEffect(() => {
    if (active) {
      setActiveId(active.id);
      setNotes(active.notes ?? "");
    }
  }, [active?.id]);

  async function toggleTask(taskId: string) {
    if (!active) return;
    const nextTasks = active.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t));
    await ecosystemService.updateProject(active.id, { tasks: nextTasks });
    await projects.refetch();
  }

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!active || !newTaskTitle.trim()) return;
    const nextTasks = [
      ...active.tasks,
      { id: crypto.randomUUID(), title: newTaskTitle.trim(), done: false },
    ];
    await ecosystemService.updateProject(active.id, { tasks: nextTasks });
    setNewTaskTitle("");
    await projects.refetch();
  }

  async function saveNotes() {
    if (!active) return;
    setSavingNotes(true);
    try {
      await ecosystemService.updateProject(active.id, { notes });
      await projects.refetch();
    } finally {
      setSavingNotes(false);
    }
  }

  async function runCode() {
    setRunning(true);
    try {
      const res = await codingService.run(code);
      setRunOut(res.stdout || res.stderr || "Executed with no output.");
    } catch (err) {
      setRunOut(err instanceof Error ? err.message : "Execution error");
    } finally {
      setRunning(false);
    }
  }

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="SkillGraph Workspace"
          description={`Personal development workspace for ${user?.full_name.split(" ")[0]} — manage project tasks, notes, and code in one place.`}
        >
          <ButtonLink href="/zilolab" variant="ghost">
            SkillGraph Lab
          </ButtonLink>
          <ButtonLink href="/buildai-projects" variant="brand">
            BuildAI Projects
          </ButtonLink>
        </PageHeader>

        {projects.loading && <Spinner label="Loading workspace…" />}

        <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
          {/* Project Switcher */}
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Workspace Projects</p>
            {items.map((proj) => (
              <button
                key={proj.id}
                type="button"
                onClick={() => {
                  setActiveId(proj.id);
                  setNotes(proj.notes ?? "");
                }}
                className={cn(
                  "w-full rounded-xl border p-3 text-left transition",
                  active?.id === proj.id
                    ? "border-violet-500 bg-violet-50/70"
                    : "border-slate-200 bg-white hover:border-violet-300",
                )}
              >
                <p className="text-sm font-semibold text-slate-900">{proj.title}</p>
                <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                  <span>{proj.category}</span>
                  <span>{proj.progress}%</span>
                </div>
                <ProgressBar value={proj.progress} className="mt-1.5" />
              </button>
            ))}
          </div>

          {active && (
            <div className="space-y-5">
              <Card>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">{active.title}</h2>
                    <p className="text-xs text-slate-500">{active.description}</p>
                  </div>
                  <Badge tone="brand">{active.progress}% Complete</Badge>
                </div>

                <div className="mt-4 grid gap-5 md:grid-cols-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Task Management</p>
                    <ul className="mt-2 space-y-2">
                      {active.tasks.map((t) => (
                        <li key={t.id}>
                          <label className="flex cursor-pointer items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              checked={t.done}
                              onChange={() => toggleTask(t.id)}
                              className="h-4 w-4 accent-violet-600"
                            />
                            <span className={t.done ? "line-through text-slate-400" : "text-slate-700"}>{t.title}</span>
                          </label>
                        </li>
                      ))}
                    </ul>
                    <form onSubmit={addTask} className="mt-3 flex gap-2">
                      <input
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        placeholder="Add task…"
                        className="input flex-1 text-xs"
                      />
                      <Button type="submit" size="sm" variant="ghost">Add</Button>
                    </form>
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Learning &amp; Dev Notes</p>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Write architecture notes, commands, or learnings…"
                      className="input mt-2 min-h-32 text-xs"
                    />
                    <Button size="sm" variant="brand" className="mt-2" onClick={saveNotes} disabled={savingNotes}>
                      {savingNotes ? "Saving…" : "Save Notes"}
                    </Button>
                  </div>
                </div>
              </Card>

              <Card>
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold">Quick Scratchpad Code Editor (Python)</h3>
                  <Button size="sm" variant="brand" onClick={runCode} disabled={running}>
                    {running ? "Running…" : "Run Code"}
                  </Button>
                </div>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  spellCheck={false}
                  className="input mt-3 min-h-40 font-mono text-xs"
                />
                {runOut && (
                  <pre className="mt-3 rounded-xl bg-slate-900 p-3 font-mono text-xs text-emerald-300">
                    {runOut}
                  </pre>
                )}
              </Card>
            </div>
          )}
        </div>
      </div>
    </Protected>
  );
}
