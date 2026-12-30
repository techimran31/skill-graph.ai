"use client";

import { useEffect, useState } from "react";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, Card, ErrorNote, PageHeader, ProgressBar } from "@/components/common";
import { useAuth } from "@/context/AuthContext";
import { authService } from "@/services";
import { titleCase } from "@/utils";

type Analysis = {
  skills: string[];
  resume_score: number;
  tips: string[];
  word_count: number;
};

function ResumeContent() {
  const { user, setUser } = useAuth();
  const [text, setText] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setText(user?.profile?.resume_text ?? "");
  }, [user?.profile?.resume_text]);

  async function analyse() {
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      const result = await authService.analyzeResume(text);
      setAnalysis(result);
      const refreshed = await authService.me();
      setUser(refreshed);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1000px] px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="Resume AI"
        description="Paste your resume for a role-aware review: extracted skills, an ATS-style score and line-level fixes."
      >
        <Badge tone="brand">10 ZP per review</Badge>
      </PageHeader>

      {error && <div className="mb-4"><ErrorNote message={error} /></div>}
      {saved && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Resume saved to your profile. Your extracted skills feed role fit on the next assessment.
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
        <Card>
          <label className="label" htmlFor="resume">
            Resume text
          </label>
          <textarea
            id="resume"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Paste the full text of your resume here (experience, projects, skills, education)…"
            className="input min-h-72 font-mono text-[12.5px] leading-6"
          />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Button variant="brand" onClick={analyse} disabled={busy || text.trim().length < 20}>
              {busy ? "Analysing…" : "Analyse resume"}
            </Button>
            <span className="text-xs text-slate-500">
              Nothing is sent to a third party — parsing runs on the SkillGraph.AI API.
            </span>
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Resume score</p>
            {analysis ? (
              <>
                <p className="mt-1.5 text-3xl font-semibold tabular-nums">{analysis.resume_score}/100</p>
                <ProgressBar value={analysis.resume_score} className="mt-3" />
                <p className="mt-2 text-xs text-slate-500">{analysis.word_count} words analysed</p>
              </>
            ) : (
              <p className="mt-2 text-sm text-slate-500">Run an analysis to see your score.</p>
            )}
          </Card>

          <Card>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Detected skills</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {analysis?.skills.length ? (
                analysis.skills.map((skill) => <Badge key={skill} tone="success">{titleCase(skill)}</Badge>)
              ) : (
                <p className="text-sm text-slate-500">No analysis yet.</p>
              )}
            </div>
          </Card>

          <Card>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Suggested fixes</p>
            <ul className="mt-2.5 space-y-2">
              {(analysis?.tips.length ? analysis.tips : ["Analyse your resume to get targeted fixes."]).map((tip) => (
                <li key={tip} className="flex gap-2 text-[13px] leading-6 text-slate-700">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500" />
                  {tip}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function ResumePage() {
  return (
    <Protected>
      <ResumeContent />
    </Protected>
  );
}
