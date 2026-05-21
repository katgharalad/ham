"use client";

import { useState } from "react";
import type { QaQuizQuestion } from "@/lib/voiceQaTypes";
import { useQaProgress } from "@/lib/hooks/useQaProgress";

function diffClass(d: "easy" | "medium" | "hard") {
  return d === "easy"
    ? "bg-emerald-500/15 text-emerald-400"
    : d === "medium"
      ? "bg-amber-500/15 text-amber-400"
      : "bg-red-500/15 text-red-400";
}

export function QuizCard({ q }: { q: QaQuizQuestion }) {
  const { progress, markQuiz } = useQaProgress();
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
    <div className="space-y-4 rounded-xl border border-border bg-card/40 p-5">
      <div className="flex items-start justify-between gap-4">
        <h4 className="leading-snug font-semibold">{q.question}</h4>
        <div className="flex shrink-0 gap-2 text-[10px] tracking-wider uppercase">
          {q.difficulty && (
            <span className={`rounded px-2 py-1 ${diffClass(q.difficulty)}`}>{q.difficulty}</span>
          )}
          {previouslyCorrect && !revealed && (
            <span className="rounded bg-emerald-500/15 px-2 py-1 text-emerald-400">Previously correct</span>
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
              type="button"
              onClick={() => choose(i)}
              disabled={revealed}
              className={`w-full rounded-lg border px-4 py-3 text-left transition ${
                showCorrect
                  ? "border-emerald-500 bg-emerald-500/15 text-emerald-100"
                  : showWrong
                    ? "border-destructive bg-destructive/15 text-red-100"
                    : revealed
                      ? "border-border bg-muted/30 text-muted-foreground"
                      : "border-border bg-muted/30 text-foreground hover:border-primary hover:bg-muted/60"
              }`}
            >
              <span className="mr-3 font-mono text-xs text-muted-foreground">{String.fromCharCode(65 + i)}.</span>
              {opt}
            </button>
          );
        })}
      </div>
      {revealed && (
        <div className="rounded-lg border border-border bg-background p-4 text-sm">
          <div className="mb-1.5 text-xs tracking-wider text-primary uppercase">Explanation</div>
          <p className="leading-relaxed text-muted-foreground">{q.explanation}</p>
        </div>
      )}
      {revealed && (
        <button
          type="button"
          onClick={() => {
            setPicked(null);
            setRevealed(false);
          }}
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          Try again →
        </button>
      )}
    </div>
  );
}
