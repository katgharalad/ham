"use client";
import { useState, useMemo } from "react";
import { allQuizQuestions, modules } from "@/lib/content";
import { QuizCard } from "./QuizCard";
import { useProgress } from "@/lib/hooks/useProgress";

type Filter = "all" | "missed" | "unseen" | string;

export function QuizRunner() {
  const { progress, hydrated, reset } = useProgress();
  const [count, setCount] = useState(10);
  const [filter, setFilter] = useState<Filter>("all");
  const [seed, setSeed] = useState(0);
  const [started, setStarted] = useState(false);

  const filtered = useMemo(() => {
    let pool = allQuizQuestions;
    if (filter === "missed") {
      pool = pool.filter(q => progress.quizCorrect[q.id] === false);
    } else if (filter === "unseen") {
      pool = pool.filter(q => progress.quizCorrect[q.id] === undefined);
    } else if (filter !== "all") {
      pool = pool.filter(q => q.module === filter);
    }
    return shuffle(pool, seed).slice(0, count);
  }, [filter, count, seed, progress, hydrated]);

  const totalCorrect = Object.values(progress.quizCorrect).filter(Boolean).length;
  const totalAttempted = Object.keys(progress.quizCorrect).length;

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Cross-topic quiz</h1>
        <p className="text-ink-300">
          {allQuizQuestions.length} questions total. Pick a filter and a length; we'll shuffle.
        </p>
      </header>

      {hydrated && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Stat label="Attempted" value={`${totalAttempted}`} />
          <Stat label="Correct" value={`${totalCorrect}`} />
          <Stat label="Accuracy" value={totalAttempted === 0 ? "—" : `${Math.round((totalCorrect / totalAttempted) * 100)}%`} />
          <Stat label="Available" value={`${allQuizQuestions.length}`} />
        </div>
      )}

      <div className="border border-ink-800 bg-ink-900/30 rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="space-y-1.5">
            <span className="text-xs uppercase tracking-wider text-ink-400">Filter</span>
            <select
              value={filter}
              onChange={e => setFilter(e.target.value as Filter)}
              className="w-full bg-ink-950 border border-ink-700 rounded-md px-3 py-2 text-sm"
            >
              <option value="all">All topics</option>
              <option value="missed">Only previously missed</option>
              <option value="unseen">Only unseen</option>
              <optgroup label="By module">
                {modules.map(m => (
                  <option key={m.slug} value={m.slug}>{m.title}</option>
                ))}
              </optgroup>
            </select>
          </label>
          <label className="space-y-1.5">
            <span className="text-xs uppercase tracking-wider text-ink-400">Question count</span>
            <select
              value={count}
              onChange={e => setCount(parseInt(e.target.value))}
              className="w-full bg-ink-950 border border-ink-700 rounded-md px-3 py-2 text-sm"
            >
              {[5, 10, 20, 30, 50].map(n => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => { setSeed(s => s + 1); setStarted(true); }}
            className="px-4 py-2 rounded-md bg-accent text-accent-fg font-semibold hover:opacity-90"
          >
            {started ? "Re-shuffle" : "Start quiz"}
          </button>
          <button
            onClick={() => {
              if (confirm("Clear quiz history (the quiz progress in your browser)?")) {
                reset();
                setStarted(false);
              }
            }}
            className="px-4 py-2 rounded-md border border-ink-700 hover:bg-ink-800 text-sm"
          >
            Clear quiz history
          </button>
        </div>
      </div>

      {started && (
        <div className="space-y-4">
          {filtered.length === 0 ? (
            <p className="text-ink-400 italic">No questions match that filter. Try another.</p>
          ) : (
            filtered.map(q => (
              <div key={q.id}>
                <div className="text-xs text-ink-500 mb-1">{q.moduleTitle}</div>
                <QuizCard q={q} />
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-ink-800 rounded-lg p-3 bg-ink-900/40">
      <div className="text-xs text-ink-400">{label}</div>
      <div className="text-xl font-semibold tabular-nums mt-1">{value}</div>
    </div>
  );
}

function shuffle<T>(arr: T[], seed: number): T[] {
  const out = [...arr];
  let m = out.length;
  let s = seed * 9301 + 49297;
  while (m) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const i = s % m;
    m--;
    [out[m], out[i]] = [out[i], out[m]];
  }
  return out;
}
