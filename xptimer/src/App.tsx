import { useEffect, useMemo, useState } from "react";
import TimerCard from "./components/TimerCard";
import XPBar from "./components/XPBar";
import LogList from "./components/LogList";
import { useTimer } from "./hooks/useTimer";
import { loadState, saveState } from "./lib/storage";
import type { Session } from "./types";
import { nanoid } from "nanoid";

export default function App() {
  const initial = loadState();
  const { isRunning, elapsed, start, pause, stop } = useTimer();
  const [sessions, setSessions] = useState<Session[]>(() => initial.sessions ?? []);
  const [totalXp, setTotalXp] = useState(() => initial.totalXp ?? 0);
  const [filter, setFilter] = useState("");

  useEffect(() => saveState({ sessions, totalXp }), [sessions, totalXp]);

  const level = Math.floor(totalXp / 500) + 1;
  const progress = (totalXp % 500) / 500;

  const totalByActivity = useMemo(
    () =>
      sessions.reduce((acc, s) => {
        const key = s.activity || "Untitled";
        acc[key] = (acc[key] || 0) + s.durationMs;
        return acc;
      }, {} as Record<string, number>),
    [sessions]
  );

  const handleStop = (activity?: string) => {
    const result = stop();
    if (!result) return;
    const xp = Math.max(1, Math.ceil(result.durationMs / 60000));
    const entry: Session = { id: nanoid(), activity: activity || "Untitled", ...result, xp };
    setSessions([entry, ...sessions]);
    setTotalXp(totalXp + xp);
  };

  const handleDelete = (id: string) => {
    const target = sessions.find((s) => s.id === id);
    if (!target) return;
    setSessions(sessions.filter((s) => s.id !== id));
    setTotalXp(Math.max(0, totalXp - target.xp));
  };

  const handleEdit = (id: string) => {
    const target = sessions.find((s) => s.id === id);
    if (!target) return;
    const newActivity = window.prompt("Edit activity name", target.activity) ?? target.activity;
    const clean = newActivity.trim() || "Untitled";
    setSessions(sessions.map((s) => (s.id === id ? { ...s, activity: clean } : s)));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(45,212,191,0.12),transparent_30%),radial-gradient(circle_at_80%_0%,rgba(251,191,36,0.10),transparent_25%),radial-gradient(circle_at_50%_80%,rgba(56,189,248,0.08),transparent_35%)]" />
      <div className="max-w-5xl mx-auto px-6 py-10 relative z-10">
        <header className="flex items-center justify-between mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-teal-300">XP Timer</p>
            <h1 className="text-4xl font-display text-white">Earn XP by staying focused</h1>
          </div>
          <div className="px-4 py-2 rounded-full border border-slate-800 bg-slate-900/60 text-xs text-slate-300">
            Local only · instant save
          </div>
        </header>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <TimerCard elapsed={elapsed} isRunning={isRunning} onStart={start} onPause={pause} onStop={handleStop} />
            <LogList
              sessions={sessions}
              filter={filter}
              onFilter={setFilter}
              totalByActivity={totalByActivity}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </div>
          <div className="space-y-4">
            <XPBar totalXp={totalXp} level={level} progress={progress} />
            <div className="glass panel">
              <p className="text-sm text-slate-300">Today</p>
              <p className="text-3xl font-mono text-white">
                {sessions.filter((s) => new Date(s.startedAt).toDateString() === new Date().toDateString()).length} sessions
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
