"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, Card, ErrorNote, PageHeader, Spinner } from "@/components/common";
import { Icon } from "@/components/navbar/icons";
import { useApi } from "@/hooks/useApi";
import { ecosystemService } from "@/services";
import { cn, formatDate } from "@/utils";
import { MentorAvatar, type AvatarExpression, type MentorKey } from "./MentorAvatar";

interface MentorCardSpec {
  key: MentorKey;
  title: string;
  personName: string;
  specialization: string;
  description: string;
  expertise: string[];
  voicePitch: number;
  voiceRate: number;
}

const MENTORS: MentorCardSpec[] = [
  {
    key: "technical-mentor",
    title: "Technical Mentor",
    personName: "Dr. Vikram Rao",
    specialization: "Software Engineering, AI/ML & Full Stack",
    description: "Learn technology through interactive explanations, line-by-line code walkthroughs, debugging, and technical interview prep.",
    expertise: ["Python & Java", "DSA", "SQL & Databases", "AI & ML", "GenAI & LLMs", "RAG & Agents", "Full Stack"],
    voicePitch: 0.95,
    voiceRate: 1.0,
  },
  {
    key: "aptitude-mentor",
    title: "Aptitude Mentor",
    personName: "Ananya Iyer",
    specialization: "Quantitative, Logical & Placement Aptitude",
    description: "Master problem-solving with guided practice, step-by-step shortcuts, timed drills, and company placement aptitude.",
    expertise: ["Quantitative Aptitude", "Logical Reasoning", "Verbal Ability", "Data Interpretation", "Analytical Thinking"],
    voicePitch: 1.08,
    voiceRate: 1.02,
  },
  {
    key: "softskills-mentor",
    title: "Soft Skills Mentor",
    personName: "Meera Kapoor",
    specialization: "Communication, Confidence & Workplace Skills",
    description: "Improve communication and professional confidence with live speaking drills, group discussion simulations, and HR interview practice.",
    expertise: ["English Communication", "Public Speaking", "Group Discussions", "HR Interviews", "Body Language", "Leadership"],
    voicePitch: 1.05,
    voiceRate: 0.98,
  },
];

type DayTopic = {
  day: number;
  title: string;
  topics: string[];
  objective: string;
};

type LanguageOption = {
  code: string;
  label: string;
  bcp47: string;
};

const DEFAULT_LANGUAGES: LanguageOption[] = [
  { code: "English", label: "English", bcp47: "en-IN" },
  { code: "Hindi", label: "हिन्दी (Hindi)", bcp47: "hi-IN" },
  { code: "Telugu", label: "తెలుగు (Telugu)", bcp47: "te-IN" },
  { code: "Tamil", label: "தமிழ் (Tamil)", bcp47: "ta-IN" },
  { code: "Kannada", label: "ಕನ್ನಡ (Kannada)", bcp47: "kn-IN" },
  { code: "Malayalam", label: "മലയാളം (Malayalam)", bcp47: "ml-IN" },
  { code: "Marathi", label: "मराठी (Marathi)", bcp47: "mr-IN" },
  { code: "Bengali", label: "বাংলা (Bengali)", bcp47: "bn-IN" },
  { code: "Spanish", label: "Español (Spanish)", bcp47: "es-ES" },
  { code: "French", label: "Français (French)", bcp47: "fr-FR" },
];

type TranscriptTurn = {
  speaker: "mentor" | "student";
  text: string;
  timestamp: string;
};

type BrowserSpeechRecognition = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

