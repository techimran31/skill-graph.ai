import { titleCase } from "@/utils";

/** Lightweight SVG charts — no charting dependency required. */

export function ProgressRing({
  value,
  size = 132,
  stroke = 10,
  label,
  sublabel,
}: {
  value: number;
  size?: number;
  stroke?: number;
  label?: string;
  sublabel?: string;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(Math.max(value, 0), 100);
  const offset = circumference - (clamped / 100) * circumference;
  const color = clamped >= 75 ? "#059669" : clamped >= 50 ? "#7c3aed" : "#e11d48";

  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#f1edfb" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 600ms ease" }}
        />
      </svg>
      <div className="absolute text-center">
        <p className="text-2xl font-semibold tabular-nums">{label ?? `${Math.round(clamped)}%`}</p>
        {sublabel && <p className="text-[11px] text-[var(--color-muted)]">{sublabel}</p>}
      </div>
    </div>
  );
}

const SHORT_LABELS: Record<string, string> = {
  data_visualization: "Data Viz",
  machine_learning: "ML",
  deep_learning: "Deep Learning",
  problem_solving: "Problem Solving",
  nlp: "NLP",
  communication: "Communication",
};

function shortLabel(skill: string) {
  return SHORT_LABELS[skill] ?? titleCase(skill);
}

export function SkillRadar({
  data,
  size = 320,
}: {
  data: { label: string; value: number }[];
  size?: number;
}) {
  if (data.length < 3) {
    return <p className="py-6 text-sm text-[var(--color-muted)]">Complete more assessments to build your radar.</p>;
  }
  const center = size / 2;
  const radius = center - 46;
  const step = (Math.PI * 2) / data.length;

  const point = (index: number, ratio: number) => {
    const angle = index * step - Math.PI / 2;
    return [center + Math.cos(angle) * radius * ratio, center + Math.sin(angle) * radius * ratio];
  };

  const polygon = data.map((d, i) => point(i, Math.max(d.value, 4) / 100).join(",")).join(" ");

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-sm">
      {[0.25, 0.5, 0.75, 1].map((ratio) => (
        <polygon
          key={ratio}
          points={data.map((_, i) => point(i, ratio).join(",")).join(" ")}
          fill="none"
          stroke="#e6e9f2"
          strokeWidth={1}
        />
      ))}
      {data.map((_, i) => {
        const [x, y] = point(i, 1);
        return <line key={i} x1={center} y1={center} x2={x} y2={y} stroke="#f1edfb" />;
      })}
      <polygon points={polygon} fill="rgba(124,58,237,0.16)" stroke="#7c3aed" strokeWidth={2} />
      {data.map((d, i) => {
        const [x, y] = point(i, Math.max(d.value, 4) / 100);
        return <circle key={d.label} cx={x} cy={y} r={3.5} fill="#7c3aed" />;
      })}
      {data.map((d, i) => {
        const [x, y] = point(i, 1.18);
        return (
          <text
            key={d.label}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={9.5}
            fill="#5b6478"
          >
            {shortLabel(d.label)}
          </text>
        );
      })}
    </svg>
  );
}

export function BarChart({
  data,
  max = 100,
  height = 160,
}: {
  data: { label: string; value: number; highlight?: boolean }[];
  max?: number;
  height?: number;
}) {
  return (
    <div className="flex items-end gap-2.5" style={{ height }}>
      {data.map((d) => (
        <div key={d.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
          <span className="text-[10px] font-semibold tabular-nums text-slate-600">{Math.round(d.value)}</span>
          <div
            className={`w-full rounded-t-md ${d.highlight ? "bg-violet-600" : "bg-violet-200"}`}
            style={{ height: `${Math.max((d.value / max) * 100, 3)}%` }}
            title={`${d.label}: ${d.value}`}
          />
          <span className="line-clamp-2 text-center text-[10px] leading-tight text-[var(--color-muted)]">
            {titleCase(d.label)}
          </span>
        </div>
      ))}
    </div>
  );
}
