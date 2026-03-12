import { useEffect, useMemo, useState } from "react";
import TimerCard from "./components/TimerCard";
import XPBar from "./components/XPBar";
import LogList from "./components/LogList";
import { useTimer } from "./hooks/useTimer";
import { loadState, saveState } from "./lib/storage";
import type { Session } from "./types";
import { nanoid } from "nanoid";

export default function App() {
  const { isRunning, elapsed, start, pause, stop } = useTimer();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [totalXp, setTotalXp] = useState(0);
  const [filter, setFilter] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [category, setCategory] = useState("Coding");
  const [detail, setDetail] = useState("");

  useEffect(() => {
    loadState().then((state) => {
      setSessions(state.sessions ?? []);
      setTotalXp(state.totalXp ?? 0);
      setHydrated(true);
      if (window.location.hash === "#history") setShowHistory(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveState({ sessions, totalXp });
  }, [sessions, totalXp, hydrated]);

  const level = Math.floor(totalXp / 500) + 1;
  const progress = (totalXp % 500) / 500;

  const totalByCategory = useMemo(
    () =>
      sessions.reduce((acc, s) => {
        const key = s.category || "Uncategorized";
        acc[key] = (acc[key] || 0) + s.durationMs;
        return acc;
      }, {} as Record<string, number>),
    [sessions]
  );

  const handleStop = () => {
    const result = stop();
    if (!result) return;
    const activity = detail || (category === "Coding" ? "Project" : "Growth");
    const xp = Math.max(1, Math.ceil(result.durationMs / 60000));
    const entry: Session = {
      id: nanoid(),
      activity,
      category,
      ...result,
      xp,
    };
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
    const newActivity = window.prompt("Rename activity", target.activity) ?? target.activity;
    const clean = newActivity.trim() || "Untitled";
    setSessions(sessions.map((s) => (s.id === id ? { ...s, activity: clean } : s)));
  };

  const handleAddManual = ({ activity, category, minutes }: { activity: string; category: string; minutes: number }) => {
    const now = Date.now();
    const durationMs = minutes * 60000;
    const entry: Session = {
      id: nanoid(),
      activity,
      category,
      startedAt: now - durationMs,
      endedAt: now,
      durationMs,
      xp: Math.max(1, Math.ceil(durationMs / 60000)),
    };
    setSessions([entry, ...sessions]);
    setTotalXp(totalXp + entry.xp);
  };

  const openDataFolder = () => {
    if (window.electronAPI?.openLogsFolder) {
      window.electronAPI.openLogsFolder();
    }
  };

  const openHistoryWindow = () => {
    if (window.electronAPI?.openHistory) {
      window.electronAPI.openHistory();
    } else {
      setShowHistory(true);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <div className="relative w-[520px] h-[560px] bg-slate-900/80 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(45,212,191,0.08),transparent_30%),radial-gradient(circle_at_80%_0%,rgba(251,191,36,0.08),transparent_25%),radial-gradient(circle_at_50%_80%,rgba(56,189,248,0.05),transparent_35%)]" />
        <div className="relative h-full flex flex-col p-5 gap-3">
          <header className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-teal-300">XP Timer</p>
              <h1 className="text-lg font-display text-white">Focus dashboard</h1>
            </div>
            <XPBar totalXp={totalXp} level={level} progress={progress} />
          </header>

          <div className="flex-1 flex flex-col gap-3">
            <TimerCard
              elapsed={elapsed}
              isRunning={isRunning}
              onStart={start}
              onPause={pause}
              onStop={handleStop}
              category={category}
              onCategoryChange={setCategory}
              detail={detail}
              onDetailChange={setDetail}
            />
          </div>

          <div className="flex items-center justify-between text-xs text-slate-300">
            <div className="space-x-2 truncate">
              {Object.entries(totalByCategory).map(([c, t]) => (
                <span key={c} className="text-teal-200">
                  {c}: {Math.round(t / 60000)}m
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                className="text-slate-300 hover:text-white px-3 py-1 rounded-full border border-slate-800 hover:border-teal-400 text-sm"
                onClick={openHistoryWindow}
                aria-label="History"
              >
                ? History
              </button>
              <button
                className="text-slate-300 hover:text-white px-3 py-1 rounded-full border border-slate-800 hover:border-amber-300 text-sm"
                onClick={openDataFolder}
                aria-label="Data"
              >
                ? Data
              </button>
            </div>
          </div>
        </div>
      </div>

      {showHistory && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="w-[720px] max-h-[80vh] bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-display text-white">History</h2>
              <button className="text-slate-300 hover:text-white" onClick={() => setShowHistory(false)}>
                Close
              </button>
            </div>
            <LogList
              sessions={sessions}
              filter={filter}
              onFilter={setFilter}
              totalByActivity={totalByCategory}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onAddManual={handleAddManual}
            />
          </div>
        </div>
      )}
    </div>
  );
}
