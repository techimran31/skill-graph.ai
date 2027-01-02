"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Protected } from "@/components/common/Protected";
import { Badge, Button, Card, ErrorNote, PageHeader, ProgressBar, Spinner } from "@/components/common";
import { Icon } from "@/components/navbar/icons";
import { useApi } from "@/hooks/useApi";
import { ecosystemService } from "@/services";
import { cn, formatDate } from "@/utils";
import { MentorAvatar, type AvatarExpression, type MentorGender, type MentorKey } from "./MentorAvatar";
import { MentorProgressDashboard, type SyllabusData } from "./MentorProgressDashboard";
import {
  TeachingWhiteboard,
  type TopicProgressState,
  type WhiteboardPayload,
} from "./TeachingWhiteboard";

interface PersonaOption {
  gender: MentorGender;
  personName: string;
  voiceIdentity: string;
  voicePitch: number;
  voiceRate: number;
}

interface MentorCardSpec {
  key: MentorKey;
  title: string;
  specialization: string;
  description: string;
  expertise: string[];
  personas: Record<MentorGender, PersonaOption>;
}

const MENTORS: MentorCardSpec[] = [
  {
    key: "technical-mentor",
    title: "Technical Mentor",
    specialization: "Roadmap-Linked Software, AI/ML & Full Stack",
    description:
      "Teaches your My Path career syllabus from absolute beginner to interview-ready using Concept, Syntax, Programs, Workflows & Interview Q&A.",
    expertise: ["Concept & Syntax", "Beginner–Adv Programs", "Code Practice", "Workflows", "Interview Q&A"],
    personas: {
      male: {
        gender: "male",
        personName: "Dr. Vikram Rao",
        voiceIdentity: "Natural Male Voice · Clear & Analytical",
        voicePitch: 0.88,
        voiceRate: 0.98,
      },
      female: {
        gender: "female",
        personName: "Dr. Kavya Nair",
        voiceIdentity: "Natural Female Voice · Warm & Structured",
        voicePitch: 1.1,
        voiceRate: 0.98,
      },
    },
  },
  {
    key: "aptitude-mentor",
    title: "Aptitude Mentor",
    specialization: "Quantitative, Logical, Verbal & Placement DI",
    description:
      "Builds placement speed and accuracy across Quant, Logical, Verbal, DI & Analytical Reasoning with Formulas, Easy Tricks & L1–L5 timed problems.",
    expertise: ["Quant & DI", "Logical & Verbal", "Formulas", "Easy Tricks", "Timed L1–L5 Drills"],
    personas: {
      male: {
        gender: "male",
        personName: "Rohan Deshmukh",
        voiceIdentity: "Natural Male Voice · Crisp & Energetic",
        voicePitch: 0.9,
        voiceRate: 1.0,
      },
      female: {
        gender: "female",
        personName: "Ananya Iyer",
        voiceIdentity: "Natural Female Voice · Encouraging & Precise",
        voicePitch: 1.12,
        voiceRate: 1.0,
      },
    },
  },
  {
    key: "softskills-mentor",
    title: "Soft Skills Mentor",
    specialization: "English Grammar, Communication & HR Interviews",
    description:
      "Develops English grammar, speaking fluency, GD/presentation skills & HR interview answers with live 8-dimension communication evaluation.",
    expertise: ["English Grammar", "Speaking Drills", "GD & Presentations", "HR & STAR", "8-Dim Evaluation"],
    personas: {
      male: {
        gender: "male",
        personName: "Arjun Malhotra",
        voiceIdentity: "Natural Male Voice · Executive & Expressive",
        voicePitch: 0.88,
        voiceRate: 0.96,
      },
      female: {
        gender: "female",
        personName: "Meera Kapoor",
        voiceIdentity: "Natural Female Voice · Articulate & Empathetic",
        voicePitch: 1.1,
        voiceRate: 0.97,
      },
    },
  },
];

