import type { Session } from "../types";
import { useMemo, useState } from "react";

type Props = {
  sessions: Session[];
  filter: string;
  onFilter: (v: string) => void;
  totalByActivity: Record<string, number>;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onAddManual: (entry: { activity: string; category: string; minutes: number }) => void;
};

export default function LogList({ sessions, filter, onFilter, totalByActivity, onEdit, onDelete, onAddManual }: Props) {
  const [newActivity, setNewActivity] = useState("");
  const [newCategory, setNewCategory] = useState("Coding");
  const [newMinutes, setNewMinutes] = useState(25);

  const grouped = useMemo(() => {
    const map = new Map<string, Session[]>();
    sessions
      .filter(
        (s) =>
          !filter ||
          s.activity.toLowerCase().includes(filter.toLowerCase()) ||
          (s.category || "").toLowerCase().includes(filter.toLowerCase())
      )
      .forEach((s) => {
        const key = s.category || "Uncategorized";
        if (!map.has(key)) map.set(key, []);
        map.get(key)!.push(s);
      });
    return map;
  }, [sessions, filter]);

  const handleAdd = () => {
    if (!newActivity.trim()) return;
    onAddManual({ activity: newActivity.trim(), category: newCategory.trim() || "General", minutes: Math.max(1, newMinutes) });
    setNewActivity("");
  };

  return (
    <div className="glass panel space-y-4">
      <div className="flex items-center gap-3">
        <h3 className="text-lg font-display text-white">History</h3>
        <input
          className="input flex-1"
          placeholder="Filter by activity or category"
          value={filter}
          onChange={(e) => onFilter(e.target.value)}
        />
      </div>

      <div className="grid sm:grid-cols-3 gap-2 text-xs text-slate-300">
        <input className="input" placeholder="Category" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} />
        <input className="input" placeholder="Activity" value={newActivity} onChange={(e) => setNewActivity(e.target.value)} />
        <div className="flex gap-2">
          <input
            className="input"
            type="number"
            min={1}
            value={newMinutes}
            onChange={(e) => setNewMinutes(Number(e.target.value))}
            placeholder="Minutes"
          />
          <button className="btn-primary w-28" onClick={handleAdd}>
            Add
          </button>
        </div>
      </div>

      <div className="text-xs text-slate-400">
        Totals: {Object.entries(totalByActivity)
          .map(([a, t]) => `${a} (${Math.round(t / 60000)} min)`)
          .join(" • ")}
      </div>

      <div className="space-y-3 max-h-80 overflow-auto pr-1">
        {[...grouped.entries()].map(([cat, list]) => (
          <details key={cat} className="bg-slate-900/60 border border-slate-800 rounded-xl p-3" open>
            <summary className="flex items-center justify-between cursor-pointer">
              <span className="text-sm font-semibold text-white">{cat}</span>
              <span className="text-xs text-teal-300 font-mono">
                {Math.round(list.reduce((sum, s) => sum + s.durationMs, 0) / 60000)} min
              </span>
            </summary>
            <div className="divide-y divide-slate-800/80 mt-2">
              {list.map((s) => (
                <div key={s.id} className="py-2 flex justify-between items-start gap-3">
                  <div>
                    <p className="text-white font-semibold">{s.activity || "Untitled session"}</p>
                    <p className="text-xs text-slate-400">
                      {new Date(s.startedAt).toLocaleTimeString()} {" -> "} {new Date(s.endedAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-sm text-teal-300 font-mono">{Math.round(s.durationMs / 60000)} min</p>
                    <p className="text-xs text-amber-300">{s.xp} XP</p>
                    <div className="flex justify-end gap-2 text-xs">
                      <button className="btn-ghost px-2 py-1" onClick={() => onEdit(s.id)}>
                        Rename
                      </button>
                      <button className="btn-accent px-2 py-1" onClick={() => onDelete(s.id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
