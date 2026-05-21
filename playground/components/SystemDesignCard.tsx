"use client";
import { useState } from "react";
import type { SystemDesign } from "@/lib/types";

export function SystemDesignCard({ sd }: { sd: SystemDesign }) {
  const [showHints, setShowHints] = useState(false);
  const [showScaffold, setShowScaffold] = useState(false);

  return (
    <div className="border border-ink-800 rounded-xl p-6 bg-ink-900/30 space-y-4">
      <div>
        <div className="text-xs uppercase tracking-widest text-accent mb-2">System design prompt</div>
        <h3 className="text-xl font-semibold mb-2">{sd.title}</h3>
        <p className="text-ink-200 leading-relaxed">{sd.prompt}</p>
      </div>

      {sd.constraints && (
        <div>
          <div className="text-xs uppercase tracking-wider text-ink-400 mb-1.5">Constraints</div>
          <ul className="list-disc list-outside ml-5 space-y-1 text-sm text-ink-200">
            {sd.constraints.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setShowHints(v => !v)}
          className="text-xs px-3 py-1.5 rounded-md border border-ink-700 hover:bg-ink-800"
        >
          {showHints ? "Hide hints" : "Show hints (think first)"}
        </button>
        <button
          onClick={() => setShowScaffold(v => !v)}
          className="text-xs px-3 py-1.5 rounded-md border border-ink-700 hover:bg-ink-800"
        >
          {showScaffold ? "Hide strong answer" : "Reveal strong answer"}
        </button>
      </div>

      {showHints && (
        <div className="border border-yellow-900/60 bg-yellow-900/10 rounded-lg p-4">
          <div className="text-xs uppercase tracking-wider text-yellow-300 mb-2">Hints</div>
          <ul className="list-disc list-outside ml-5 space-y-1 text-sm text-ink-200">
            {sd.hints.map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ul>
        </div>
      )}

      {showScaffold && (
        <div className="border border-accent/40 bg-accent/5 rounded-lg p-4">
          <div className="text-xs uppercase tracking-wider text-accent mb-2">Strong-answer scaffold</div>
          <ol className="space-y-2 text-sm text-ink-200">
            {sd.scaffold.map((s, i) => (
              <li key={i} className="flex gap-3">
                <span className="font-mono text-xs text-accent shrink-0 mt-0.5">{String(i + 1).padStart(2, "0")}</span>
                <span dangerouslySetInnerHTML={{ __html: sanitize(s) }} />
              </li>
            ))}
          </ol>

          <div className="text-xs uppercase tracking-wider text-ink-400 mt-4 mb-2">Probable follow-ups</div>
          <ul className="list-disc list-outside ml-5 space-y-1 text-sm text-ink-200">
            {sd.followups.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function sanitize(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*([^*]+)\*\*/g, "<strong class='text-ink-50'>$1</strong>")
    .replace(/`([^`]+)`/g, "<code class='text-accent bg-ink-900 px-1 py-0.5 rounded border border-ink-800 text-[0.85em]'>$1</code>");
}
