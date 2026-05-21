"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

export function ReadAloud({ lines }: { lines: string[] }) {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [rate, setRate] = useState(1.0);
  const queueRef = useRef(0);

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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {supported
            ? "Read each line out loud slowly. Click a line for browser speech — practice interview cadence."
            : "Speech synthesis unavailable — read aloud yourself anyway."}
        </p>
        {supported && (
          <div className="flex items-center gap-2 text-xs">
            <label className="text-muted-foreground">Rate</label>
            <input
              type="range"
              min={0.7}
              max={1.4}
              step={0.05}
              value={rate}
              onChange={e => setRate(parseFloat(e.target.value))}
              className="accent-primary"
            />
            <span className="w-10 tabular-nums text-muted-foreground">{rate.toFixed(2)}×</span>
            <Button type="button" variant="outline" size="sm" onClick={speaking ? stop : playAll}>
              {speaking ? "Stop" : "Play all"}
            </Button>
          </div>
        )}
      </div>
      <ol className="space-y-2">
        {lines.map((line, i) => (
          <li
            key={i}
            className={`cursor-pointer rounded-lg border p-4 transition ${
              activeIdx === i
                ? "border-primary bg-primary/10"
                : "border-border bg-card/50 hover:border-primary/40 hover:bg-card"
            }`}
            onClick={() => speak(line, i)}
          >
            <div className="flex items-start gap-3">
              <span className="mt-1 font-mono text-xs tabular-nums text-muted-foreground">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="leading-relaxed text-foreground">{line}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
