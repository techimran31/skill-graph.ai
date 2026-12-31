"use client";

import { useEffect, useState } from "react";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, ButtonLink, Card, PageHeader, ProgressBar } from "@/components/common";
import { useApi } from "@/hooks/useApi";
import { assessmentService } from "@/services";
import { cn } from "@/utils";

type Topic = "Quantitative Aptitude" | "Logical Reasoning" | "Verbal Ability" | "Data Interpretation";
type Difficulty = "Beginner" | "Intermediate" | "Advanced";

interface PracticeQ {
  id: string;
  topic: Topic;
  difficulty: Difficulty;
  company: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

const QUESTIONS: PracticeQ[] = [
  {
    id: "q1",
    topic: "Quantitative Aptitude",
    difficulty: "Beginner",
    company: "TCS NQT",
    question: "If a dataset grows by 20% and then decreases by 20%, what is the net percentage change?",
    options: ["0%", "4% decrease", "4% increase", "2% decrease"],
    answerIndex: 1,
    explanation: "1.20 × 0.80 = 0.96, which is a net 4% decrease.",
  },
  {
    id: "q2",
    topic: "Quantitative Aptitude",
    difficulty: "Intermediate",
    company: "Infosys",
    question: "A train 150m long passes a pole in 15 seconds. What is its speed in km/hr?",
    options: ["32 km/hr", "36 km/hr", "40 km/hr", "45 km/hr"],
    answerIndex: 1,
    explanation: "Speed = 150/15 = 10 m/s = 10 × 18/5 = 36 km/hr.",
  },
  {
    id: "q3",
    topic: "Logical Reasoning",
    difficulty: "Beginner",
    company: "Wipro",
    question: "Complete the series: 2, 6, 12, 20, 30, ?",
    options: ["36", "40", "42", "44"],
    answerIndex: 2,
    explanation: "Differences increase by 2 each step: +4, +6, +8, +10, +12 → 30 + 12 = 42.",
  },
  {
    id: "q4",
    topic: "Logical Reasoning",
    difficulty: "Intermediate",
    company: "Accenture",
    question: "All analysts use SQL. Some SQL users use Power BI. Which conclusion definitely follows?",
    options: [
      "All analysts use Power BI",
      "Some analysts may use Power BI",
      "No analyst uses Power BI",
      "All Power BI users are analysts",
    ],
    answerIndex: 1,
    explanation: "From 'All A are B' and 'Some B are C', only a possibility ('may') between A and C follows.",
  },
  {
    id: "q5",
    topic: "Verbal Ability",
    difficulty: "Beginner",
    company: "Cognizant",
    question: "Choose the word closest in meaning to 'MITIGATE':",
    options: ["Aggravate", "Alleviate", "Ignore", "Multiply"],
    answerIndex: 1,
    explanation: "Mitigate means to make less severe or painful, synonymous with alleviate.",
  },
  {
    id: "q6",
    topic: "Data Interpretation",
    difficulty: "Advanced",
    company: "Capgemini",
    question: "A company's revenue rose from ₹40 Cr in Q1 to ₹52 Cr in Q2. What is the quarter-over-quarter growth rate?",
    options: ["24%", "28%", "30%", "32%"],
    answerIndex: 2,
    explanation: "Growth = (52 - 40) / 40 = 12 / 40 = 0.30 = 30%.",
  },
];

export default function AptitudePracticePage() {
  const assessments = useApi(assessmentService.list, []);
  const [topic, setTopic] = useState<string>("All");
  const [difficulty, setDifficulty] = useState<string>("All");
  const [timedMode, setTimedMode] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const filtered = QUESTIONS.filter(
    (q) => (topic === "All" || q.topic === topic) && (difficulty === "All" || q.difficulty === difficulty),
  );

  useEffect(() => {
    if (!timedMode || submitted) return;
    if (secondsLeft <= 0) {
      setSubmitted(true);
      return;
    }
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [timedMode, submitted, secondsLeft]);

  const correctCount = filtered.filter((q) => selected[q.id] === q.answerIndex).length;
  const accuracy = filtered.length ? Math.round((correctCount / filtered.length) * 100) : 0;

  const dbAptitude = (assessments.data ?? []).find((a) => a.type === "aptitude");

  function reset() {
    setSelected({});
    setSubmitted(false);
    setSecondsLeft(300);
  }

  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="Aptitude Practice"
          description="Quantitative aptitude, logical reasoning, verbal ability, data interpretation & company-level sets."
        >
          {dbAptitude && (
            <ButtonLink href={`/assessments/${dbAptitude.id}`} variant="brand">
              Take Official Timed Exam
            </ButtonLink>
          )}
        </PageHeader>

        {/* Controls */}
        <Card className="mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {["All", "Quantitative Aptitude", "Logical Reasoning", "Verbal Ability", "Data Interpretation"].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setTopic(t);
                    reset();
                  }}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-semibold transition",
                    topic === t ? "border-violet-600 bg-violet-600 text-white" : "border-slate-200 bg-white text-slate-600",
                  )}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {["All", "Beginner", "Intermediate", "Advanced"].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setDifficulty(d);
                    reset();
                  }}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 text-xs font-medium",
                    difficulty === d ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white text-slate-600",
                  )}
                >
                  {d}
                </button>
              ))}
              <Button
                size="sm"
                variant={timedMode ? "brand" : "ghost"}
                onClick={() => {
                  setTimedMode((v) => !v);
                  setSecondsLeft(300);
                }}
              >
                {timedMode ? `⏱ ${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}` : "Enable Timer"}
              </Button>
            </div>
          </div>
        </Card>

        {submitted && (
          <Card className="mb-6 border-violet-200 bg-violet-50/50">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-violet-700">Performance Analytics</p>
                <p className="mt-1 text-2xl font-semibold">
                  {correctCount} / {filtered.length} Correct ({accuracy}% Accuracy)
                </p>
              </div>
              <Button variant="brand" onClick={reset}>
                Practice Again
              </Button>
            </div>
            <ProgressBar value={accuracy} className="mt-3" />
          </Card>
        )}

        <div className="space-y-4">
          {filtered.map((q, idx) => (
            <Card key={q.id}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="brand">{q.topic}</Badge>
                  <Badge tone="neutral">{q.difficulty}</Badge>
                  <Badge tone="warn">{q.company}</Badge>
                </div>
                <span className="text-xs font-semibold text-slate-400">Question {idx + 1}</span>
              </div>
              <p className="mt-3 text-base font-medium text-slate-900">{q.question}</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const isChosen = selected[q.id] === optIdx;
                  const isCorrect = q.answerIndex === optIdx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={submitted}
                      onClick={() => setSelected((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={cn(
                        "rounded-xl border px-3.5 py-2.5 text-left text-sm transition",
                        !submitted && isChosen && "border-violet-500 bg-violet-50 font-medium text-violet-900",
                        !submitted && !isChosen && "border-slate-200 hover:border-slate-300",
                        submitted && isCorrect && "border-emerald-500 bg-emerald-50 font-semibold text-emerald-900",
                        submitted && isChosen && !isCorrect && "border-rose-400 bg-rose-50 text-rose-900",
                      )}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <div className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700">
                  <strong className="font-semibold text-slate-900">Solution:</strong> {q.explanation}
                </div>
              )}
            </Card>
          ))}
        </div>

        {!submitted && filtered.length > 0 && (
          <div className="mt-6 flex justify-end">
            <Button variant="brand" onClick={() => setSubmitted(true)}>
              Submit &amp; View Solutions
            </Button>
          </div>
        )}
      </div>
    </Protected>
  );
}
