"use client";
import Link from "next/link";
import { modules, totalCounts } from "@/lib/content";
import { useProgress } from "@/lib/hooks/useProgress";
import { ProgressBar } from "./ProgressBar";

export function HomeContent() {
  const { progress, hydrated, reset } = useProgress();
  const counts = totalCounts();

  const moduleProgress = (slug: string) => {
    const mod = modules.find(m => m.slug === slug)!;
    const theoryDone = mod.theory.filter((_, i) => progress.theoryRead[`${slug}:${i}`]).length;
    const quizDone = mod.quiz.filter(q => progress.quizCorrect[q.id]).length;
    return { theoryDone, quizDone, theoryTotal: mod.theory.length, quizTotal: mod.quiz.length };
  };

  const totalTheory = modules.reduce((a, m) => a + m.theory.length, 0);
  const totalTheoryDone = modules.reduce(
    (a, m) => a + m.theory.filter((_, i) => progress.theoryRead[`${m.slug}:${i}`]).length,
    0,
  );
  const totalQuizCorrect = Object.values(progress.quizCorrect).filter(Boolean).length;
  const totalCardsKnown = Object.values(progress.flashcardsKnown).filter(Boolean).length;

  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-accent">
          <span className="w-2 h-2 rounded-full bg-accent animate-pulse-soft" />
          Interview Thursday · Study Mode
        </div>
        <h1 className="text-4xl font-bold tracking-tight">
          Everything you need to walk into Hamming.
        </h1>
        <p className="text-ink-300 max-w-3xl">
          Ten technical modules. Theory you can read out loud. Analogies that make it click.
          {" "}
          {counts.quizQuestions} MCQs. {counts.flashcards} flashcards. {counts.systemDesigns} system-design prompts with scaffolds.
          {" "}Progress saves automatically to this browser.
        </p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Modules" value={`${counts.modules}`} />
        <StatCard label="Theory blocks read" value={hydrated ? `${totalTheoryDone} / ${totalTheory}` : "—"} />
        <StatCard label="MCQs correct" value={hydrated ? `${totalQuizCorrect} / ${counts.quizQuestions}` : "—"} />
        <StatCard label="Flashcards known" value={hydrated ? `${totalCardsKnown} / ${counts.flashcards}` : "—"} />
      </section>

      <section className="space-y-4">
        <div className="flex justify-between items-end">
          <h2 className="text-xl font-semibold tracking-tight">Modules</h2>
          <div className="flex gap-2 text-xs">
            <Link href="/quiz" className="px-3 py-1.5 rounded-md border border-ink-700 hover:bg-ink-800">Run a 10-question quiz</Link>
            <Link href="/flashcards" className="px-3 py-1.5 rounded-md border border-ink-700 hover:bg-ink-800">Drill flashcards</Link>
            <Link href="/system-design" className="px-3 py-1.5 rounded-md border border-ink-700 hover:bg-ink-800">Practice system design</Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {modules.map(m => {
            const p = moduleProgress(m.slug);
            return (
              <Link
                key={m.slug}
                href={`/modules/${m.slug}`}
                className="group border border-ink-800 rounded-xl p-5 bg-ink-900/40 hover:border-accent hover:bg-ink-900 transition-all"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{m.emoji ?? "📘"}</span>
                    <div>
                      <h3 className="font-semibold text-ink-50 group-hover:text-accent transition">{m.title}</h3>
                      <p className="text-xs text-ink-400">
                        {m.estimatedMinutes} min · {m.role === "both" ? "BE + Product" : m.role === "backend" ? "Backend" : "Product"}
                      </p>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-ink-300 mb-4">{m.oneLineWhy}</p>
                <div className="space-y-2">
                  <ProgressBar
                    label="Theory"
                    done={hydrated ? p.theoryDone : 0}
                    total={p.theoryTotal}
                  />
                  <ProgressBar
                    label="Quiz"
                    done={hydrated ? p.quizDone : 0}
                    total={p.quizTotal}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="border-t border-ink-800 pt-6 flex justify-between items-center text-xs text-ink-500">
        <span>Tip: use Cmd/Ctrl + F inside a module to find a specific phrase.</span>
        {hydrated && (
          <button
            onClick={() => {
              if (confirm("Reset all progress?")) reset();
            }}
            className="text-ink-400 hover:text-ink-200"
          >
            Reset progress
          </button>
        )}
      </section>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-ink-800 rounded-xl p-4 bg-ink-900/40">
      <div className="text-xs text-ink-400">{label}</div>
      <div className="text-2xl font-semibold tabular-nums mt-1">{value}</div>
    </div>
  );
}
