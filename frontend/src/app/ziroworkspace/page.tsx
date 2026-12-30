"use client";

import { useEffect, useState } from "react";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, Card, PageHeader, ProgressBar, SectionHeading } from "@/components/common";
import { useAuth } from "@/context/AuthContext";

type Task = { id: string; title: string; done: boolean };
type Project = { id: string; title: string; role: string; description: string; tasks: Task[] };

const STORAGE_KEY = "ziro.workspace.v1";

const starter: Project[] = [
  {
    id: "p1",
    title: "Retail analytics dashboard",
    role: "Data Analyst",
    description: "Build a weekly sales dashboard with cohort and category breakdowns.",
    tasks: [
      { id: "t1", title: "Model the star schema in SQL", done: false },
      { id: "t2", title: "Build 4 dashboard views", done: false },
      { id: "t3", title: "Write an insight summary with metrics", done: false },
    ],
  },
  {
    id: "p2",
    title: "Churn prediction service",
    role: "Data Scientist",
    description: "Train a churn model and expose it behind a FastAPI endpoint.",
    tasks: [
      { id: "t1", title: "EDA + feature shortlist", done: false },
      { id: "t2", title: "Train and validate baseline models", done: false },
      { id: "t3", title: "Serve predictions via API", done: false },
    ],
  },
];

export default function ZiroWorkspacePage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>(starter);
  const [loaded, setLoaded] = useState(false);
  const [newTask, setNewTask] = useState<Record<string, string>>({});

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        setProjects(JSON.parse(raw));
      } catch {
        /* ignore corrupt storage */
      }
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  }, [projects, loaded]);

  function toggle(projectId: string, taskId: string) {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? { ...p, tasks: p.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)) }
          : p,
      ),
    );
  }

  function addTask(projectId: string) {
    const title = (newTask[projectId] ?? "").trim();
    if (!title) return;
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? { ...p, tasks: [...p.tasks, { id: crypto.randomUUID(), title, done: false }] }
          : p,
      ),
    );
    setNewTask((prev) => ({ ...prev, [projectId]: "" }));
  }

  const allTasks = projects.flatMap((p) => p.tasks);
  const done = allTasks.filter((t) => t.done).length;
  const percent = allTasks.length ? Math.round((done / allTasks.length) * 100) : 0;

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="SkillGraph Workspace"
          description={`Portfolio projects for ${user?.full_name.split(" ")[0]} — the work you show recruiters lives here.`}
        >
          <Badge tone="brand">{done}/{allTasks.length} tasks done</Badge>
        </PageHeader>

        <Card className="mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">Portfolio progress</p>
              <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                Completing a project gives you concrete, quantified talking points for interviews.
              </p>
            </div>
            <span className="text-2xl font-semibold tabular-nums">{percent}%</span>
          </div>
          <ProgressBar value={percent} className="mt-3" />
        </Card>

        <SectionHeading eyebrow="Projects" title="Active work" />
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {projects.map((project) => {
            const projectDone = project.tasks.filter((t) => t.done).length;
            return (
              <Card key={project.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{project.title}</p>
                    <p className="mt-0.5 text-xs text-[var(--color-muted)]">{project.role}</p>
                  </div>
                  <Badge tone={projectDone === project.tasks.length ? "success" : "neutral"}>
                    {projectDone}/{project.tasks.length}
                  </Badge>
                </div>
                <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">{project.description}</p>
                <ul className="mt-3 space-y-1.5">
                  {project.tasks.map((task) => (
                    <li key={task.id}>
                      <label className="flex cursor-pointer items-start gap-2.5 rounded-lg px-1 py-1 text-sm hover:bg-slate-50">
                        <input
                          type="checkbox"
                          checked={task.done}
                          onChange={() => toggle(project.id, task.id)}
                          className="mt-0.5 accent-violet-600"
                        />
                        <span className={task.done ? "text-slate-400 line-through" : "text-slate-700"}>
                          {task.title}
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex gap-2">
                  <input
                    value={newTask[project.id] ?? ""}
                    onChange={(e) => setNewTask((prev) => ({ ...prev, [project.id]: e.target.value }))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") addTask(project.id);
                    }}
                    placeholder="Add a task…"
                    className="input py-1.5 text-sm"
                  />
                  <Button variant="ghost" size="sm" onClick={() => addTask(project.id)}>
                    Add
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>

        <Card className="mt-6 bg-[var(--color-ink)] text-white">
          <p className="font-semibold">Ship → document → share</p>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-300">
            Each finished project should end with a public write-up: the problem, your approach, the data, and the
            measurable outcome. Attach that link to your Skill Passport before applying.
          </p>
        </Card>
      </div>
    </Protected>
  );
}
