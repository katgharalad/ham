"use client";
import { useState } from "react";
import type { QuizQuestion } from "@/lib/types";
import { useProgress } from "@/lib/hooks/useProgress";

export function QuizCard({ q }: { q: QuizQuestion }) {
  const { progress, markQuiz } = useProgress();
  const [picked, setPicked] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  const previouslyCorrect = progress.quizCorrect[q.id];

  const choose = (i: number) => {
    if (revealed) return;
    setPicked(i);
    setRevealed(true);
    markQuiz(q.id, i === q.correctIndex);
  };

  return (
    <div className="border border-ink-800 rounded-xl p-5 bg-ink-900/40 space-y-4">
      <div className="flex justify-between items-start gap-4">
        <h4 className="font-semibold leading-snug">{q.question}</h4>
        <div className="flex gap-2 shrink-0 text-[10px] uppercase tracking-wider">
          {q.difficulty && (
            <span className={`px-2 py-1 rounded ${diffColor(q.difficulty)}`}>{q.difficulty}</span>
          )}
          {previouslyCorrect && !revealed && (
            <span className="px-2 py-1 rounded bg-emerald-900/40 text-emerald-300">Previously correct</span>
          )}
        </div>
      </div>

      <div className="space-y-2">
        {q.options.map((opt, i) => {
          const isCorrect = i === q.correctIndex;
          const isPicked = i === picked;
          const showCorrect = revealed && isCorrect;
          const showWrong = revealed && isPicked && !isCorrect;

          return (
            <button
              key={i}
              onClick={() => choose(i)}
              disabled={revealed}
              className={`w-full text-left px-4 py-3 rounded-lg border transition ${
                showCorrect
                  ? "border-emerald-500 bg-emerald-900/30 text-emerald-100"
                  : showWrong
                  ? "border-red-500 bg-red-900/30 text-red-100"
                  : revealed
                  ? "border-ink-800 bg-ink-900/30 text-ink-400"
                  : "border-ink-800 bg-ink-900/30 hover:border-accent hover:bg-ink-900 text-ink-100"
              }`}
            >
              <span className="font-mono text-xs text-ink-400 mr-3">{String.fromCharCode(65 + i)}.</span>
              {opt}
            </button>
          );
        })}
      </div>

      {revealed && (
        <div className="bg-ink-950 border border-ink-800 rounded-lg p-4 text-sm">
          <div className="text-xs uppercase tracking-wider text-accent mb-1.5">Explanation</div>
          <p className="text-ink-200 leading-relaxed">{q.explanation}</p>
        </div>
      )}

      {revealed && (
        <button
          onClick={() => {
            setPicked(null);
            setRevealed(false);
          }}
          className="text-xs text-ink-400 hover:text-ink-100"
        >
          Try again →
        </button>
      )}
    </div>
  );
}

function diffColor(d: "easy" | "medium" | "hard") {
  return d === "easy"
    ? "bg-emerald-900/40 text-emerald-300"
    : d === "medium"
    ? "bg-yellow-900/40 text-yellow-300"
    : "bg-red-900/40 text-red-300";
}
