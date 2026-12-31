"use client";

import { useEffect, useState } from "react";
import { cn } from "@/utils";

export type MentorKey = "technical-mentor" | "aptitude-mentor" | "softskills-mentor";
export type AvatarExpression = "explaining" | "encouraging" | "questioning" | "listening";

const PALETTES: Record<
  MentorKey,
  {
    bgFrom: string;
    bgTo: string;
    skin: string;
    hair: string;
    suit: string;
    shirt: string;
    accent: string;
    glasses: boolean;
    female: boolean;
  }
> = {
  "technical-mentor": {
    bgFrom: "#1e1b4b",
    bgTo: "#4c1d95",
    skin: "#d89c78",
    hair: "#1e293b",
    suit: "#1e293b",
    shirt: "#e0e7ff",
    accent: "#8b5cf6",
    glasses: true,
    female: false,
  },
  "aptitude-mentor": {
    bgFrom: "#172554",
    bgTo: "#3730a3",
    skin: "#e5b293",
    hair: "#271c19",
    suit: "#312e81",
    shirt: "#f5f3ff",
    accent: "#38bdf8",
    glasses: false,
    female: true,
  },
  "softskills-mentor": {
    bgFrom: "#3b0764",
    bgTo: "#701a75",
    skin: "#f0c3a6",
    hair: "#3b2314",
    suit: "#581c87",
    shirt: "#fdf4ff",
    accent: "#e879f9",
    glasses: false,
    female: true,
  },
};

export function MentorAvatar({
  mentorKey,
  speaking = false,
  listening = false,
  expression = "explaining",
  size = "lg",
}: {
  mentorKey: MentorKey;
  speaking?: boolean;
  listening?: boolean;
  expression?: AvatarExpression;
  size?: "sm" | "lg";
}) {
  const [mouthFrame, setMouthFrame] = useState(0);
  const [blink, setBlink] = useState(false);
  const p = PALETTES[mentorKey];

  // Lip-sync mouth cadence while TTS is speaking
  useEffect(() => {
    if (!speaking) {
      setMouthFrame(0);
      return;
    }
    const id = setInterval(() => {
      setMouthFrame((prev) => (prev + 1) % 4);
    }, 135);
    return () => clearInterval(id);
  }, [speaking]);

  // Natural eye blinking
  useEffect(() => {
    const id = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 140);
    }, 3800);
    return () => clearInterval(id);
  }, []);

  // Mouth path based on speaking frame or expression
  const mouthPath = speaking
    ? [
        "M88 124 Q100 130 112 124", // slight open
        "M87 123 Q100 136 113 123 Q100 120 87 123 Z", // open vowel
        "M89 124 Q100 132 111 124 Q100 128 89 124 Z", // mid
        "M86 123 Q100 138 114 123 Q100 121 86 123 Z", // wide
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
        "relative flex items-center justify-center overflow-hidden rounded-2xl select-none",
        size === "sm" ? "h-16 w-16 rounded-xl" : "h-full w-full",
      )}
      style={{ background: `radial-gradient(circle at 50% 30%, ${p.bgTo}, ${p.bgFrom})` }}
    >
      {/* Speaking / Listening Voice Rings */}
      {(speaking || listening) && (
        <span
          className={cn(
            "pointer-events-none absolute rounded-full border-2 animate-ping",
            size === "sm" ? "h-14 w-14" : "h-56 w-56 sm:h-64 sm:w-64",
            speaking ? "border-violet-400/50" : "border-emerald-400/40",
          )}
        />
      )}

      <svg
        viewBox="0 0 200 210"
        className={cn(
          "transition-transform duration-500",
          size === "sm" ? "h-full w-full" : "h-[88%] max-h-[340px] w-auto",
          speaking && "scale-[1.015]",
        )}
        aria-hidden="true"
      >
        {/* Subtle studio glow */}
        <circle cx="100" cy="95" r="78" fill={p.accent} opacity="0.12" />

        {/* Back hair for female mentors */}
        {p.female && (
          <path
            d="M48 92 C45 50 70 30 100 30 C130 30 155 50 152 92 L156 146 C140 154 60 154 44 146 Z"
            fill={p.hair}
          />
        )}

        {/* Shoulders / Suit */}
        <path
          d="M28 210 C32 162 58 148 100 148 C142 148 168 162 172 210 Z"
          fill={p.suit}
        />
        {/* Shirt collar */}
        <path d="M82 148 L100 176 L118 148 Z" fill={p.shirt} />
        {/* Neck */}
        <rect x="86" y="128" width="28" height="28" rx="10" fill={p.skin} />

        {/* Ears */}
        <circle cx="56" cy="98" r="8" fill={p.skin} />
        <circle cx="144" cy="98" r="8" fill={p.skin} />

        {/* Head */}
        <rect x="57" y="45" width="86" height="96" rx="42" fill={p.skin} />

        {/* Hairline / Top Hair */}
        {p.female ? (
          <path
            d="M55 86 C55 46 80 32 104 34 C132 36 146 56 145 86 C135 64 114 56 96 62 C78 66 64 74 55 86 Z"
            fill={p.hair}
          />
        ) : (
          <path
            d="M56 84 C55 46 76 32 100 32 C125 32 145 48 144 82 C136 62 120 55 100 55 C80 55 64 64 56 84 Z"
            fill={p.hair}
          />
        )}

        {/* Eyebrows */}
        <path
          d={`M72 ${81 + browOffset} Q81 ${77 + browOffset} 90 ${81 + browOffset}`}
          fill="none"
          stroke={p.hair}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d={`M110 ${81 + browOffset} Q119 ${77 + browOffset} 128 ${81 + browOffset}`}
          fill="none"
          stroke={p.hair}
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Eyes */}
        {blink ? (
          <>
            <path d="M74 93 Q81 96 88 93" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M112 93 Q119 96 126 93" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="81" cy="93" r="4.5" fill="#1e293b" />
            <circle cx="82.5" cy="91.5" r="1.4" fill="#ffffff" />
            <circle cx="119" cy="93" r="4.5" fill="#1e293b" />
            <circle cx="120.5" cy="91.5" r="1.4" fill="#ffffff" />
          </>
        )}

        {/* Glasses for Technical Mentor */}
        {p.glasses && (
          <g stroke="#e2e8f0" strokeWidth="2" fill="none">
            <rect x="69" y="84" width="24" height="17" rx="5" />
            <rect x="107" y="84" width="24" height="17" rx="5" />
            <line x1="93" y1="92" x2="107" y2="92" />
          </g>
        )}

        {/* Nose */}
        <path d="M100 96 L97 109 L103 110" fill="none" stroke="#b97a57" strokeWidth="2" strokeLinecap="round" />

        {/* Animated Lip-Sync Mouth */}
        <path
          d={mouthPath}
          fill={speaking && mouthFrame > 0 ? "#7f1d1d" : "none"}
          stroke="#7f1d1d"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
