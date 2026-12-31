"use client";

import { useState } from "react";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, ButtonLink, Card, ErrorNote, PageHeader, ProgressBar, Spinner } from "@/components/common";
import { useApi } from "@/hooks/useApi";
import { ecosystemService, type UserProjectItem } from "@/services";
import { cn } from "@/utils";

export default function BuildAIProjectsPage() {
  const projects = useApi(ecosystemService.projects, []);
  const [difficulty, setDifficulty] = useState("all");
  const [category, setCategory] = useState("all");
  const [showNew, setShowNew] = useState(false);
  const [title, setTitle] = useState("");
  const [newCat, setNewCat] = useState("AI & LLM");
  const [newDiff, setNewDiff] = useState("intermediate");
  const [desc, setDesc] = useState("");
  const [stack, setStack] = useState("Python, FastAPI, React");
  const [githubInputs, setGithubInputs] = useState<Record<number, string>>({});
  const [aiIdea, setAiIdea] = useState("");
  const [ideaBusy, setIdeaBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const items = (projects.data ?? []).filter(
    (p) =>
      (difficulty === "all" || p.difficulty === difficulty) &&
      (category === "all" || p.category === category),
  );

  async function toggleTask(proj: UserProjectItem, taskId: string) {
    const nextTasks = proj.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t));
    await ecosystemService.updateProject(proj.id, { tasks: nextTasks });
    await projects.refetch();
  }

  async function saveGithub(proj: UserProjectItem) {
    const url = (githubInputs[proj.id] ?? proj.github_url ?? "").trim();
    await ecosystemService.updateProject(proj.id, { github_url: url });
    await projects.refetch();
  }

  async function togglePublish(proj: UserProjectItem) {
    await ecosystemService.updateProject(proj.id, { published: !proj.published });
    await projects.refetch();
  }

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await ecosystemService.createProject({
        title,
        category: newCat,
        difficulty: newDiff,
        role_slug: "ai-developer",
        description: desc,
        tech_stack: stack.split(",").map((s) => s.trim()).filter(Boolean),
      });
      setTitle("");
      setDesc("");
      setShowNew(false);
      await projects.refetch();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create project");
    }
  }

  async function generateIdeas() {
    setIdeaBusy(true);
    try {
      const res = await ecosystemService.runAiTool(
        "project-ideas",
        `Recommend portfolio projects for ${category === "all" ? "AI & Full Stack" : category} at ${difficulty === "all" ? "intermediate" : difficulty} level.`,
      );
      setAiIdea(res.output);
    } finally {
      setIdeaBusy(false);
    }
  }

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="BuildAI Projects"
          description="AI-assisted portfolio projects with milestones, tech stack guidance, GitHub integration, and publishing."
        >
          <Button variant="ghost" onClick={generateIdeas} disabled={ideaBusy}>
            {ideaBusy ? "Thinking…" : "AI Project Ideas"}
          </Button>
          <Button variant="brand" onClick={() => setShowNew((v) => !v)}>
            {showNew ? "Cancel" : "+ New Project"}
          </Button>
        </PageHeader>

        {error && <div className="mb-4"><ErrorNote message={error} /></div>}

        {aiIdea && (
          <Card className="mb-6 border-violet-200 bg-violet-50/40">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wide text-violet-700">AI Project Recommendations</p>
              <button type="button" onClick={() => setAiIdea("")} className="text-xs text-slate-500 hover:text-slate-800">
                Dismiss
              </button>
            </div>
            <pre className="mt-2 whitespace-pre-wrap font-sans text-sm leading-6 text-slate-700">{aiIdea}</pre>
          </Card>
        )}

        {showNew && (
          <Card className="mb-6">
            <h2 className="text-lg font-semibold">Create BuildAI Project</h2>
            <form onSubmit={createProject} className="mt-3 grid gap-3 sm:grid-cols-2">
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Project title"
                className="input"
              />
              <input
                value={stack}
                onChange={(e) => setStack(e.target.value)}
                placeholder="Tech stack (comma-separated)"
                className="input"
              />
              <select value={newCat} onChange={(e) => setNewCat(e.target.value)} className="input">
                <option>AI &amp; LLM</option>
                <option>Data Analytics</option>
                <option>Data Science &amp; ML</option>
                <option>Full Stack</option>
              </select>
              <select value={newDiff} onChange={(e) => setNewDiff(e.target.value)} className="input">
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
              <textarea
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Project requirements & architecture summary…"
                className="input sm:col-span-2"
              />
              <div>
                <Button type="submit" variant="brand">Create Project</Button>
              </div>
            </form>
          </Card>
        )}

        <div className="mb-5 flex flex-wrap gap-2">
          {["all", "beginner", "intermediate", "advanced"].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDifficulty(d)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-semibold capitalize",
                difficulty === d ? "border-violet-600 bg-violet-600 text-white" : "border-slate-200 bg-white text-slate-600",
              )}
            >
              {d}
            </button>
          ))}
          {["all", "AI & LLM", "Data Analytics", "Data Science & ML", "Full Stack"].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-semibold",
                category === c ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white text-slate-600",
              )}
            >
              {c === "all" ? "All Categories" : c}
            </button>
          ))}
        </div>

        {projects.loading && <Spinner label="Loading BuildAI projects…" />}

        <div className="grid gap-5 lg:grid-cols-2">
          {items.map((proj) => (
            <Card key={proj.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="brand">{proj.category}</Badge>
                    <Badge tone="neutral">{proj.difficulty}</Badge>
                    {proj.published && <Badge tone="success">Published to Portfolio</Badge>}
                  </div>
                  <h3 className="mt-2 text-lg font-semibold text-slate-900">{proj.title}</h3>
                </div>
                <span className="text-lg font-semibold tabular-nums text-violet-700">{proj.progress}%</span>
              </div>

              <p className="mt-1.5 text-sm text-slate-600">{proj.description}</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {proj.tech_stack.map((tech) => (
                  <Badge key={tech} tone="neutral">{tech}</Badge>
                ))}
              </div>
              <ProgressBar value={proj.progress} className="mt-3" />

              <ul className="mt-4 space-y-2">
                {proj.tasks.map((t) => (
                  <li key={t.id}>
                    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
                      <input
                        type="checkbox"
                        checked={t.done}
                        onChange={() => toggleTask(proj, t.id)}
                        className="h-4 w-4 rounded accent-violet-600"
                      />
                      <span className={t.done ? "line-through text-slate-400" : ""}>{t.title}</span>
                    </label>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                <input
                  value={githubInputs[proj.id] ?? proj.github_url ?? ""}
                  onChange={(e) => setGithubInputs((prev) => ({ ...prev, [proj.id]: e.target.value }))}
                  placeholder="https://github.com/username/repo"
                  className="input flex-1 text-xs"
                />
                <Button size="sm" variant="ghost" onClick={() => saveGithub(proj)}>
                  Save Repo
                </Button>
                <Button size="sm" variant={proj.published ? "ghost" : "brand"} onClick={() => togglePublish(proj)}>
                  {proj.published ? "Unpublish" : "Publish"}
                </Button>
                <ButtonLink href="/ziroworkspace" size="sm" variant="ghost">
                  Workspace
                </ButtonLink>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </Protected>
  );
}