function formatDuration(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function AIMentorsPage() {
  const sessions = useApi(ecosystemService.mentorSessions, []);
  const curriculum = useApi(ecosystemService.mentorCurriculum, []);
  const [activeMentor, setActiveMentor] = useState<MentorCardSpec | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<string>("English");
  const [selectedDays, setSelectedDays] = useState<Record<MentorKey, number>>({
    "technical-mentor": 1,
    "aptitude-mentor": 1,
    "softskills-mentor": 1,
  });
  const [activeDayInfo, setActiveDayInfo] = useState<DayTopic | null>(null);
  const [sessionContext, setSessionContext] = useState<{
    career_path: string;
    readiness: number;
    gaps: string[];
  } | null>(null);

  // Call state
  const [connecting, setConnecting] = useState(false);
  const [durationSec, setDurationSec] = useState(0);
  const [transcript, setTranscript] = useState<TranscriptTurn[]>([]);
  const [liveCaption, setLiveCaption] = useState("");
  const [interimText, setInterimText] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [expression, setExpression] = useState<AvatarExpression>("explaining");
  const [micMuted, setMicMuted] = useState(false);
  const [micBlocked, setMicBlocked] = useState(false);
  const [camOn, setCamOn] = useState(false);
  const [typedInput, setTypedInput] = useState("");
  const [callError, setCallError] = useState<string | null>(null);
  const [expandedSessionId, setExpandedSessionId] = useState<number | null>(null);
  const [justEndedSummary, setJustEndedSummary] = useState<{
    mentor_name: string;
    duration_seconds: number;
    summary: string;
    feedback: string;
    next_steps: { label: string; href: string }[];
  } | null>(null);

  const callContainerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const restartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transcriptRef = useRef<TranscriptTurn[]>([]);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const activeMentorRef = useRef<MentorCardSpec | null>(null);
  const micMutedRef = useRef(false);
  const isSpeakingRef = useRef(false);
  const isThinkingRef = useRef(false);
  const micBlockedRef = useRef(false);

  const languages = curriculum.data?.languages ?? DEFAULT_LANGUAGES;
  const activeLangObj = languages.find((l) => l.code === selectedLanguage) ?? DEFAULT_LANGUAGES[0];

  useEffect(() => {
    activeMentorRef.current = activeMentor;
  }, [activeMentor]);

  useEffect(() => {
    micMutedRef.current = micMuted;
  }, [micMuted]);

  useEffect(() => {
    isSpeakingRef.current = isSpeaking;
  }, [isSpeaking]);

  useEffect(() => {
    isThinkingRef.current = isThinking;
  }, [isThinking]);

  useEffect(() => {
    micBlockedRef.current = micBlocked;
  }, [micBlocked]);

  useEffect(() => {
    transcriptRef.current = transcript;
    scrollerRef.current?.scrollTo({ top: scrollerRef.current.scrollHeight, behavior: "smooth" });
  }, [transcript]);

  // Call duration timer
  useEffect(() => {
    if (!activeMentor) return;
    const id = setInterval(() => setDurationSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [activeMentor]);

  // Cleanup camera & speech on unmount
  useEffect(() => {
    return () => {
      if (restartTimerRef.current) clearTimeout(restartTimerRef.current);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
      recognitionRef.current?.stop();
    };
  }, []);

  const stopListening = useCallback(() => {
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore if already stopped
    }
    recognitionRef.current = null;
    setIsListening(false);
    setInterimText("");
  }, []);

  const speakText = useCallback(
    (text: string, mentor: MentorCardSpec, bcp47Lang = activeLangObj.bcp47) => {
      setLiveCaption(text);
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = bcp47Lang;
      utterance.pitch = mentor.voicePitch;
      utterance.rate = mentor.voiceRate;
      const voices = window.speechSynthesis.getVoices();
      const langPrefix = bcp47Lang.split("-")[0].toLowerCase();
      const preferred =
        voices.find((v) => v.lang.toLowerCase() === bcp47Lang.toLowerCase()) ??
        voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix)) ??
        voices.find((v) => v.lang.startsWith("en-IN")) ??
        voices.find((v) => v.lang.startsWith("en"));
      if (preferred) utterance.voice = preferred;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    },
    [activeLangObj.bcp47],
  );

  const interruptMentorSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const handleStudentMessage = useCallback(
    async (rawText: string, mentorOverride?: MentorCardSpec) => {
      const mentor = mentorOverride ?? activeMentor;
      const text = rawText.trim();
      if (!mentor || !text) return;

      interruptMentorSpeech();
      stopListening();
      const currentDay = activeDayInfo?.day ?? selectedDays[mentor.key] ?? 1;
      const studentTurn: TranscriptTurn = {
        speaker: "student",
        text,
        timestamp: new Date().toISOString(),
      };
      const nextHistory = [...transcriptRef.current, studentTurn];
      setTranscript(nextHistory);
      setIsThinking(true);
      setCallError(null);

      try {
        const res = await ecosystemService.mentorTurn(
          mentor.key,
          text,
          nextHistory,
          currentDay,
          selectedLanguage,
        );
        const mentorTurn: TranscriptTurn = {
          speaker: "mentor",
          text: res.reply,
          timestamp: new Date().toISOString(),
        };
        setTranscript((prev) => [...prev, mentorTurn]);
        setExpression((res.expression as AvatarExpression) || "explaining");
        speakText(res.reply, mentor, activeLangObj.bcp47);
      } catch (err) {
        setCallError(err instanceof Error ? err.message : "Mentor connection interrupted");
      } finally {
        setIsThinking(false);
      }
    },
    [
      activeDayInfo?.day,
      activeLangObj.bcp47,
      activeMentor,
      interruptMentorSpeech,
      selectedDays,
      selectedLanguage,
      speakText,
      stopListening,
    ],
  );

  const startListening = useCallback(() => {
    if (
      typeof window === "undefined" ||
      !activeMentorRef.current ||
      micMutedRef.current ||
      isSpeakingRef.current ||
      isThinkingRef.current ||
      micBlockedRef.current
    ) {
      return;
    }
    if (recognitionRef.current) return;

    const SpeechRec =
      (window as unknown as {
        SpeechRecognition?: new () => BrowserSpeechRecognition;
        webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
      }).SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: new () => BrowserSpeechRecognition }).webkitSpeechRecognition;

    if (!SpeechRec) return;

    const recognition = new SpeechRec();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = activeLangObj.bcp47;
    setExpression("listening");

    recognition.onresult = (event) => {
      let finalChunk = "";
      let interimChunk = "";
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        const piece = result[0]?.transcript ?? "";
        if (result.isFinal) finalChunk += piece;
        else interimChunk += piece;
      }
      setInterimText(interimChunk);
      if (finalChunk.trim()) {
        setInterimText("");
        recognitionRef.current = null;
        setIsListening(false);
        handleStudentMessage(finalChunk);
      }
    };

    recognition.onerror = (event) => {
      recognitionRef.current = null;
      setIsListening(false);
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setMicBlocked(true);
        setCallError("Microphone permission denied. You can still type your response below.");
      } else if (event.error !== "no-speech" && event.error !== "aborted") {
        setCallError(`Microphone error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      recognitionRef.current = null;
      setIsListening(false);
      setInterimText("");
      if (
        activeMentorRef.current &&
        !micMutedRef.current &&
        !isSpeakingRef.current &&
        !isThinkingRef.current &&
        !micBlockedRef.current
      ) {
        restartTimerRef.current = setTimeout(() => {
          startListening();
        }, 350);
      }
    };

    try {
      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
    } catch {
      recognitionRef.current = null;
      setIsListening(false);
    }
  }, [activeLangObj.bcp47, handleStudentMessage]);

  // Automatically listen hands-free whenever mentor finishes speaking/thinking and mic is unmuted
  useEffect(() => {
    if (activeMentor && !micMuted && !isSpeaking && !isThinking && !micBlocked) {
      const id = setTimeout(() => startListening(), 250);
      return () => clearTimeout(id);
    }
    stopListening();
  }, [activeMentor, micMuted, isSpeaking, isThinking, micBlocked, startListening, stopListening]);

  async function startVideoCall(mentor: MentorCardSpec, dayOverride?: number) {
    setConnecting(true);
    setCallError(null);
    setJustEndedSummary(null);
    setDurationSec(0);
    setTranscript([]);
    setMicBlocked(false);
    setExpression("encouraging");
    const chosenDay = dayOverride ?? selectedDays[mentor.key] ?? 1;

    try {
      const started = await ecosystemService.startMentorSession(mentor.key, chosenDay, selectedLanguage);
      setActiveMentor(mentor);
      setActiveDayInfo(started.day);
      setSessionContext({
        career_path: started.context.career_path,
        readiness: started.context.readiness,
        gaps: started.context.gaps,
      });
      const firstTurn: TranscriptTurn = {
        speaker: "mentor",
        text: started.greeting,
        timestamp: new Date().toISOString(),
      };
      setTranscript([firstTurn]);
      speakText(started.greeting, mentor, activeLangObj.bcp47);
    } catch (err) {
      setCallError(err instanceof Error ? err.message : "Could not start video session");
    } finally {
      setConnecting(false);
    }
  }

  async function toggleCamera() {
    if (camOn) {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      setCamOn(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      setCamOn(true);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 50);
    } catch {
      setCallError("Camera permission denied or unavailable on this device.");
    }
  }

  async function endVideoCall() {
    if (!activeMentor) return;
    interruptMentorSpeech();
    stopListening();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCamOn(false);

    const mentor = activeMentor;
    const savedDuration = durationSec;
    const savedTranscript = transcriptRef.current;
    const currentDay = activeDayInfo?.day ?? selectedDays[mentor.key] ?? 1;
    setActiveMentor(null);

    try {
      const summary = await ecosystemService.endMentorSession({
        mentor_key: mentor.key,
        duration_seconds: savedDuration,
        transcript: savedTranscript,
        day: currentDay,
        language: selectedLanguage,
      });
      setJustEndedSummary({
        mentor_name: summary.mentor_name,
        duration_seconds: summary.duration_seconds,
        summary: summary.summary,
        feedback: summary.feedback,
        next_steps: summary.next_steps,
      });
      await sessions.refetch();
    } catch (err) {
      setCallError(err instanceof Error ? err.message : "Could not save session summary");
    }
  }

  function toggleFullscreen() {
    if (!callContainerRef.current) return;
    if (!document.fullscreenElement) {
      callContainerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  // Active Video Call View
  if (activeMentor) {
    return (
      <Protected>
        <div ref={callContainerRef} className="min-h-[calc(100vh-70px)] bg-slate-950 p-4 text-white sm:p-6">
          <div className="mx-auto flex max-w-6xl flex-col gap-4">
            {/* Call Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-900/90 px-5 py-3 ring-1 ring-white/10">
              <div className="flex items-center gap-3">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <div>
                  <p className="text-sm font-semibold">
                    {activeMentor.title} · {activeMentor.personName}
                    {activeDayInfo ? ` · Day ${activeDayInfo.day}: ${activeDayInfo.title}` : ""}
                  </p>
                  <p className="text-xs text-slate-400">
                    {sessionContext?.career_path} · Readiness {sessionContext?.readiness ?? 0}% · Language: {selectedLanguage}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-1.5 text-xs text-slate-300">
                  <span>Language:</span>
                  <select
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    className="rounded-lg border border-white/15 bg-slate-800 px-2.5 py-1 text-xs text-white focus:border-violet-400 focus:outline-none"
                  >
                    {languages.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.label}
                      </option>
                    ))}
                  </select>
                </label>
                <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-xs font-semibold">
                  {formatDuration(durationSec)}
                </span>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium hover:bg-white/20"
                >
                  Fullscreen
                </button>
              </div>
            </div>

            {callError && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-950/60 px-4 py-2.5 text-xs text-rose-200">
                {callError}
              </div>
            )}

            {/* Main Video Stage + Live Transcript */}
            <div className="grid gap-4 lg:grid-cols-[1.45fr_0.85fr]">
              <div className="relative flex h-[460px] flex-col overflow-hidden rounded-2xl bg-slate-900 ring-1 ring-white/10 sm:h-[520px]">
                <MentorAvatar
                  mentorKey={activeMentor.key}
                  speaking={isSpeaking}
                  listening={isListening}
                  expression={expression}
                />

                {/* Self Camera PiP */}
                {camOn && (
                  <div className="absolute right-4 top-4 h-28 w-40 overflow-hidden rounded-xl border border-white/20 bg-black shadow-xl">
                    <video ref={videoRef} autoPlay muted playsInline className="h-full w-full object-cover" />
                  </div>
                )}

                {/* Status Pill */}
                <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-black/50 px-3 py-1 text-xs backdrop-blur">
                  {isSpeaking
                    ? "Speaking…"
                    : isListening
                      ? "Hands-free Listening…"
                      : isThinking
                        ? "Thinking…"
                        : micMuted
                          ? "Mic Muted"
                          : "Ready"}
                </div>

                {/* Live Captions */}
                <div className="absolute inset-x-4 bottom-4 rounded-xl bg-black/70 px-4 py-2.5 text-center text-xs leading-5 text-slate-100 backdrop-blur">
                  {interimText ? (
                    <span className="text-emerald-300">You: {interimText}</span>
                  ) : (
                    <span>{liveCaption}</span>
                  )}
                </div>
              </div>

              {/* Transcript & Controls Panel */}
              <div className="flex h-[460px] flex-col rounded-2xl bg-slate-900 p-4 ring-1 ring-white/10 sm:h-[520px]">
                {activeDayInfo && (
                  <div className="mb-3 rounded-xl border border-violet-500/30 bg-violet-950/40 p-2.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-violet-300">
                      Day {activeDayInfo.day} Lesson · {activeDayInfo.title}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-300">
                      {activeDayInfo.topics.join(" · ")}
                    </p>
                  </div>
                )}
                <p className="text-xs font-bold uppercase tracking-wider text-violet-300">
                  Live Conversation Transcript
                </p>
                <div ref={scrollerRef} className="mt-3 flex-1 space-y-2.5 overflow-y-auto pr-1">
                  {transcript.map((t, idx) => (
                    <div
                      key={idx}
                      className={cn(
                        "rounded-xl px-3 py-2 text-xs leading-5",
                        t.speaker === "student"
                          ? "ml-6 bg-violet-600 text-white"
                          : "mr-4 bg-slate-800 text-slate-100",
                      )}
                    >
                      <p className="mb-0.5 text-[10px] font-bold uppercase opacity-70">
                        {t.speaker === "student" ? "You" : activeMentor.personName}
                      </p>
                      {t.text}
                    </div>
                  ))}
                  {isThinking && <p className="text-xs text-slate-400">Generating mentor response…</p>}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!typedInput.trim()) return;
                    const msg = typedInput;
                    setTypedInput("");
                    handleStudentMessage(msg);
                  }}
                  className="mt-3 flex gap-2 border-t border-white/10 pt-3"
                >
                  <input
                    value={typedInput}
                    onChange={(e) => setTypedInput(e.target.value)}
                    placeholder={`Speak anytime or type in ${selectedLanguage}…`}
                    className="flex-1 rounded-xl border border-white/15 bg-slate-800 px-3 py-2 text-xs text-white placeholder:text-slate-400 focus:border-violet-400 focus:outline-none"
                  />
                  <Button type="submit" size="sm" variant="brand" disabled={isThinking || !typedInput.trim()}>
                    Send
                  </Button>
                </form>
              </div>
            </div>

            {/* Bottom Call Control Bar */}
            <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-slate-900/90 px-5 py-3.5 ring-1 ring-white/10">
              <div className="flex items-center gap-2 rounded-full bg-white/5 px-4 py-2 text-xs text-slate-300 ring-1 ring-white/10">
                <Icon name="mic" className={cn("h-4 w-4", isListening ? "text-emerald-400 animate-pulse" : "text-slate-400")} />
                <span>{micMuted ? "Mic Muted" : isListening ? "Auto-Listening Active" : "Hands-Free Voice"}</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMicBlocked(false);
                  setMicMuted((m) => !m);
                }}
                className={cn(
                  "rounded-full px-4 py-2.5 text-xs font-semibold transition",
                  micMuted ? "bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/40" : "bg-white/10 text-white hover:bg-white/20",
                )}
              >
                {micMuted ? "Unmute Mic" : "Mute Mic"}
              </button>

              <button
                type="button"
                onClick={toggleCamera}
                className={cn(
                  "rounded-full px-4 py-2.5 text-xs font-semibold transition",
                  camOn ? "bg-sky-500/20 text-sky-300 ring-1 ring-sky-400/40" : "bg-white/10 text-white hover:bg-white/20",
                )}
              >
                {camOn ? "Camera On" : "Camera Off"}
              </button>

              {isSpeaking && (
                <button
                  type="button"
                  onClick={interruptMentorSpeech}
                  className="rounded-full bg-white/10 px-4 py-2.5 text-xs font-semibold text-amber-300 hover:bg-white/20"
                >
                  Interrupt Mentor
                </button>
              )}

              <button
                type="button"
                onClick={endVideoCall}
                className="rounded-full bg-rose-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-rose-700"
              >
                End Call &amp; Save Summary
              </button>
            </div>
          </div>
        </div>
      </Protected>
    );
  }

  // Mentor Dashboard & Session History View
  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="AI Video Mentors"
          description="Real-time, hands-free voice & video mentoring with day-wise lessons in your selected language."
        >
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm">
              <span>Select Language:</span>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="bg-transparent font-semibold text-violet-700 focus:outline-none"
              >
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </label>
            <Badge tone="success">Hands-Free Voice Active</Badge>
          </div>
        </PageHeader>

        {callError && <div className="mb-4"><ErrorNote message={callError} /></div>}

        {justEndedSummary && (
          <Card className="mb-6 border-emerald-200 bg-emerald-50/60">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                Session Saved · {justEndedSummary.mentor_name} ({formatDuration(justEndedSummary.duration_seconds)})
              </p>
              <button
                type="button"
                onClick={() => setJustEndedSummary(null)}
                className="text-xs text-slate-500 hover:text-slate-800"
              >
                Dismiss
              </button>
            </div>
            <p className="mt-2 text-sm font-medium text-slate-900">{justEndedSummary.summary}</p>
            <p className="mt-1 text-xs text-slate-700">{justEndedSummary.feedback}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {justEndedSummary.next_steps.map((step) => (
                <Link
                  key={step.href}
                  href={step.href}
                  className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-violet-700 ring-1 ring-violet-200 hover:bg-violet-50"
                >
                  {step.label} →
                </Link>
              ))}
            </div>
          </Card>
        )}

        {/* Three Mentor Cards */}
        <div className="grid gap-5 lg:grid-cols-3">
          {MENTORS.map((m) => {
            const dayPlan = curriculum.data?.mentors?.[m.key]?.day_plan ?? [];
            const chosenDay = selectedDays[m.key] ?? 1;
            const currentDayObj = dayPlan.find((d) => d.day === chosenDay) ?? dayPlan[0];
            return (
              <Card key={m.key} className="flex flex-col">
                <div className="flex items-start gap-3.5">
                  <MentorAvatar mentorKey={m.key} size="sm" expression="encouraging" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-lg font-semibold text-slate-900">{m.title}</h2>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Online
                      </span>
                    </div>
                    <p className="text-xs font-medium text-violet-700">{m.personName}</p>
                    <p className="text-xs text-slate-500">{m.specialization}</p>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-6 text-slate-600">{m.description}</p>

                {/* Day-Wise Topic Selector */}
                <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-violet-700">
                      Day-Wise Curriculum
                    </span>
                    <select
                      aria-label={`Select day for ${m.title}`}
                      value={chosenDay}
                      onChange={(e) =>
                        setSelectedDays((prev) => ({ ...prev, [m.key]: Number(e.target.value) }))
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-800 focus:border-violet-400 focus:outline-none"
                    >
                      {(dayPlan.length ? dayPlan : [{ day: 1, title: m.specialization }]).map((d) => (
                        <option key={d.day} value={d.day}>
                          Day {d.day}: {d.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  {currentDayObj && (
                    <div className="mt-2 space-y-1">
                      <p className="text-xs font-semibold text-slate-800">
                        Day {currentDayObj.day}: {currentDayObj.title}
                      </p>
                      <p className="text-[11px] text-slate-600">
                        {currentDayObj.topics.join(" · ")}
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-3 flex flex-1 flex-wrap content-start gap-1.5">
                  {m.expertise.map((tag) => (
                    <Badge key={tag} tone="neutral">{tag}</Badge>
                  ))}
                </div>

                <Button
                  variant="brand"
                  className="mt-5 w-full"
                  disabled={connecting}
                  onClick={() => startVideoCall(m, chosenDay)}
                >
                  {connecting
                    ? "Connecting Video…"
                    : `Start Day ${chosenDay} (${selectedLanguage})`}
                </Button>
              </Card>
            );
          })}
        </div>

        {/* Mentor Session History */}
        <section className="mt-10">
          <h2 className="text-lg font-semibold text-slate-900">Mentor Session History</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Revisit your previous video mentoring summaries, personalized feedback, and recommended next steps.
          </p>

          {sessions.loading && <Spinner label="Loading session history…" />}

          <div className="mt-4 space-y-3">
            {(sessions.data ?? []).length ? (
              sessions.data!.map((s) => {
                const expanded = expandedSessionId === s.id;
                return (
                  <Card key={s.id}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-slate-900">{s.mentor_name}</p>
                          <Badge tone="brand">{formatDuration(s.duration_seconds)}</Badge>
                          <span className="text-xs text-slate-500">{formatDate(s.created_at)}</span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">
                          Topics: {s.topics.join(" · ")}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setExpandedSessionId(expanded ? null : s.id)}
                      >
                        {expanded ? "Hide Summary" : "View Summary"}
                      </Button>
                    </div>

                    {expanded && (
                      <div className="mt-4 space-y-3 border-t border-slate-100 pt-3 text-sm">
                        <p className="text-slate-800">
                          <strong>Summary:</strong> {s.summary}
                        </p>
                        <p className="text-slate-700">
                          <strong>Personalized Feedback:</strong> {s.feedback}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {s.next_steps.map((step) => (
                            <Link
                              key={step.href}
                              href={step.href}
                              className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700 hover:bg-violet-100"
                            >
                              {step.label} →
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </Card>
                );
              })
            ) : (
              <Card className="bg-slate-50 text-sm text-slate-600">
                No mentor video sessions yet. Start a live session with any mentor above to generate your first summary!
              </Card>
            )}
          </div>
        </section>
      </div>
    </Protected>
  );
}
