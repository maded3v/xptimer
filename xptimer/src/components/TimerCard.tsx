import { useState } from "react";

type Props = {
  elapsed: number;
  isRunning: boolean;
  onStart: (activity?: string) => void;
  onPause: () => void;
  onStop: (activity?: string) => void;
};

export default function TimerCard({ elapsed, isRunning, onStart, onPause, onStop }: Props) {
  const [activity, setActivity] = useState("");
  const format = (ms: number) => new Date(ms).toISOString().substring(11, 19);
  return (
    <div className="glass panel space-y-4">
      <div className="flex items-center justify-between">
        <p className="label text-teal-300">Current sprint</p>
        <span className="tag">{isRunning ? "LIVE" : "IDLE"}</span>
      </div>
      <div className="text-6xl font-mono text-white tracking-tight">{format(elapsed)}</div>
      <input
        value={activity}
        onChange={(e) => setActivity(e.target.value)}
        placeholder="What are you focusing on?"
        className="input"
      />
      <div className="grid grid-cols-3 gap-2">
        <button className="btn-primary" onClick={() => onStart(activity || undefined)} disabled={isRunning}>
          Start
        </button>
        <button className="btn-ghost" onClick={onPause} disabled={!isRunning}>
          Pause
        </button>
        <button className="btn-accent" onClick={() => onStop(activity || undefined)} disabled={!isRunning}>
          Stop
        </button>
      </div>
    </div>
  );
}
