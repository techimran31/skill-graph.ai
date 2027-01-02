"use client";

import { useEffect, useState } from "react";
import { cn } from "@/utils";

export type MentorKey = "technical-mentor" | "aptitude-mentor" | "softskills-mentor";
export type MentorGender = "male" | "female";
export type AvatarExpression = "explaining" | "encouraging" | "questioning" | "listening";

interface AvatarSpec {
  portraitSrc?: string;
  alt: string;
  bgFrom: string;
  bgTo: string;
  skin: string;
  hair: string;
  suit: string;
  shirt: string;
  accent: string;
  ringColor: string;
  glasses: boolean;
  female: boolean;
}

const AVATAR_SPECS: Record<MentorKey, Record<MentorGender, AvatarSpec>> = {
  "technical-mentor": {
    male: {
      portraitSrc: "/images/mentors/technical-mentor.jpg",
      alt: "Dr. Vikram Rao - Male Technical Mentor",
      bgFrom: "#1e1b4b",
      bgTo: "#4c1d95",
      skin: "#d89c78",
      hair: "#1e293b",
      suit: "#1e293b",
      shirt: "#e0e7ff",
      accent: "#8b5cf6",
      ringColor: "border-violet-400/60",
      glasses: true,
      female: false,
    },
    female: {
      alt: "Dr. Kavya Nair - Female Technical Mentor",
      bgFrom: "#1e1b4b",
      bgTo: "#5b21b6",
      skin: "#dfa584",
      hair: "#1f1612",
      suit: "#312e81",
      shirt: "#eef2ff",
      accent: "#a78bfa",
      ringColor: "border-violet-400/60",
      glasses: true,
      female: true,
    },
  },
  "aptitude-mentor": {
    male: {
      alt: "Rohan Deshmukh - Male Aptitude Mentor",
      bgFrom: "#172554",
      bgTo: "#1e40af",
      skin: "#d49874",
      hair: "#1c1917",
      suit: "#0f172a",
      shirt: "#e0f2fe",
      accent: "#38bdf8",
      ringColor: "border-sky-400/60",
      glasses: false,
      female: false,
    },
    female: {
      portraitSrc: "/images/mentors/aptitude-mentor.jpg",
      alt: "Ananya Iyer - Female Aptitude Mentor",
      bgFrom: "#172554",
      bgTo: "#3730a3",
      skin: "#e5b293",
      hair: "#271c19",
      suit: "#312e81",
      shirt: "#f5f3ff",
      accent: "#38bdf8",
      ringColor: "border-sky-400/60",
      glasses: false,
      female: true,
    },
  },
  "softskills-mentor": {
    male: {
      alt: "Arjun Malhotra - Male Soft Skills Mentor",
      bgFrom: "#3b0764",
      bgTo: "#6b21a8",
      skin: "#dfb091",
      hair: "#292524",
      suit: "#3b0764",
      shirt: "#fae8ff",
      accent: "#e879f9",
      ringColor: "border-fuchsia-400/60",
      glasses: false,
      female: false,
    },
    female: {
      portraitSrc: "/images/mentors/softskills-mentor.jpg",
      alt: "Meera Kapoor - Female Soft Skills Mentor",
      bgFrom: "#3b0764",
      bgTo: "#701a75",
      skin: "#f0c3a6",
      hair: "#3b2314",
      suit: "#581c87",
      shirt: "#fdf4ff",
      accent: "#e879f9",
      ringColor: "border-fuchsia-400/60",
      glasses: false,
      female: true,
    },
  },
};

