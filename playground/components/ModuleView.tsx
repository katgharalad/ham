"use client";
import { useState } from "react";
import Link from "next/link";
import type { ModuleContent } from "@/lib/types";
import { Markdown } from "./Markdown";
import { QuizCard } from "./QuizCard";
import { ReadAloud } from "./ReadAloud";
import { SystemDesignCard } from "./SystemDesignCard";
import { useProgress } from "@/lib/hooks/useProgress";

type Tab = "theory" | "analogies" | "examples" | "quiz" | "system-design" | "read-aloud" | "flashcards";

const TABS: { id: Tab; label: string; count?: (m: ModuleContent) => number }[] = [
  { id: "theory", label: "Theory", count: m => m.theory.length },
  { id: "analogies", label: "Analogies", count: m => m.analogies.length },
  { id: "examples", label: "Examples", count: m => m.examples.length },
  { id: "quiz", label: "Quiz", count: m => m.quiz.length },
  { id: "system-design", label: "System Design", count: m => m.systemDesigns.length },
  { id: "read-aloud", label: "Read Aloud", count: m => m.readAloud.length },
  { id: "flashcards", label: "Flashcards", count: m => m.flashcards.length },
];

export function ModuleView({ module: m }: { module: ModuleContent }) {
  const [tab, setTab] = useState<Tab>("theory");
  const { progress, markTheoryRead, toggleFlashcard } = useProgress();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-xs">
        <Link href="/" className="text-ink-400 hover:text-ink-100">Home</Link>
        <span className="text-ink-600">/</span>
        <span className="text-ink-300">Modules</span>
        <span className="text-ink-600">/</span>
        <span className="text-ink-100">{m.title}</span>
      </div>

      <header className="border-b border-ink-800 pb-6">
        <div className="flex items-start gap-4">
          <span className="text-4xl">{m.emoji ?? "📘"}</span>
          <div className="flex-1">
            <h1 className="text-3xl font-bold tracking-tight">{m.title}</h1>
            <p className="text-ink-300 mt-2">{m.oneLineWhy}</p>
            <div className="flex gap-4 mt-3 text-xs text-ink-400">
              <span>{m.estimatedMinutes} min</span>
              <span>·</span>
              <span>
                {m.role === "both" ? "Backend + Product" : m.role === "backend" ? "Backend / Infra" : "Product Engineer"}
              </span>
            </div>
          </div>
        </div>
      </header>

      <nav className="flex flex-wrap gap-1 border-b border-ink-800 sticky top-[57px] bg-ink-950 z-[5] py-2 -mx-2 px-2">
        {TABS.map(t => {
          const c = t.count?.(m) ?? 0;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-md text-sm transition ${
                active ? "bg-accent text-accent-fg" : "text-ink-300 hover:bg-ink-800"
              }`}
            >
              {t.label}
              {c > 0 && (
                <span className={`ml-1.5 text-xs ${active ? "text-white/80" : "text-ink-500"}`}>{c}</span>
              )}
            </button>
          );
        })}
      </nav>

      <section className="min-h-[40vh]">
        {tab === "theory" && (
          <div className="space-y-8">
            {m.theory.map((b, i) => {
              const done = !!progress.theoryRead[`${m.slug}:${i}`];
              return (
                <article key={i} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold tracking-tight">{b.heading}</h2>
                    <button
                      onClick={() => markTheoryRead(m.slug, i)}
                      className={`text-xs px-2.5 py-1 rounded border ${
                        done
                          ? "border-emerald-700 bg-emerald-900/30 text-emerald-300"
                          : "border-ink-700 text-ink-400 hover:bg-ink-800"
                      }`}
                    >
                      {done ? "✓ read" : "mark read"}
                    </button>
                  </div>
                  <Markdown source={b.body} />
                </article>
              );
            })}
          </div>
        )}

        {tab === "analogies" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {m.analogies.map((a, i) => (
              <div key={i} className="border border-ink-800 bg-ink-900/30 rounded-xl p-5 space-y-3">
                <h3 className="font-semibold text-ink-50">{a.title}</h3>
                <p className="text-ink-200 leading-relaxed">{a.analogy}</p>
                <div className="border-t border-ink-800 pt-3">
                  <div className="text-xs uppercase tracking-wider text-accent mb-1">Maps to</div>
                  <p className="text-sm text-ink-300 font-mono">{a.technicalMap}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "examples" && (
          <div className="space-y-6">
            {m.examples.map((e, i) => (
              <div key={i} className="border border-ink-800 bg-ink-900/30 rounded-xl p-5 space-y-3">
                <h3 className="font-semibold text-ink-50">{e.title}</h3>
                <p className="text-ink-300 text-sm">{e.description}</p>
                {e.code && (
                  <pre className="bg-ink-950 border border-ink-800 rounded-md p-4 overflow-x-auto text-xs font-mono whitespace-pre">
                    {e.code}
                  </pre>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === "quiz" && (
          <div className="space-y-4">
            {m.quiz.map(q => (
              <QuizCard key={q.id} q={q} />
            ))}
          </div>
        )}

        {tab === "system-design" && (
          <div className="space-y-6">
            {m.systemDesigns.length === 0 ? (
              <p className="text-ink-400 text-sm italic">
                No dedicated system-design prompt for this module. Check the System Design hub for cross-topic prompts.
              </p>
            ) : (
              m.systemDesigns.map(sd => <SystemDesignCard key={sd.id} sd={sd} />)
            )}
          </div>
        )}

        {tab === "read-aloud" && <ReadAloud lines={m.readAloud} />}

        {tab === "flashcards" && (
          <div className="space-y-3">
            {m.flashcards.map(fc => {
              const known = !!progress.flashcardsKnown[fc.id];
              return (
                <FlashcardRow key={fc.id} fc={fc} known={known} onToggle={() => toggleFlashcard(fc.id, !known)} />
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function FlashcardRow({ fc, known, onToggle }: { fc: { front: string; back: string }; known: boolean; onToggle: () => void }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="border border-ink-800 rounded-xl bg-ink-900/30 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 cursor-pointer" onClick={() => setFlipped(v => !v)}>
          <div className="text-xs uppercase tracking-widest text-accent mb-1">
            {flipped ? "Answer" : "Question"}
          </div>
          <p className="text-ink-100 leading-relaxed">{flipped ? fc.back : fc.front}</p>
          {!flipped && <p className="text-xs text-ink-500 mt-2">Click to reveal</p>}
        </div>
        <button
          onClick={onToggle}
          className={`text-xs px-2.5 py-1 rounded border shrink-0 ${
            known
              ? "border-emerald-700 bg-emerald-900/30 text-emerald-300"
              : "border-ink-700 text-ink-400 hover:bg-ink-800"
          }`}
        >
          {known ? "✓ known" : "mark known"}
        </button>
      </div>
    </div>
  );
}
