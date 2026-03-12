import { useMemo } from "react";

type Props = {
  elapsed: number;
  isRunning: boolean;
  onStart: () => void;
  onPause: () => void;
  onStop: () => void;
  category: string;
  onCategoryChange: (c: string) => void;
  detail: string;
  onDetailChange: (v: string) => void;
};

export default function TimerCard({
  elapsed,
  isRunning,
  onStart,
  onPause,
  onStop,
  category,
  onCategoryChange,
  detail,
  onDetailChange,
}: Props) {
  const formatted = useMemo(() => new Date(elapsed).toISOString().substring(11, 19), [elapsed]);
  const placeholder = category === "Coding" ? "Project or task" : "Book or course";

  return (
    <div className="glass panel h-full flex flex-col gap-3 p-4">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>Mode</span>
        <span className="tag">{isRunning ? "LIVE" : "IDLE"}</span>
      </div>

      <div className="text-center space-y-2">
        <div className="text-5xl font-mono text-white tracking-tight leading-tight">{formatted}</div>
        <div className="flex justify-center gap-2">
          {["Coding", "Growth"].map((c) => (
            <button
              key={c}
              className={`px-3 py-1.5 rounded-full text-sm border ${category === c ? "border-teal-400 bg-teal-400/10 text-white" : "border-slate-800 text-slate-300"}`}
              onClick={() => onCategoryChange(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <input
        value={detail}
        onChange={(e) => onDetailChange(e.target.value)}
        placeholder={placeholder}
        className="input"
      />

      <div className="grid grid-cols-3 gap-2 pt-1">
        <button className="btn-primary text-sm py-2" onClick={onStart} disabled={isRunning}>
          Start
        </button>
        <button className="btn-ghost text-sm py-2" onClick={onPause} disabled={!isRunning}>
          Pause
        </button>
        <button className="btn-accent text-sm py-2" onClick={onStop} disabled={!isRunning}>
          Stop
        </button>
      </div>
    </div>
  );
}
