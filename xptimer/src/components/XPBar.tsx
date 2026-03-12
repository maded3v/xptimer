import { useMemo } from "react";

type Props = { totalXp: number; level: number; progress: number };

export default function XPBar({ totalXp, level, progress }: Props) {
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(progress, 1));
  const needed = Math.max(0, 500 - (totalXp % 500));
  return (
    <div className="flex items-center justify-center">
      <svg width="80" height="80" className="drop-shadow" title={`${needed} XP to next level`}>
        <circle cx="40" cy="40" r={radius} className="stroke-slate-800" strokeWidth="6" fill="none" />
        <circle
          cx="40"
          cy="40"
          r={radius}
          strokeWidth="6"
          className="stroke-teal-400 transition-all"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          fill="none"
        />
        <text x="40" y="34" textAnchor="middle" className="fill-slate-300 text-[10px] tracking-wide">
          LEVEL
        </text>
        <text x="40" y="52" textAnchor="middle" className="fill-white text-lg font-semibold">
          {level}
        </text>
      </svg>
    </div>
  );
}
