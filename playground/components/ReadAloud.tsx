"use client";
import { useState, useEffect, useRef } from "react";

export function ReadAloud({ lines }: { lines: string[] }) {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [rate, setRate] = useState(1.0);
  const queueRef = useRef<number>(0);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
  }, []);

  const speak = (text: string, index: number) => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = rate;
    u.onstart = () => {
      setSpeaking(true);
      setActiveIdx(index);
    };
    u.onend = () => {
      setSpeaking(false);
      if (queueRef.current === index + 1 && index + 1 < lines.length) {
        queueRef.current = index + 2;
        speak(lines[index + 1], index + 1);
      } else {
        setActiveIdx(null);
      }
    };
    window.speechSynthesis.speak(u);
  };

  const playAll = () => {
    queueRef.current = 1;
    if (lines.length > 0) speak(lines[0], 0);
  };

  const stop = () => {
    if (supported) window.speechSynthesis.cancel();
    setSpeaking(false);
    setActiveIdx(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <p className="text-sm text-ink-400">
          {supported
            ? "Read each line out loud, slowly. Click a line to have your browser speak it back."
            : "Your browser doesn't support speech synthesis — read these aloud anyway."}
        </p>
        {supported && (
          <div className="flex items-center gap-2 text-xs">
            <label className="text-ink-400">Rate</label>
            <input
              type="range"
              min={0.7}
              max={1.4}
              step={0.05}
              value={rate}
              onChange={e => setRate(parseFloat(e.target.value))}
              className="accent-accent"
            />
            <span className="tabular-nums w-10 text-ink-300">{rate.toFixed(2)}×</span>
            <button
              onClick={speaking ? stop : playAll}
              className="px-3 py-1.5 rounded-md border border-ink-700 hover:bg-ink-800"
            >
              {speaking ? "Stop" : "Play all"}
            </button>
          </div>
        )}
      </div>
      <ol className="space-y-2">
        {lines.map((line, i) => (
          <li
            key={i}
            className={`group cursor-pointer border rounded-lg p-4 transition ${
              activeIdx === i
                ? "border-accent bg-ink-900"
                : "border-ink-800 bg-ink-900/30 hover:border-ink-600 hover:bg-ink-900/60"
            }`}
            onClick={() => speak(line, i)}
          >
            <div className="flex gap-3 items-start">
              <span className="font-mono text-xs text-ink-500 mt-1 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <p className="text-ink-200 leading-relaxed">{line}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
