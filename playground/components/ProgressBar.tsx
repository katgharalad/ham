export function ProgressBar({ done, total, label }: { done: number; total: number; label?: string }) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <div className="space-y-1.5">
      {label && (
        <div className="flex justify-between text-xs text-ink-400">
          <span>{label}</span>
          <span>
            {done} / {total} · {pct}%
          </span>
        </div>
      )}
      <div className="h-2 rounded-full bg-ink-800 overflow-hidden">
        <div
          className="h-full bg-accent transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
