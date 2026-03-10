import type { Session } from "../types";

type Props = {
  sessions: Session[];
  filter: string;
  onFilter: (v: string) => void;
  totalByActivity: Record<string, number>;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
};

export default function LogList({ sessions, filter, onFilter, totalByActivity, onEdit, onDelete }: Props) {
  return (
    <div className="glass panel space-y-3">
      <div className="flex items-center gap-3">
        <h3 className="text-lg font-display text-white">History</h3>
        <input
          className="input flex-1"
          placeholder="Filter by activity"
          value={filter}
          onChange={(e) => onFilter(e.target.value)}
        />
      </div>
      <div className="text-xs text-slate-400">
        Totals: {Object.entries(totalByActivity)
          .map(([a, t]) => `${a} (${Math.round(t / 60000)} min)`)
          .join(" • ")}
      </div>
      <div className="divide-y divide-slate-800/80 max-h-72 overflow-auto pr-1">
        {sessions
          .filter((s) => !filter || s.activity.toLowerCase().includes(filter.toLowerCase()))
          .map((s) => (
            <div key={s.id} className="py-3 flex justify-between items-start gap-3">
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
    </div>
  );
}