const MALE_VOICE_HINTS = [
  "male", "man", "david", "mark", "daniel", "george", "rishi", "prabhat", "madhur",
  "mohit", "mohan", "valluvar", "gagan", "midhun", "aarav", "manohar", "bashkar",
  "james", "ryan", "guy", "alex", "tom", "oliver", "henri", "pablo", "diego", "jorge",
];

const FEMALE_VOICE_HINTS = [
  "female", "woman", "zira", "samantha", "victoria", "karen", "moira", "tessa",
  "veena", "heera", "swara", "neerja", "shruti", "pallavi", "sapna", "sohna",
  "tanishaa", "hazel", "susan", "libby", "sonia", "aria", "jenny", "helena",
  "sabina", "monica", "paulina", "hortense", "julie", "denise", "amelie",
];

function classifyVoiceGender(voice: SpeechSynthesisVoice): "male" | "female" | "unknown" {
  const n = voice.name.toLowerCase();
  if (MALE_VOICE_HINTS.some((h) => n.includes(h))) return "male";
  if (FEMALE_VOICE_HINTS.some((h) => n.includes(h))) return "female";
  return "unknown";
}

function selectGenderMatchedVoice(
  voices: SpeechSynthesisVoice[],
  bcp47Lang: string,
  gender: MentorGender,
): SpeechSynthesisVoice | undefined {
  if (!voices.length) return undefined;
  const langPrefix = bcp47Lang.split("-")[0].toLowerCase();
  const opposite: MentorGender = gender === "male" ? "female" : "male";

  const exactLang = voices.filter((v) => v.lang.toLowerCase() === bcp47Lang.toLowerCase());
  const prefixLang = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
  const candidates = exactLang.length ? exactLang : prefixLang;

  const genderExact = candidates.find((v) => classifyVoiceGender(v) === gender);
  if (genderExact) return genderExact;

  const neutralInLang = candidates.find((v) => classifyVoiceGender(v) !== opposite);
  if (neutralInLang) return neutralInLang;

  if (langPrefix === "en") {
    return voices.find((v) => v.lang.toLowerCase().startsWith("en") && classifyVoiceGender(v) === gender);
  }
  return undefined;
}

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
  { code: "Hindi", label: "à¤¹à¤¿à¤¨à¥à¤¦à¥€ (Hindi)", bcp47: "hi-IN" },
  { code: "Telugu", label: "à°¤à±†à°²à±à°—à± (Telugu)", bcp47: "te-IN" },
  { code: "Tamil", label: "à®¤à®®à®¿à®´à¯ (Tamil)", bcp47: "ta-IN" },
  { code: "Kannada", label: "à²•à²¨à³à²¨à²¡ (Kannada)", bcp47: "kn-IN" },
  { code: "Malayalam", label: "à´®à´²à´¯à´¾à´³à´‚ (Malayalam)", bcp47: "ml-IN" },
  { code: "Marathi", label: "à¤®à¤°à¤¾à¤ à¥€ (Marathi)", bcp47: "mr-IN" },
  { code: "Bengali", label: "à¦¬à¦¾à¦‚à¦²à¦¾ (Bengali)", bcp47: "bn-IN" },
  { code: "Spanish", label: "EspaÃ±ol (Spanish)", bcp47: "es-ES" },
  { code: "French", label: "FranÃ§ais (French)", bcp47: "fr-FR" },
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
  const techSyllabus = useApi(() => ecosystemService.mentorSyllabus("technical-mentor"), []);
  const aptSyllabus = useApi(() => ecosystemService.mentorSyllabus("aptitude-mentor"), []);
  const softSyllabus = useApi(() => ecosystemService.mentorSyllabus("softskills-mentor"), []);

  const syllabusMap: Record<MentorKey, SyllabusData | null> = {
    "technical-mentor": (techSyllabus.data as SyllabusData) ?? null,
    "aptitude-mentor": (aptSyllabus.data as SyllabusData) ?? null,
    "softskills-mentor": (softSyllabus.data as SyllabusData) ?? null,
  };

  const refetchAllSyllabi = useCallback(() => {
    techSyllabus.refetch();
    aptSyllabus.refetch();
    softSyllabus.refetch();
  }, [techSyllabus, aptSyllabus, softSyllabus]);

  const [dashboardMentorKey, setDashboardMentorKey] = useState<MentorKey>("technical-mentor");
  const [activeMentor, setActiveMentor] = useState<MentorCardSpec | null>(null);
  const [selectedGenders, setSelectedGenders] = useState<Record<MentorKey, MentorGender>>({
    "technical-mentor": "male",
    "aptitude-mentor": "female",
    "softskills-mentor": "female",
  });
  const [selectedLanguage, setSelectedLanguage] = useState<string>("English");

  // Load persisted mentor gender & language preferences
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const savedGenders = window.localStorage.getItem("skillgraph_mentor_genders");
      if (savedGenders) {
        const parsed = JSON.parse(savedGenders);
        setSelectedGenders((prev) => ({ ...prev, ...parsed }));
      }
      const savedLang = window.localStorage.getItem("skillgraph_mentor_language");
      if (savedLang) setSelectedLanguage(savedLang);
    } catch {
      // ignore storage errors
    }
  }, []);

  function updateMentorGender(mentorKey: MentorKey, gender: MentorGender) {
    setSelectedGenders((prev) => {
      const next = { ...prev, [mentorKey]: gender };
      try {
        window.localStorage.setItem("skillgraph_mentor_genders", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  function updateLanguage(lang: string) {
    setSelectedLanguage(lang);
    try {
      window.localStorage.setItem("skillgraph_mentor_language", lang);
    } catch {
      // ignore
    }
  }
  const [activeDayInfo, setActiveDayInfo] = useState<DayTopic | null>(null);
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);
  const [activeStage, setActiveStage] = useState<string>("concept");
  const [activeLesson, setActiveLesson] = useState<Record<string, any> | null>(null);
  const [whiteboard, setWhiteboard] = useState<WhiteboardPayload | null>(null);
  const [topicProgress, setTopicProgress] = useState<TopicProgressState>({
    teaching_completed: false,
    exercises_attempted: 0,
    exercises_completed: false,
    assessment_score: null,
    assessment_passed: false,
    completed: false,
    last_stage: "concept",
  });
  const [sessionContext, setSessionContext] = useState<{
    career_path: string;
    readiness: number;
    gaps: string[];
  } | null>(null);

  // Call state
  const [connecting, setConnecting] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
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
  const [subtitlesOn, setSubtitlesOn] = useState(true);
  const [voicesLoaded, setVoicesLoaded] = useState(0);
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
  const isPausedRef = useRef(false);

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
    isPausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    transcriptRef.current = transcript;
    scrollerRef.current?.scrollTo({ top: scrollerRef.current.scrollHeight, behavior: "smooth" });
  }, [transcript]);

  // Call duration timer (pauses when teaching is paused)
  useEffect(() => {
    if (!activeMentor || isPaused) return;
    const id = setInterval(() => setDurationSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [activeMentor, isPaused]);

  // Cleanup camera & speech on unmount + listen for browser TTS voiceschanged
  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const onVoices = () => setVoicesLoaded((n) => n + 1);
      window.speechSynthesis.addEventListener?.("voiceschanged", onVoices);
      return () => {
        window.speechSynthesis.removeEventListener?.("voiceschanged", onVoices);
        if (restartTimerRef.current) clearTimeout(restartTimerRef.current);
        window.speechSynthesis.cancel();
        streamRef.current?.getTracks().forEach((t) => t.stop());
        recognitionRef.current?.stop();
      };
    }
    return () => {
      if (restartTimerRef.current) clearTimeout(restartTimerRef.current);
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
    (text: string, mentor: MentorCardSpec, bcp47Lang = activeLangObj.bcp47, genderOverride?: MentorGender) => {
      setLiveCaption(text);
      if (typeof window === "undefined" || !("speechSynthesis" in window) || isPausedRef.current) return;
      window.speechSynthesis.cancel();
      const gender = genderOverride ?? selectedGenders[mentor.key] ?? "male";
      const persona = mentor.personas[gender];
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = bcp47Lang;
      utterance.pitch = persona.voicePitch;
      utterance.rate = persona.voiceRate;
      const voices = window.speechSynthesis.getVoices();
      const matchedVoice = selectGenderMatchedVoice(voices, bcp47Lang, gender);
      if (matchedVoice) {
        utterance.voice = matchedVoice;
        utterance.lang = matchedVoice.lang;
      }
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    },
    [activeLangObj.bcp47, selectedGenders, voicesLoaded],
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
      const currentDay = activeDayInfo?.day ?? 1;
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
        const gender = selectedGenders[mentor.key] ?? "male";
        const res = await ecosystemService.mentorTurn(
          mentor.key,
          text,
          nextHistory,
          currentDay,
          selectedLanguage,
          activeTopicId ?? undefined,
          activeStage,
          gender,
        );
        const mentorTurn: TranscriptTurn = {
          speaker: "mentor",
          text: res.reply,
          timestamp: new Date().toISOString(),
        };
        setTranscript((prev) => [...prev, mentorTurn]);
        setExpression((res.expression as AvatarExpression) || "explaining");
        if (res.whiteboard) {
          setWhiteboard(res.whiteboard as unknown as WhiteboardPayload);
        }
        if (res.stage) {
          setActiveStage(res.stage);
        }
        speakText(res.reply, mentor, activeLangObj.bcp47, gender);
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
      activeStage,
      activeTopicId,
      interruptMentorSpeech,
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
      micBlockedRef.current ||
      isPausedRef.current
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
        !micBlockedRef.current &&
        !isPausedRef.current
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

  useEffect(() => {
    if (activeMentor && !micMuted && !isSpeaking && !isThinking && !micBlocked && !isPaused) {
      const id = setTimeout(() => startListening(), 250);
      return () => clearTimeout(id);
    }
    stopListening();
  }, [activeMentor, micMuted, isSpeaking, isThinking, micBlocked, isPaused, startListening, stopListening]);

  async function startVideoCall(mentor: MentorCardSpec, topicId?: string, stage = "concept") {
    setConnecting(true);
    setCallError(null);
    setJustEndedSummary(null);
    setDurationSec(0);
    setTranscript([]);
    setMicBlocked(false);
    setIsPaused(false);
    setExpression("encouraging");

    try {
      const gender = selectedGenders[mentor.key] ?? "male";
      const started = await ecosystemService.startMentorSession(
        mentor.key,
        1,
        selectedLanguage,
        topicId,
        stage,
        gender,
      );
      setActiveMentor(mentor);
      setActiveDayInfo(started.day);
      setSessionContext({
        career_path: started.context.career_path,
        readiness: started.context.readiness,
        gaps: started.context.gaps,
      });

      const lessonData = (started.lesson ?? null) as Record<string, any> | null;
      const wbData = (started.whiteboard ?? null) as WhiteboardPayload | null;
      const resolvedTopicId = lessonData?.topic_id ?? topicId ?? null;
      setActiveLesson(lessonData);
      setWhiteboard(wbData);
      setActiveTopicId(resolvedTopicId);
      setActiveStage(wbData?.active_stage ?? stage);

      if (resolvedTopicId) {
        try {
          const topicDetail = await ecosystemService.mentorTopicLesson(mentor.key, resolvedTopicId, stage);
          setTopicProgress(topicDetail.progress);
        } catch {
          // fallback progress
        }
      }

      const firstTurn: TranscriptTurn = {
        speaker: "mentor",
        text: started.greeting,
        timestamp: new Date().toISOString(),
      };
      setTranscript([firstTurn]);
      speakText(started.greeting, mentor, activeLangObj.bcp47, gender);
    } catch (err) {
      setCallError(err instanceof Error ? err.message : "Could not start video session");
    } finally {
      setConnecting(false);
    }
  }

  function startTopicByKey(mentorKey: MentorKey, topicId: string, stage = "concept") {
    const spec = MENTORS.find((m) => m.key === mentorKey);
    if (spec) {
      startVideoCall(spec, topicId, stage);
    }
  }

  function togglePauseTeaching() {
    setIsPaused((prev) => {
      const next = !prev;
      if (next) {
        interruptMentorSpeech();
        stopListening();
      }
      return next;
    });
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
    const currentDay = activeDayInfo?.day ?? 1;
    const savedTopicId = activeTopicId ?? undefined;
    setActiveMentor(null);

    try {
      const gender = selectedGenders[mentor.key] ?? "male";
      const summary = await ecosystemService.endMentorSession({
        mentor_key: mentor.key,
        duration_seconds: savedDuration,
        transcript: savedTranscript,
        day: currentDay,
        language: selectedLanguage,
        topic_id: savedTopicId,
        gender,
      });
      setJustEndedSummary({
        mentor_name: summary.mentor_name,
        duration_seconds: summary.duration_seconds,
        summary: summary.summary,
        feedback: summary.feedback,
        next_steps: summary.next_steps,
      });
      await sessions.refetch();
      refetchAllSyllabi();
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

  // Active Video Class View (Video Avatar + Interactive Teaching Whiteboard + Transcript)
  if (activeMentor) {
    const activeGender = selectedGenders[activeMentor.key] ?? "male";
    const activePersona = activeMentor.personas[activeGender];
    return (
      <Protected>
        <div ref={callContainerRef} className="min-h-[calc(100vh-70px)] bg-slate-950 p-4 text-white sm:p-6">
          <div className="mx-auto flex max-w-7xl flex-col gap-4">
            {/* Call Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-900/90 px-5 py-3 ring-1 ring-white/10">
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "h-2.5 w-2.5 rounded-full",
                    isPaused ? "bg-amber-400" : "bg-emerald-400 animate-pulse",
                  )}
                />
                <div>
                  <p className="text-sm font-semibold">
                    {activeMentor.title} Â· {activePersona.personName} ({activeGender === "male" ? "Male Voice" : "Female Voice"})
                    {activeLesson?.topic_title ? ` Â· ${activeLesson.topic_title}` : ""}
                  </p>
                  <p className="text-xs text-slate-400">
                    Roadmap: {sessionContext?.career_path} Â· {activeLesson?.level_label ?? "Structured Class"} Â· Language: {selectedLanguage}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-1.5 text-xs text-slate-300">
                  <span>Language:</span>
                  <select
                    value={selectedLanguage}
                    onChange={(e) => updateLanguage(e.target.value)}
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
                  {formatDuration(durationSec)} {isPaused ? "(Paused)" : ""}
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

            {/* Main Classroom Grid: Left (Video + Transcript) | Right (Interactive Teaching Whiteboard) */}
            <div className="grid gap-4 lg:grid-cols-[0.95fr_1.35fr]">
              <div className="flex flex-col gap-4">
                <div className="relative flex h-[280px] flex-col overflow-hidden rounded-2xl bg-slate-900 ring-1 ring-white/10">
                  <MentorAvatar
                    mentorKey={activeMentor.key}
                    gender={activeGender}
                    speaking={isSpeaking && !isPaused}
                    listening={isListening && !isPaused}
                    expression={expression}
                  />

                  {camOn && (
                    <div className="absolute right-3 top-3 h-20 w-28 overflow-hidden rounded-xl border border-white/20 bg-black shadow-xl">
                      <video ref={videoRef} autoPlay muted playsInline className="h-full w-full object-cover" />
                    </div>
                  )}

                  <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-black/60 px-3 py-1 text-[11px] backdrop-blur">
                    {isPaused
                      ? "Class Paused"
                      : isSpeaking
                        ? "Teachingâ€¦"
                        : isListening
                          ? "Listeningâ€¦"
                          : isThinking
                            ? "Thinkingâ€¦"
                            : micMuted
                              ? "Mic Muted"
                              : "Ready"}
                  </div>

                  {subtitlesOn && (liveCaption || interimText) && (
                    <div className="absolute inset-x-3 bottom-3 rounded-xl bg-black/75 px-3 py-2 text-center text-xs leading-5 text-slate-100 backdrop-blur">
                      {interimText ? (
                        <span className="text-emerald-300">You: {interimText}</span>
                      ) : (
                        <span>{liveCaption}</span>
                      )}
                    </div>
                  )}
                </div>

                {/* Live Conversation Transcript */}
                <div className="flex h-[320px] flex-col rounded-2xl bg-slate-900 p-4 ring-1 ring-white/10">
                  <p className="text-xs font-bold uppercase tracking-wider text-violet-300">
                    Live Class Transcript &amp; Q&amp;A
                  </p>
                  <div ref={scrollerRef} className="mt-2.5 flex-1 space-y-2 overflow-y-auto pr-1">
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
                          {t.speaker === "student" ? "You" : activePersona.personName}
                        </p>
                        {t.text}
                      </div>
                    ))}
                    {isThinking && <p className="text-xs text-slate-400">Mentor is preparing responseâ€¦</p>}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!typedInput.trim()) return;
                      const msg = typedInput;
                      setTypedInput("");
                      handleStudentMessage(msg);
                    }}
                    className="mt-2.5 flex gap-2 border-t border-white/10 pt-2.5"
                  >
                    <input
                      value={typedInput}
                      onChange={(e) => setTypedInput(e.target.value)}
                      placeholder={`Ask a doubt or answer in ${selectedLanguage}â€¦`}
                      className="flex-1 rounded-xl border border-white/15 bg-slate-800 px-3 py-2 text-xs text-white placeholder:text-slate-400 focus:border-violet-400 focus:outline-none"
                    />
                    <Button type="submit" size="sm" variant="brand" disabled={isThinking || !typedInput.trim()}>
                      Send
                    </Button>
                  </form>
                </div>
              </div>

              {/* Right Column: Interactive Teaching Whiteboard */}
              <div className="h-[616px]">
                {whiteboard && activeLesson ? (
                  <TeachingWhiteboard
                    mentorKey={activeMentor.key}
                    whiteboard={whiteboard}
                    lesson={activeLesson}
                    progress={topicProgress}
                    onStageChange={(st) => setActiveStage(st)}
                    onProgressUpdated={(next) => {
                      setTopicProgress(next);
                      refetchAllSyllabi();
                    }}
                    onMentorSpeak={(txt) => speakText(txt, activeMentor, activeLangObj.bcp47)}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center rounded-2xl bg-slate-900 text-sm text-slate-400 ring-1 ring-white/10">
                    Loading interactive teaching boardâ€¦
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Call Control Bar */}
            <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-slate-900/90 px-5 py-3.5 ring-1 ring-white/10">
              <div className="flex items-center gap-2 rounded-full bg-white/5 px-4 py-2 text-xs text-slate-300 ring-1 ring-white/10">
                <Icon name="mic" className={cn("h-4 w-4", isListening ? "text-emerald-400 animate-pulse" : "text-slate-400")} />
                <span>{isPaused ? "Paused" : micMuted ? "Mic Muted" : isListening ? "Hands-Free Listening" : "Voice Ready"}</span>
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
                onClick={togglePauseTeaching}
                className={cn(
                  "rounded-full px-4 py-2.5 text-xs font-semibold transition",
                  isPaused ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40" : "bg-white/10 text-white hover:bg-white/20",
                )}
              >
                {isPaused ? "Resume Teaching" : "Pause Teaching"}
              </button>

              <button
                type="button"
                onClick={() => setSubtitlesOn((s) => !s)}
                className={cn(
                  "rounded-full px-4 py-2.5 text-xs font-semibold transition",
                  subtitlesOn
                    ? "bg-violet-500/25 text-violet-200 ring-1 ring-violet-400/50"
                    : "bg-white/10 text-slate-300 hover:bg-white/20",
                )}
              >
                {subtitlesOn ? "Subtitles: ON" : "Subtitles: OFF"}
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
                End Class &amp; Save Progress
              </button>
            </div>
          </div>
        </div>
      </Protected>
    );
  }

  const primaryTechSyllabus = syllabusMap["technical-mentor"];

  // Mentor Dashboard, Roadmap Syllabus & Session History View
  return (
    <Protected>
      <div className="container-page py-8">
        <PageHeader
          title="AI Video Mentors Â· Personalized Teaching Institute"
          description="Three specialized AI teachers synced directly to your My Path career roadmap with interactive whiteboard lessons, practice, and assessments."
        >
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm">
              <span>Language:</span>
              <select
                value={selectedLanguage}
                onChange={(e) => updateLanguage(e.target.value)}
                className="bg-transparent font-semibold text-violet-700 focus:outline-none"
              >
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </label>
            <Badge tone="success">Roadmap-Synced</Badge>
          </div>
        </PageHeader>

        {/* Active Career Path Sync Banner */}
        {primaryTechSyllabus && (
          <Card className="mb-6 border-violet-200 bg-gradient-to-r from-violet-50 via-white to-sky-50">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-violet-700">
                  My Path Career Roadmap Integration
                </p>
                <h2 className="mt-0.5 text-base font-semibold text-slate-900">
                  Active Career Path: {primaryTechSyllabus.career_path}
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Current Level: <strong>{primaryTechSyllabus.current_level}</strong> Â·{" "}
                  {primaryTechSyllabus.completed_topics}/{primaryTechSyllabus.total_topics} technical topics completed
                </p>
              </div>
              <Link
                href="/my-path"
                className="rounded-xl border border-violet-200 bg-white px-3.5 py-2 text-xs font-semibold text-violet-700 shadow-sm hover:bg-violet-50"
              >
                {primaryTechSyllabus.has_selected_path ? "Change Career Path â†’" : "Select Primary Path â†’"}
              </Link>
            </div>
          </Card>
        )}

        {callError && <div className="mb-4"><ErrorNote message={callError} /></div>}

        {justEndedSummary && (
          <Card className="mb-6 border-emerald-200 bg-emerald-50/60">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                Class Saved Â· {justEndedSummary.mentor_name} ({formatDuration(justEndedSummary.duration_seconds)})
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
                  {step.label} â†’
                </Link>
              ))}
            </div>
          </Card>
        )}

        {/* Three Mentor Cards */}
        <div className="grid gap-5 lg:grid-cols-3">
          {MENTORS.map((m) => {
            const syl = syllabusMap[m.key];
            const nextTopic = syl?.current_topic;
            const chosenGender = selectedGenders[m.key] ?? "male";
            const persona = m.personas[chosenGender];
            return (
              <Card key={m.key} className="flex flex-col">
                <div className="flex items-start gap-3.5">
                  <MentorAvatar mentorKey={m.key} gender={chosenGender} size="sm" expression="encouraging" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-lg font-semibold text-slate-900">{m.title}</h2>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Online
                      </span>
                    </div>
                    <p className="text-xs font-medium text-violet-700">{persona.personName}</p>
                    <p className="text-[11px] font-medium text-slate-500">{persona.voiceIdentity}</p>
                    <p className="text-xs text-slate-500">{m.specialization}</p>
                  </div>
                </div>

                {/* Male / Female Mentor & Voice Selector */}
                <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1.5">
                  {(["male", "female"] as const).map((g) => {
                    const p = m.personas[g];
                    const active = chosenGender === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => updateMentorGender(m.key, g)}
                        className={cn(
                          "rounded-lg px-2.5 py-1.5 text-left transition",
                          active
                            ? "bg-violet-600 text-white shadow-sm"
                            : "bg-white text-slate-700 hover:bg-slate-100",
                        )}
                      >
                        <p className="text-[11px] font-bold">
                          {g === "male" ? "Male Mentor" : "Female Mentor"}
                        </p>
                        <p className={cn("truncate text-[10px]", active ? "text-violet-100" : "text-slate-500")}>
                          {p.personName}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <p className="mt-3 text-sm leading-6 text-slate-600">{m.description}</p>

                {/* Roadmap Progress Snapshot */}
                {syl && (
                  <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold uppercase tracking-wider text-violet-700">
                        {syl.completed_topics}/{syl.total_topics} Topics Â· {syl.completion_pct}%
                      </span>
                      <span className="text-slate-500">{syl.completed_modules}/{syl.total_modules} Modules</span>
                    </div>
                    <div className="mt-1.5">
                      <ProgressBar value={syl.completion_pct} />
                    </div>
                    {nextTopic && (
                      <p className="mt-2 text-xs text-slate-700">
                        <strong>Next:</strong> {nextTopic.title}
                      </p>
                    )}
                  </div>
                )}

                <div className="mt-3 flex flex-1 flex-wrap content-start gap-1.5">
                  {m.expertise.map((tag) => (
                    <Badge key={tag} tone="neutral">{tag}</Badge>
                  ))}
                </div>

                {/* Per-Mentor Language Selection */}
                <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                    Teaching Language
                  </span>
                  <select
                    aria-label={`Select language for ${m.title}`}
                    value={selectedLanguage}
                    onChange={(e) => updateLanguage(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-violet-700 focus:border-violet-400 focus:outline-none"
                  >
                    {languages.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-3 flex flex-col gap-2">
                  <Button
                    variant="brand"
                    className="w-full"
                    disabled={connecting}
                    onClick={() =>
                      startVideoCall(m, nextTopic?.topic_id, nextTopic?.last_stage ?? "concept")
                    }
                  >
                    {connecting
                      ? "Connecting Videoâ€¦"
                      : nextTopic
                        ? `Start / Resume Video Class (${selectedLanguage})`
                        : `Start Video Class (${selectedLanguage})`}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full"
                    onClick={() => setDashboardMentorKey(m.key)}
                  >
                    {dashboardMentorKey === m.key ? "Viewing Syllabus Below â†“" : "View Full Syllabus & Progress"}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Dedicated Per-Mentor Progress Dashboard & Syllabus Explorer */}
        <section className="mt-10">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Learning Progress &amp; Syllabus Tracker
              </h2>
              <p className="text-xs text-slate-500">
                A topic is marked complete only after completing Teaching, Practice Exercises, and Topic Assessment.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {MENTORS.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setDashboardMentorKey(m.key)}
                  className={cn(
                    "rounded-xl px-3 py-1.5 text-xs font-semibold transition",
                    dashboardMentorKey === m.key
                      ? "bg-violet-600 text-white shadow-sm"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                  )}
                >
                  {m.title}
                </button>
              ))}
            </div>
          </div>

          {syllabusMap[dashboardMentorKey] ? (
            <MentorProgressDashboard
              syllabus={syllabusMap[dashboardMentorKey]!}
              mentorTitle={MENTORS.find((m) => m.key === dashboardMentorKey)?.title ?? "AI Mentor"}
              onStartTopic={startTopicByKey}
            />
          ) : (
            <Spinner label="Loading roadmap syllabusâ€¦" />
          )}
        </section>

        {/* Mentor Session History */}
        <section className="mt-10">
          <h2 className="text-lg font-semibold text-slate-900">Mentor Session History</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Revisit your previous video mentoring summaries, personalized feedback, and recommended next steps.
          </p>

          {sessions.loading && <Spinner label="Loading session historyâ€¦" />}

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
                          Topics: {s.topics.join(" Â· ")}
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
                              {step.label} â†’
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

