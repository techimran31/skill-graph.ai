"use client";

import { useEffect, useState } from "react";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, Card, ErrorNote, PageHeader, ProgressBar } from "@/components/common";
import { useApi } from "@/hooks/useApi";
import { ecosystemService } from "@/services";

export default function LinkedInAnalyzerAgentPage() {
  const latest = useApi(ecosystemService.latestLinkedin, []);
  const [headline, setHeadline] = useState("");
  const [about, setAbout] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [expYears, setExpYears] = useState(0);
  const [result, setResult] = useState<{
    score: number;
    feedback: {
      completeness: number;
      missing_keywords: string[];
      optimized_headlines: string[];
      improved_about: string;
      recommendations: string[];
    };
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (latest.data) {
      setHeadline(latest.data.headline);
      setAbout(latest.data.about);
      setSkillsText(latest.data.skills.join(", "));
      setExpYears(latest.data.experience_years);
      setResult({ score: latest.data.score, feedback: latest.data.feedback });
    }
  }, [latest.data]);

  async function analyze(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await ecosystemService.analyzeLinkedin({
        headline,
        about,
        skills: skillsText.split(",").map((s) => s.trim()).filter(Boolean),
        experience_years: Number(expYears) || 0,
      });
      setResult({ score: res.score, feedback: res.feedback });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="LinkedIn Analyzer Agent · CareerPilot AI"
          description="Evaluate your LinkedIn headline, About summary, skills, and completeness, and generate recruiter-ready optimizations."
        />

        {error && <div className="mb-4"><ErrorNote message={error} /></div>}

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Card>
            <h2 className="text-lg font-semibold">Profile Details</h2>
            <form onSubmit={analyze} className="mt-4 space-y-3">
              <div>
                <label className="label">LinkedIn Headline</label>
                <input
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g., Final Year CS Student | Python, SQL & ML Enthusiast"
                  className="input"
                />
              </div>
              <div>
                <label className="label">About / Summary Section</label>
                <textarea
                  value={about}
                  onChange={(e) => setAbout(e.target.value)}
                  placeholder="Paste your LinkedIn About section…"
                  className="input min-h-36"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label">Skills (comma-separated)</label>
                  <input
                    value={skillsText}
                    onChange={(e) => setSkillsText(e.target.value)}
                    placeholder="Python, SQL, React, FastAPI"
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Years of Experience</label>
                  <input
                    type="number"
                    min={0}
                    max={40}
                    value={expYears}
                    onChange={(e) => setExpYears(Number(e.target.value))}
                    className="input"
                  />
                </div>
              </div>
              <Button type="submit" variant="brand" disabled={busy}>
                {busy ? "Analyzing…" : "Analyze LinkedIn Profile"}
              </Button>
            </form>
          </Card>

          <div className="space-y-4">
            <Card>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                LinkedIn Profile Strength Score
              </p>
              <p className="mt-1 text-3xl font-semibold tabular-nums text-violet-700">
                {result ? `${result.score}/100` : "—"}
              </p>
              {result && <ProgressBar value={result.score} className="mt-3" />}
            </Card>

            {result && (
              <>
                <Card>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Optimized Headlines</p>
                  <ul className="mt-2 space-y-2 text-sm text-slate-800">
                    {result.feedback.optimized_headlines.map((h, i) => (
                      <li key={i} className="rounded-lg bg-violet-50/60 p-2.5 font-medium">{h}</li>
                    ))}
                  </ul>
                </Card>

                <Card>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Improved About Section</p>
                  <p className="mt-2 text-sm leading-6 text-slate-700">{result.feedback.improved_about}</p>
                </Card>

                <Card>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Missing Keywords</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {result.feedback.missing_keywords.length ? (
                      result.feedback.missing_keywords.map((kw) => <Badge key={kw} tone="warn">{kw}</Badge>)
                    ) : (
                      <Badge tone="success">All core keywords present</Badge>
                    )}
                  </div>
                </Card>
              </>
            )}
          </div>
        </div>
      </div>
    </Protected>
  );
}
