"use client";

import { useEffect, useState } from "react";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, Card, ErrorNote, PageHeader, ProgressBar } from "@/components/common";
import { useAuth } from "@/context/AuthContext";
import { agentService, authService } from "@/services";
import { titleCase } from "@/utils";

export default function ResumeBuilderAgentPage() {
  const { user, setUser } = useAuth();
  const [resumeText, setResumeText] = useState("");
  const [targetJd, setTargetJd] = useState("");
  const [analysis, setAnalysis] = useState<{
    skills: string[];
    resume_score: number;
    tips: string[];
    word_count: number;
  } | null>(null);
  const [aiSuggestions, setAiSuggestions] = useState("");
  const [busy, setBusy] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setResumeText(user?.profile?.resume_text ?? "");
  }, [user?.profile?.resume_text]);

  async function analyze() {
    setBusy(true);
    setError(null);
    try {
      const res = await authService.analyzeResume(resumeText);
      setAnalysis(res);
      setUser(await authService.me());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setBusy(false);
    }
  }

  async function optimizeForJd() {
    setAiBusy(true);
    setError(null);
    try {
      const prompt = `Customize and improve my resume for this job description:\nJD: ${targetJd || "Target Career Role"}\n\nResume:\n${resumeText}`;
      const res = await agentService.chat("resume-builder", prompt);
      setAiSuggestions(res.reply);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Optimization failed");
    } finally {
      setAiBusy(false);
    }
  }

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="ResumeBuilder Agent · CareerPilot AI"
          description="Create ATS-friendly resumes, analyze compatibility scores, optimize keywords, and export to PDF."
        >
          <Button variant="ghost" onClick={() => window.print()}>
            Export PDF
          </Button>
        </PageHeader>

        {error && <div className="mb-4"><ErrorNote message={error} /></div>}

        <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="space-y-4">
            <Card>
              <label className="label">Resume Content</label>
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste or draft your resume (Summary, Skills, Projects, Experience, Education)…"
                className="input min-h-64 font-mono text-xs leading-6"
              />
              <label className="label mt-3">Target Job Description (optional for keyword customization)</label>
              <textarea
                value={targetJd}
                onChange={(e) => setTargetJd(e.target.value)}
                placeholder="Paste target JD to tailor keywords and bullet points…"
                className="input min-h-24 text-xs"
              />
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="brand" onClick={analyze} disabled={busy || resumeText.trim().length < 20}>
                  {busy ? "Scoring…" : "Analyze ATS Score"}
                </Button>
                <Button variant="ghost" onClick={optimizeForJd} disabled={aiBusy || resumeText.trim().length < 20}>
                  {aiBusy ? "Optimizing…" : "Rewrite Bullets & Summary"}
                </Button>
              </div>
            </Card>

            {aiSuggestions && (
              <Card className="bg-slate-50">
                <p className="text-xs font-bold uppercase tracking-wide text-violet-700">
                  ResumeBuilder Agent Improvements
                </p>
                <pre className="mt-2 whitespace-pre-wrap font-sans text-sm leading-6 text-slate-800">
                  {aiSuggestions}
                </pre>
              </Card>
            )}
          </div>

          <div className="space-y-4">
            <Card>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">ATS Compatibility Score</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums text-violet-700">
                {analysis ? `${analysis.resume_score}/100` : "—"}
              </p>
              {analysis && <ProgressBar value={analysis.resume_score} className="mt-3" />}
            </Card>

            <Card>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Detected Skills</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {analysis?.skills.length ? (
                  analysis.skills.map((s) => <Badge key={s} tone="success">{titleCase(s)}</Badge>)
                ) : (
                  <p className="text-xs text-slate-500">Run ATS analysis to extract skills.</p>
                )}
              </div>
            </Card>

            <Card>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Actionable Fixes</p>
              <ul className="mt-2.5 space-y-2 text-sm text-slate-700">
                {(analysis?.tips ?? ["Paste your resume and click Analyze ATS Score."]).map((tip, i) => (
                  <li key={i} className="rounded-lg bg-slate-50 p-2.5 text-xs">{tip}</li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </div>
    </Protected>
  );
}
