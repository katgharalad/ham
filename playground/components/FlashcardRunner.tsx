"use client";
import { useMemo, useState, useEffect } from "react";
import { allFlashcards, modules } from "@/lib/content";
import { useProgress } from "@/lib/hooks/useProgress";

type Filter = "all" | "unknown" | "known" | string;

export function FlashcardRunner() {
  const { progress, hydrated, toggleFlashcard, reset } = useProgress();
  const [filter, setFilter] = useState<Filter>("unknown");
  const [seed, setSeed] = useState(1);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const deck = useMemo(() => {
    let pool = allFlashcards;
    if (filter === "unknown") pool = pool.filter(c => !progress.flashcardsKnown[c.id]);
    else if (filter === "known") pool = pool.filter(c => progress.flashcardsKnown[c.id]);
    else if (filter !== "all") pool = pool.filter(c => c.module === filter);
    return shuffle(pool, seed);
  }, [filter, seed, progress, hydrated]);

  useEffect(() => {
    setIndex(0);
    setFlipped(false);
  }, [filter, seed]);

  const current = deck[index];

  const next = (knownVal?: boolean) => {
    if (current && typeof knownVal === "boolean") {
      toggleFlashcard(current.id, knownVal);
    }
    setFlipped(false);
    if (index + 1 >= deck.length) {
      setSeed(s => s + 1);
      setIndex(0);
    } else {
      setIndex(i => i + 1);
    }
  };

  const totalKnown = Object.values(progress.flashcardsKnown).filter(Boolean).length;

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Flashcards</h1>
        <p className="text-ink-300">
          {allFlashcards.length} cards total · {hydrated ? totalKnown : 0} marked known. Drill until you can answer without flipping.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        <select
          value={filter}
          onChange={e => setFilter(e.target.value as Filter)}
          className="bg-ink-950 border border-ink-700 rounded-md px-3 py-2 text-sm"
        >
          <option value="unknown">Unknown only</option>
          <option value="all">All cards</option>
          <option value="known">Only marked known</option>
          <optgroup label="By module">
            {modules.map(m => (
              <option key={m.slug} value={m.slug}>{m.title}</option>
            ))}
          </optgroup>
        </select>
        <button onClick={() => setSeed(s => s + 1)} className="px-3 py-2 text-sm rounded-md border border-ink-700 hover:bg-ink-800">
          Re-shuffle
        </button>
        <button
          onClick={() => {
            if (confirm("Reset flashcard known/unknown state? Quiz and theory progress stay.")) {
              const known = progress.flashcardsKnown;
              for (const k of Object.keys(known)) toggleFlashcard(k, false);
            }
          }}
          className="px-3 py-2 text-sm rounded-md border border-ink-700 hover:bg-ink-800"
        >
          Mark all unknown
        </button>
      </div>

      {!current ? (
        <div className="border border-ink-800 rounded-xl p-10 text-center">
          <p className="text-ink-300">
            No cards in this filter. {filter === "unknown" && totalKnown > 0 && "You've marked them all known — switch to All to review."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-xs text-ink-400">
            Card {index + 1} of {deck.length}
            {" · "}
            <span>{modules.find(m => m.slug === current.module)?.title}</span>
          </div>

          <button
            onClick={() => setFlipped(v => !v)}
            className="w-full min-h-[200px] border border-ink-800 hover:border-ink-600 rounded-2xl bg-ink-900/40 p-8 text-left transition"
          >
            <div className="text-xs uppercase tracking-widest text-accent mb-2">
              {flipped ? "Answer" : "Question"}
            </div>
            <p className="text-xl text-ink-50 leading-relaxed">{flipped ? current.back : current.front}</p>
            {!flipped && <p className="text-xs text-ink-500 mt-4">Click to reveal answer · Space / Enter</p>}
          </button>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => next(false)}
              className="px-4 py-2 rounded-md border border-red-900 bg-red-900/20 text-red-200 hover:bg-red-900/30"
            >
              Didn't know · next
            </button>
            <button
              onClick={() => next(true)}
              className="px-4 py-2 rounded-md border border-emerald-800 bg-emerald-900/30 text-emerald-200 hover:bg-emerald-900/40"
            >
              Knew it · next
            </button>
            <button onClick={() => next()} className="px-4 py-2 rounded-md border border-ink-700 hover:bg-ink-800 text-sm">
              Skip
            </button>
          </div>
        </div>
      )}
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
