type Props = { totalXp: number; level: number; progress: number };

export default function XPBar({ totalXp, level, progress }: Props) {
  return (
    <div className="glass panel space-y-2">
      <div className="flex items-baseline gap-3">
        <h2 className="text-2xl font-display text-white">Level {level}</h2>
        <p className="text-sm text-slate-300">{totalXp} XP</p>
      </div>
      <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden ring-1 ring-slate-700">
        <div
          className="h-full bg-gradient-to-r from-teal-400 to-amber-400 transition-all"
          style={{ width: `${Math.min(100, progress * 100)}%` }}
        />
      </div>
      <p className="text-xs text-slate-400">Next level in {Math.max(0, 500 - (totalXp % 500))} XP</p>
    </div>
  );
}
