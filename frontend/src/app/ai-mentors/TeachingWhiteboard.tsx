"use client";

import { useEffect, useState } from "react";
import { Badge, Button } from "@/components/common";
import { ecosystemService } from "@/services";
import { cn } from "@/utils";

type WhiteboardTab = { key: string; label: string };

export interface WhiteboardPayload {
  board_type: "technical" | "aptitude" | "softskills";
  topic_id: string;
  topic_title: string;
  level_label: string;
  active_stage: string;
  tabs: WhiteboardTab[];
  sections: Record<string, any>;
}

export interface TopicProgressState {
  teaching_completed: boolean;
  exercises_attempted: number;
  exercises_completed: boolean;
  assessment_score: number | null;
  assessment_passed: boolean;
  completed: boolean;
  last_stage: string;
}

export function TeachingWhiteboard({
  mentorKey,
  whiteboard,
  lesson,
  progress,
  onStageChange,
  onProgressUpdated,
  onMentorSpeak,
}: {
  mentorKey: string;
  whiteboard: WhiteboardPayload;
  lesson: Record<string, any>;
  progress: TopicProgressState;
  onStageChange: (stage: string) => void;
  onProgressUpdated: (next: TopicProgressState) => void;
  onMentorSpeak?: (text: string) => void;
}) {
  const [activeTab, setActiveTab] = useState<string>(whiteboard.active_stage || "concept");
  const [codeInput, setCodeInput] = useState<string>("");
  const [softInput, setSoftInput] = useState<string>("");
  const [exerciseResult, setExerciseResult] = useState<{
    passed: boolean;
    score: number;
    feedback: string;
    rubric?: { label: string; score: number }[];
  } | null>(null);
  const [submittingEx, setSubmittingEx] = useState(false);

  // Aptitude problem state
  const [problemIdx, setProblemIdx] = useState(0);
  const [problemOption, setProblemOption] = useState<number | null>(null);
  const [problemSeconds, setProblemSeconds] = useState(0);

  // Assessment state
  const assessmentQuestions: {
    id: string;
    question: string;
    options: string[];
    correct_index: number;
    explanation: string;
  }[] = lesson?.assessment ?? [];
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [assessResult, setAssessResult] = useState<{
    score: number;
    passed: boolean;
    summary: string;
    details: { is_correct: boolean; explanation: string }[];
  } | null>(null);
  const [submittingAssess, setSubmittingAssess] = useState(false);

  useEffect(() => {
    setActiveTab(whiteboard.active_stage || "concept");
  }, [whiteboard.active_stage, whiteboard.topic_id]);

  useEffect(() => {
    const starter = whiteboard.sections?.programs?.exercise?.starter_code;
    if (starter) setCodeInput(starter);
    setExerciseResult(null);
    setAssessResult(null);
    setAnswers({});
    setProblemIdx(0);
    setProblemOption(null);
    setProblemSeconds(0);
  }, [whiteboard.topic_id]);

  // Live timer for aptitude problems
  useEffect(() => {
    if (whiteboard.board_type !== "aptitude" || activeTab !== "problems") return;
    const id = setInterval(() => setProblemSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [whiteboard.board_type, activeTab, problemIdx]);

  async function selectTab(tabKey: string) {
    setActiveTab(tabKey);
    onStageChange(tabKey);
    if (tabKey !== "assessment") {
      try {
        const res = await ecosystemService.updateMentorTopicStage(mentorKey, whiteboard.topic_id, {
          stage: tabKey,
        });
        onProgressUpdated({ ...progress, ...res });
      } catch {
        // non-blocking
      }
    }
  }

  async function markTeachingDone() {
    try {
      const res = await ecosystemService.updateMentorTopicStage(mentorKey, whiteboard.topic_id, {
        stage: activeTab,
        teaching_completed: true,
      });
      onProgressUpdated({ ...progress, ...res });
      onMentorSpeak?.("Great! You've completed the teaching walkthrough. Now try the practice exercise and topic assessment.");
    } catch {
      // ignore
    }
  }

  async function runExercise(selectedOpt?: number) {
    setSubmittingEx(true);
    try {
      const res = await ecosystemService.submitMentorTopicExercise(mentorKey, whiteboard.topic_id, {
        submission: mentorKey === "technical-mentor" ? codeInput : softInput,
        selected_option: selectedOpt,
        problem_index: problemIdx,
        solve_seconds: problemSeconds,
      });
      setExerciseResult({
        passed: res.passed,
        score: res.score,
        feedback: res.feedback,
        rubric: res.rubric,
      });
      onProgressUpdated({
        ...progress,
        exercises_attempted: res.exercises_attempted,
        exercises_completed: res.exercises_completed,
        completed: res.topic_completed,
      });
      onMentorSpeak?.(res.feedback);
    } finally {
      setSubmittingEx(false);
    }
  }

  async function submitAssessment() {
    setSubmittingAssess(true);
    try {
      const arr = assessmentQuestions.map((_, i) => answers[i] ?? -1);
      const res = await ecosystemService.assessMentorTopic(mentorKey, whiteboard.topic_id, arr);
      setAssessResult(res);
      onProgressUpdated({
        ...progress,
        teaching_completed: res.teaching_completed,
        exercises_completed: res.exercises_completed,
        assessment_score: res.score,
        assessment_passed: res.assessment_passed,
        completed: res.topic_completed,
      });
      onMentorSpeak?.(res.summary);
    } finally {
      setSubmittingAssess(false);
    }
  }

  const s = whiteboard.sections || {};

  return (
    <div className="flex h-full flex-col rounded-2xl bg-slate-900/95 p-4 text-slate-100 ring-1 ring-white/10">
      {/* Whiteboard Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-violet-300">
            Interactive Teaching Board · {whiteboard.level_label}
          </p>
          <h3 className="text-sm font-semibold text-white">{whiteboard.topic_title}</h3>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <Badge tone={progress.teaching_completed ? "success" : "neutral"}>
            1. Teach {progress.teaching_completed ? "✓" : "○"}
          </Badge>
          <Badge tone={progress.exercises_completed ? "success" : "neutral"}>
            2. Practice {progress.exercises_completed ? "✓" : "○"}
          </Badge>
          <Badge tone={progress.assessment_passed ? "success" : "neutral"}>
            3. Assess {progress.assessment_passed ? "✓" : "○"}
          </Badge>
          {progress.completed && <Badge tone="brand">Topic Completed</Badge>}
        </div>
      </div>

      {/* Section Tabs */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {whiteboard.tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => selectTab(tab.key)}
            className={cn(
              "rounded-lg px-2.5 py-1.5 text-xs font-medium transition",
              activeTab === tab.key
                ? "bg-violet-600 text-white shadow"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700",
            )}
          >
            {tab.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => selectTab("assessment")}
          className={cn(
            "rounded-lg px-2.5 py-1.5 text-xs font-medium transition",
            activeTab === "assessment"
              ? "bg-emerald-600 text-white shadow"
              : "bg-emerald-950/60 text-emerald-300 ring-1 ring-emerald-500/30 hover:bg-emerald-900/60",
          )}
        >
          Topic Assessment ({assessmentQuestions.length})
        </button>
      </div>

      {/* Scrollable Whiteboard Body */}
      <div className="mt-3 flex-1 space-y-3 overflow-y-auto pr-1 text-xs leading-5">
        {/* 1. CONCEPT */}
        {activeTab === "concept" && s.concept && (
          <div className="space-y-3">
            <div className="rounded-xl bg-slate-800/80 p-3">
              <p className="font-semibold text-violet-300">{s.concept.title}</p>
              <p className="mt-1 text-slate-200">{s.concept.definition}</p>
              {s.concept.why_important && (
                <p className="mt-2 text-slate-300">
                  <strong className="text-white">Why it matters:</strong> {s.concept.why_important}
                </p>
              )}
              {s.concept.analogy && (
                <p className="mt-2 rounded-lg bg-violet-950/50 p-2 text-violet-200">
                  <strong>Analogy:</strong> {s.concept.analogy}
                </p>
              )}
            </div>
            {(s.concept.real_world_uses || s.concept.principles || s.concept.rules) && (
              <div className="rounded-xl bg-slate-800/60 p-3">
                <p className="font-semibold text-sky-300">Key Principles &amp; Real-World Applications</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-300">
                  {(s.concept.real_world_uses || s.concept.principles || s.concept.rules).map(
                    (item: string, i: number) => (
                      <li key={i}>{item}</li>
                    ),
                  )}
                </ul>
              </div>
            )}
            {!progress.teaching_completed && (
              <Button size="sm" variant="brand" onClick={markTeachingDone}>
                Mark Teaching Walkthrough Complete
              </Button>
            )}
          </div>
        )}

        {/* TECHNICAL: SYNTAX */}
        {activeTab === "syntax" && s.syntax && (
          <div className="space-y-3">
            <div className="rounded-xl bg-slate-800/80 p-3">
              <p className="font-semibold text-violet-300">Basic Syntax ({s.syntax.language})</p>
              <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] text-emerald-300">
                {s.syntax.basic_example}
              </pre>
            </div>
            <div className="rounded-xl bg-slate-800/80 p-3">
              <p className="font-semibold text-sky-300">Advanced Syntax</p>
              <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] text-sky-300">
                {s.syntax.advanced_example}
              </pre>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-800/60 p-3">
                <p className="font-semibold text-emerald-300">Keywords &amp; Components</p>
                <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-300">
                  {(s.syntax.keywords ?? []).map((k: string, i: number) => (
                    <li key={i}>{k}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-slate-800/60 p-3">
                <p className="font-semibold text-amber-300">Common Mistakes to Avoid</p>
                <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-300">
                  {(s.syntax.common_mistakes ?? []).map((m: string, i: number) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TECHNICAL: PROGRAMS + CODING PRACTICE */}
        {activeTab === "programs" && s.programs && (
          <div className="space-y-3">
            {(s.programs.levels ?? []).map((lvl: any, idx: number) => (
              <div key={idx} className="rounded-xl bg-slate-800/80 p-3">
                <p className="font-semibold text-violet-300">{lvl.tier}</p>
                <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-950 p-2.5 font-mono text-[11px] text-emerald-300">
                  {lvl.code}
                </pre>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  <strong className="text-slate-200">Expected Output:</strong>{" "}
                  <code className="text-amber-300">{lvl.expected_output}</code>
                </p>
                <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-[11px] text-slate-300">
                  {(lvl.line_by_line ?? []).map((ln: string, j: number) => (
                    <li key={j}>{ln}</li>
                  ))}
                </ul>
              </div>
            ))}

            {/* Coding Exercise */}
            {s.programs.exercise && (
              <div className="rounded-xl border border-violet-500/40 bg-violet-950/30 p-3">
                <p className="font-semibold text-violet-200">Hands-On Coding Exercise</p>
                <p className="mt-1 text-slate-300">{s.programs.exercise.prompt}</p>
                <textarea
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  rows={6}
                  className="mt-2 w-full rounded-lg border border-white/15 bg-slate-950 p-2.5 font-mono text-[11px] text-emerald-300 focus:border-violet-400 focus:outline-none"
                />
                <div className="mt-2 flex items-center gap-2">
                  <Button size="sm" variant="brand" disabled={submittingEx} onClick={() => runExercise()}>
                    {submittingEx ? "Evaluating…" : "Submit Code for Mentor Review"}
                  </Button>
                </div>
                {exerciseResult && (
                  <div
                    className={cn(
                      "mt-2 rounded-lg p-2.5",
                      exerciseResult.passed ? "bg-emerald-950/70 text-emerald-200" : "bg-amber-950/70 text-amber-200",
                    )}
                  >
                    {exerciseResult.feedback}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TECHNICAL: WORKFLOWS */}
        {activeTab === "workflows" && s.workflows && (
          <div className="space-y-3">
            <div className="rounded-xl bg-slate-800/80 p-3">
              <p className="font-semibold text-violet-300">{s.workflows.title}</p>
              <div className="mt-2 space-y-2">
                {(s.workflows.steps ?? []).map((st: string, i: number) => (
                  <div key={i} className="rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2 text-slate-200">
                    {st}
                  </div>
                ))}
              </div>
              <p className="mt-3 text-slate-300">
                <strong className="text-sky-300">Industry Project Connection:</strong>{" "}
                {s.workflows.project_connection}
              </p>
            </div>
            {!progress.teaching_completed && (
              <Button size="sm" variant="brand" onClick={markTeachingDone}>
                Complete Teaching &amp; Unlock Assessment
              </Button>
            )}
          </div>
        )}

        {/* TECHNICAL: INTERVIEW QUESTIONS */}
        {activeTab === "interview_questions" && s.interview_questions && (
          <div className="space-y-2.5">
            {(s.interview_questions.questions ?? []).map((q: any, i: number) => (
              <div key={i} className="rounded-xl bg-slate-800/80 p-3">
                <Badge tone="brand">{q.tier}</Badge>
                <p className="mt-1.5 font-semibold text-white">{q.question}</p>
                <p className="mt-1 text-slate-300">{q.answer}</p>
              </div>
            ))}
          </div>
        )}

        {/* APTITUDE: FORMULAS */}
        {activeTab === "formulas" && s.formulas && (
          <div className="space-y-2.5">
            {(s.formulas.items ?? []).map((f: any, i: number) => (
              <div key={i} className="rounded-xl bg-slate-800/80 p-3">
                <p className="font-semibold text-sky-300">{f.name}</p>
                <p className="mt-1 rounded-lg bg-slate-950 px-3 py-2 font-mono text-amber-300">{f.formula}</p>
                <p className="mt-1.5 text-slate-300">{f.usage}</p>
                <p className="mt-1 text-emerald-300">Solved Example: {f.solved_example}</p>
              </div>
            ))}
            <p className="rounded-xl bg-violet-950/50 p-3 text-violet-200">
              <strong>Revision Note:</strong> {s.formulas.revision_notes}
            </p>
          </div>
        )}

        {/* APTITUDE: TRICKS */}
        {activeTab === "tricks" && s.tricks && (
          <div className="space-y-3">
            <div className="rounded-xl bg-slate-800/80 p-3">
              <p className="font-semibold text-emerald-300">Time-Saving Shortcuts</p>
              <ul className="mt-1.5 list-disc space-y-1.5 pl-4 text-slate-200">
                {(s.tricks.shortcuts ?? []).map((tr: string, i: number) => (
                  <li key={i}>{tr}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-slate-800/60 p-3">
              <p className="font-semibold text-amber-300">Common Placement Traps</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-300">
                {(s.tricks.common_mistakes ?? []).map((m: string, i: number) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
            {!progress.teaching_completed && (
              <Button size="sm" variant="brand" onClick={markTeachingDone}>
                Mark Formulas &amp; Tricks Learned
              </Button>
            )}
          </div>
        )}

        {/* APTITUDE: TIMED PROBLEMS */}
        {activeTab === "problems" && s.problems && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex flex-wrap gap-1.5">
                {(s.problems.items ?? []).map((p: any, i: number) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setProblemIdx(i);
                      setProblemOption(null);
                      setProblemSeconds(0);
                      setExerciseResult(null);
                    }}
                    className={cn(
                      "rounded-md px-2 py-1 text-[11px] font-semibold",
                      problemIdx === i ? "bg-sky-600 text-white" : "bg-slate-800 text-slate-300",
                    )}
                  >
                    L{i + 1}
                  </button>
                ))}
              </div>
              <span className="rounded-full bg-amber-500/20 px-2.5 py-1 font-mono text-[11px] text-amber-300">
                Timer: {problemSeconds}s
              </span>
            </div>

            {s.problems.items?.[problemIdx] && (
              <div className="rounded-xl bg-slate-800/80 p-3">
                <Badge tone="brand">{s.problems.items[problemIdx].level}</Badge>
                <p className="mt-2 font-semibold text-white">{s.problems.items[problemIdx].question}</p>
                <div className="mt-2.5 space-y-1.5">
                  {s.problems.items[problemIdx].options.map((opt: string, oi: number) => (
                    <button
                      key={oi}
                      type="button"
                      onClick={() => setProblemOption(oi)}
                      className={cn(
                        "block w-full rounded-lg border px-3 py-2 text-left transition",
                        problemOption === oi
                          ? "border-violet-400 bg-violet-600/30 text-white"
                          : "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800",
                      )}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                <Button
                  size="sm"
                  variant="brand"
                  className="mt-3"
                  disabled={problemOption === null || submittingEx}
                  onClick={() => runExercise(problemOption ?? undefined)}
                >
                  {submittingEx ? "Checking…" : "Check Answer & Shortcut"}
                </Button>
                {exerciseResult && (
                  <div
                    className={cn(
                      "mt-2.5 rounded-lg p-2.5",
                      exerciseResult.passed ? "bg-emerald-950/70 text-emerald-200" : "bg-rose-950/70 text-rose-200",
                    )}
                  >
                    {exerciseResult.feedback}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* SOFT SKILLS: EXAMPLES */}
        {activeTab === "examples" && s.examples && (
          <div className="space-y-2.5">
            {(s.examples.comparisons ?? []).map((c: any, i: number) => (
              <div key={i} className="rounded-xl bg-slate-800/80 p-3 space-y-1.5">
                <p className="text-rose-300">
                  <strong>Incorrect:</strong> {c.incorrect}
                </p>
                <p className="text-emerald-300">
                  <strong>Correct:</strong> {c.correct}
                </p>
                <p className="text-slate-300">
                  <strong>Why:</strong> {c.why}
                </p>
              </div>
            ))}
            {!progress.teaching_completed && (
              <Button size="sm" variant="brand" onClick={markTeachingDone}>
                Mark Examples Reviewed
              </Button>
            )}
          </div>
        )}

        {/* SOFT SKILLS: ACTIVITY & 8-DIMENSION RUBRIC */}
        {activeTab === "activity" && s.activity && (
          <div className="space-y-3">
            <div className="rounded-xl bg-slate-800/80 p-3">
              <p className="font-semibold text-violet-300">{s.activity.title}</p>
              <p className="mt-1 text-slate-200">{s.activity.prompt}</p>
              <textarea
                value={softInput}
                onChange={(e) => setSoftInput(e.target.value)}
                rows={4}
                placeholder="Type or paste your spoken/written response here for 8-dimension evaluation…"
                className="mt-2 w-full rounded-lg border border-white/15 bg-slate-950 p-2.5 text-xs text-white focus:border-violet-400 focus:outline-none"
              />
              <Button
                size="sm"
                variant="brand"
                className="mt-2"
                disabled={submittingEx || !softInput.trim()}
                onClick={() => runExercise()}
              >
                {submittingEx ? "Evaluating…" : "Evaluate Communication"}
              </Button>
            </div>
            {exerciseResult && (
              <div className="rounded-xl bg-slate-800/80 p-3 space-y-2">
                <p className="font-semibold text-emerald-300">{exerciseResult.feedback}</p>
                {exerciseResult.rubric && (
                  <div className="grid grid-cols-2 gap-2">
                    {exerciseResult.rubric.map((r) => (
                      <div key={r.label} className="rounded-lg bg-slate-950/70 p-2">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-slate-300">{r.label}</span>
                          <span className="font-semibold text-violet-300">{r.score}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TOPIC-WISE ASSESSMENT */}
        {activeTab === "assessment" && (
          <div className="space-y-3">
            <p className="text-slate-300">
              Pass this short topic assessment (≥ 60%) after completing Teaching and Practice to mark{" "}
              <strong className="text-white">{whiteboard.topic_title}</strong> complete.
            </p>
            {assessmentQuestions.map((q, qi) => (
              <div key={q.id} className="rounded-xl bg-slate-800/80 p-3">
                <p className="font-semibold text-white">
                  Q{qi + 1}. {q.question}
                </p>
                <div className="mt-2 space-y-1">
                  {q.options.map((opt, oi) => (
                    <button
                      key={oi}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [qi]: oi }))}
                      className={cn(
                        "block w-full rounded-lg border px-3 py-1.5 text-left transition",
                        answers[qi] === oi
                          ? "border-emerald-400 bg-emerald-600/30 text-white"
                          : "border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800",
                      )}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {assessResult?.details?.[qi] && (
                  <p
                    className={cn(
                      "mt-2 text-[11px]",
                      assessResult.details[qi].is_correct ? "text-emerald-300" : "text-amber-300",
                    )}
                  >
                    {assessResult.details[qi].explanation}
                  </p>
                )}
              </div>
            ))}
            <Button
              size="sm"
              variant="brand"
              disabled={submittingAssess || Object.keys(answers).length < assessmentQuestions.length}
              onClick={submitAssessment}
            >
              {submittingAssess ? "Grading…" : "Submit Topic Assessment"}
            </Button>
            {assessResult && (
              <div
                className={cn(
                  "rounded-xl p-3 font-medium",
                  assessResult.passed ? "bg-emerald-950/70 text-emerald-200" : "bg-amber-950/70 text-amber-200",
                )}
              >
                {assessResult.summary}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