export function MentorAvatar({
  mentorKey,
  gender = "male",
  speaking = false,
  listening = false,
  expression = "explaining",
  size = "lg",
}: {
  mentorKey: MentorKey;
  gender?: MentorGender;
  speaking?: boolean;
  listening?: boolean;
  expression?: AvatarExpression;
  size?: "sm" | "lg";
}) {
  const [mouthFrame, setMouthFrame] = useState(0);
  const [blink, setBlink] = useState(false);
  const [headTilt, setHeadTilt] = useState(0);
  const spec = AVATAR_SPECS[mentorKey][gender];

  // Lip-sync mouth & subtle head cadence while speaking
  useEffect(() => {
    if (!speaking) {
      setMouthFrame(0);
      setHeadTilt(listening ? -1.5 : 0);
      return;
    }
    const id = setInterval(() => {
      setMouthFrame((prev) => (prev + 1) % 4);
      setHeadTilt((prev) => (prev === 1.2 ? -1.2 : 1.2));
    }, 145);
    return () => clearInterval(id);
  }, [speaking, listening]);

  // Natural eye blinking
  useEffect(() => {
    const id = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 140);
    }, 3600);
    return () => clearInterval(id);
  }, []);

  if (size === "sm") {
    if (spec.portraitSrc) {
      return (
        <div
          className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl ring-2 ring-violet-200 shadow-sm select-none"
          style={{ background: `linear-gradient(135deg, ${spec.bgFrom}, ${spec.bgTo})` }}
        >
          <img src={spec.portraitSrc} alt={spec.alt} className="h-full w-full object-cover object-top" />
        </div>
      );
    }
  }

  // Portrait mode for lg when real portrait is available
  if (size === "lg" && spec.portraitSrc) {
    return (
      <div
        className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl select-none"
        style={{ background: `radial-gradient(circle at 50% 35%, ${spec.bgTo}, ${spec.bgFrom})` }}
      >
        {(speaking || listening) && (
          <span
            className={cn(
              "pointer-events-none absolute h-52 w-52 rounded-full border-2 animate-ping sm:h-60 sm:w-60",
              speaking ? spec.ringColor : "border-emerald-400/50",
            )}
          />
        )}

        <div
          className={cn(
            "relative h-[86%] aspect-square max-h-[245px] overflow-hidden rounded-full border-4 shadow-2xl transition-transform duration-300",
            speaking
              ? "border-violet-400 shadow-violet-500/30"
              : listening
                ? "border-emerald-400 shadow-emerald-500/20"
                : "border-white/25",
          )}
          style={{
            transform: `rotate(${headTilt}deg) scale(${speaking ? 1.03 : 1})`,
          }}
        >
          <img src={spec.portraitSrc} alt={spec.alt} className="h-full w-full object-cover object-top" />
        </div>

        {/* Synchronized Lip-Sync / Voice Cadence Indicator */}
        {speaking && (
          <div className="absolute bottom-14 right-4 flex items-end gap-1 rounded-full bg-black/60 px-2.5 py-1.5 backdrop-blur">
            {[10, 16, 12, 18].map((baseH, idx) => (
              <span
                key={idx}
                className="w-1 rounded-full bg-violet-400 transition-all duration-150"
                style={{ height: `${((mouthFrame + idx) % 4) * 3 + baseH * 0.4}px` }}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // Animated Human-Like SVG Avatar (used for both sm & lg when no photo is assigned for that gender)
  const mouthPath = speaking
    ? [
        "M88 124 Q100 130 112 124",
        "M87 123 Q100 136 113 123 Q100 120 87 123 Z",
        "M89 124 Q100 132 111 124 Q100 128 89 124 Z",
        "M86 123 Q100 138 114 123 Q100 121 86 123 Z",
      ][mouthFrame]
    : expression === "encouraging"
      ? "M86 123 Q100 134 114 123"
      : expression === "questioning"
        ? "M90 125 Q100 127 111 123"
        : "M88 124 Q100 130 112 124";

  const browOffset = expression === "questioning" ? -2.5 : expression === "encouraging" ? -1 : 0;

  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden select-none",
        size === "sm" ? "h-16 w-16 shrink-0 rounded-xl ring-2 ring-violet-200 shadow-sm" : "h-full w-full rounded-2xl",
      )}
      style={{ background: `radial-gradient(circle at 50% 30%, ${spec.bgTo}, ${spec.bgFrom})` }}
    >
      {(speaking || listening) && size === "lg" && (
        <span
          className={cn(
            "pointer-events-none absolute h-52 w-52 rounded-full border-2 animate-ping sm:h-60 sm:w-60",
            speaking ? spec.ringColor : "border-emerald-400/40",
          )}
        />
      )}

      <svg
        viewBox="0 0 200 210"
        className={cn(
          "transition-transform duration-300",
          size === "sm" ? "h-full w-full" : "h-[88%] max-h-[300px] w-auto",
        )}
        style={{
          transform: size === "lg" ? `rotate(${headTilt}deg) scale(${speaking ? 1.02 : 1})` : undefined,
        }}
        aria-label={spec.alt}
      >
        <circle cx="100" cy="95" r="78" fill={spec.accent} opacity="0.14" />

        {spec.female && (
          <path
            d="M48 92 C45 50 70 30 100 30 C130 30 155 50 152 92 L156 146 C140 154 60 154 44 146 Z"
            fill={spec.hair}
          />
        )}

        <path d="M28 210 C32 162 58 148 100 148 C142 148 168 162 172 210 Z" fill={spec.suit} />
        <path d="M82 148 L100 176 L118 148 Z" fill={spec.shirt} />
        <rect x="86" y="128" width="28" height="28" rx="10" fill={spec.skin} />
        <ellipse cx="100" cy="94" rx="39" ry="46" fill={spec.skin} />

        {/* Hair */}
        {spec.female ? (
          <path d="M58 84 C60 44 140 44 142 84 C132 62 68 62 58 84 Z" fill={spec.hair} />
        ) : (
          <path d="M60 80 C62 42 138 42 140 80 C132 56 68 56 60 80 Z" fill={spec.hair} />
        )}

        {/* Eyebrows */}
        <path
          d={`M74 ${78 + browOffset} Q82 ${74 + browOffset} 90 ${78 + browOffset}`}
          stroke={spec.hair}
          strokeWidth="2.8"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d={`M110 ${78 + browOffset} Q118 ${74 + browOffset} 126 ${78 + browOffset}`}
          stroke={spec.hair}
          strokeWidth="2.8"
          fill="none"
          strokeLinecap="round"
        />

        {/* Eyes with natural blink */}
        {blink ? (
          <>
            <line x1="76" y1="88" x2="88" y2="88" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="112" y1="88" x2="124" y2="88" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx="82" cy="88" rx="5.2" ry="4.5" fill="#ffffff" />
            <circle cx="82.5" cy="88" r="2.7" fill="#1e293b" />
            <ellipse cx="118" cy="88" rx="5.2" ry="4.5" fill="#ffffff" />
            <circle cx="118.5" cy="88" r="2.7" fill="#1e293b" />
          </>
        )}

        {/* Glasses */}
        {spec.glasses && (
          <g stroke="#cbd5e1" strokeWidth="1.8" fill="none">
            <rect x="71" y="81" width="22" height="14" rx="4" />
            <rect x="107" y="81" width="22" height="14" rx="4" />
            <line x1="93" y1="88" x2="107" y2="88" />
          </g>
        )}

        {/* Nose */}
        <path d="M100 88 L97 106 L103 108" stroke="#b07556" strokeWidth="2" fill="none" strokeLinecap="round" />

        {/* Lip-synced Mouth */}
        <path d={mouthPath} stroke="#7c2d12" strokeWidth="2.6" fill={speaking ? "#991b1b" : "none"} strokeLinecap="round" />
      </svg>
    </div>
  );
}
