"use client";

import { useEffect, useState } from "react";
import { cn } from "@/utils";

export type MentorKey = "technical-mentor" | "aptitude-mentor" | "softskills-mentor";
export type AvatarExpression = "explaining" | "encouraging" | "questioning" | "listening";

const MENTOR_PORTRAITS: Record<
  MentorKey,
  {
    src: string;
    alt: string;
    bgFrom: string;
    bgTo: string;
    ringColor: string;
  }
> = {
  "technical-mentor": {
    src: "/images/mentors/technical-mentor.jpg",
    alt: "Dr. Vikram Rao - Technical Mentor",
    bgFrom: "#1e1b4b",
    bgTo: "#4c1d95",
    ringColor: "border-violet-400/60",
  },
  "aptitude-mentor": {
    src: "/images/mentors/aptitude-mentor.jpg",
    alt: "Ananya Iyer - Aptitude Mentor",
    bgFrom: "#172554",
    bgTo: "#3730a3",
    ringColor: "border-sky-400/60",
  },
  "softskills-mentor": {
    src: "/images/mentors/softskills-mentor.jpg",
    alt: "Meera Kapoor - Soft Skills Mentor",
    bgFrom: "#3b0764",
    bgTo: "#701a75",
    ringColor: "border-fuchsia-400/60",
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
  const [pulseFrame, setPulseFrame] = useState(0);
  const p = MENTOR_PORTRAITS[mentorKey];

  useEffect(() => {
    if (!speaking) {
      setPulseFrame(0);
      return;
    }
    const id = setInterval(() => {
      setPulseFrame((prev) => (prev + 1) % 4);
    }, 150);
    return () => clearInterval(id);
  }, [speaking]);

  if (size === "sm") {
    return (
      <div
        className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl ring-2 ring-violet-200 shadow-sm select-none"
        style={{ background: `linear-gradient(135deg, ${p.bgFrom}, ${p.bgTo})` }}
      >
        <img
          src={p.src}
          alt={p.alt}
          className="h-full w-full object-cover object-top"
        />
      </div>
    );
  }

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl select-none"
      style={{ background: `radial-gradient(circle at 50% 35%, ${p.bgTo}, ${p.bgFrom})` }}
    >
      {/* Speaking / Listening Voice Rings */}
      {(speaking || listening) && (
        <span
          className={cn(
            "pointer-events-none absolute h-52 w-52 rounded-full border-2 animate-ping sm:h-60 sm:w-60",
            speaking ? p.ringColor : "border-emerald-400/50",
          )}
        />
      )}

      {/* Portrait Frame */}
      <div
        className={cn(
          "relative h-[86%] aspect-square max-h-[245px] overflow-hidden rounded-full border-4 shadow-2xl transition-transform duration-300",
          speaking
            ? "scale-[1.03] border-violet-400 shadow-violet-500/30"
            : listening
              ? "border-emerald-400 shadow-emerald-500/20"
              : expression === "encouraging"
                ? "border-white/30"
                : "border-white/20",
        )}
      >
        <img
          src={p.src}
          alt={p.alt}
          className="h-full w-full object-cover object-top"
        />
      </div>

      {/* Live Voice Waveform Indicator when Speaking */}
      {speaking && (
        <div className="absolute bottom-14 right-4 flex items-end gap-1 rounded-full bg-black/60 px-2.5 py-1.5 backdrop-blur">
          {[10, 16, 12, 18].map((baseH, idx) => (
            <span
              key={idx}
              className="w-1 rounded-full bg-violet-400 transition-all duration-150"
              style={{ height: `${((pulseFrame + idx) % 4) * 3 + baseH * 0.4}px` }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
