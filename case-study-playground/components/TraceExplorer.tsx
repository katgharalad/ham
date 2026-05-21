"use client";

import { DEFAULT_TRACE, TRACE_FAILURES } from "@/data/traces";
import { formatMs } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";
import { motion } from "framer-motion";

export function TraceExplorer() {
  const [selected, setSelected] = useState(DEFAULT_TRACE[0].id);
  const span = DEFAULT_TRACE.find((s) => s.id === selected) ?? DEFAULT_TRACE[0];
  const total = DEFAULT_TRACE.reduce((a, s) => a + s.durationMs, 0);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Card>
        <CardContent className="pt-5 text-sm text-muted-foreground">
          Without traces, you only know the call failed. With traces, you know <strong className="text-foreground">where</strong> the
          system failed. Illustrative trace <code className="text-primary">call_123</code> — not a real production trace.
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-sm font-mono">call_123 · {formatMs(total)} total</CardTitle></CardHeader>
          <CardContent className="space-y-1">
            {DEFAULT_TRACE.map((s) => {
              const pct = (s.durationMs / total) * 100;
              const active = s.id === selected;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelected(s.id)}
                  className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors ${active ? "bg-primary/10" : "hover:bg-muted"}`}
                >
                  <span className="w-36 shrink-0 font-mono text-muted-foreground">{s.name}</span>
                  <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                    <motion.div
                      className="h-full bg-primary/70"
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <span className="w-14 text-right font-mono">{formatMs(s.durationMs)}</span>
                </button>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">{span.name}</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>{span.description}</p>
            <p><strong className="text-foreground">Why it matters:</strong> {span.whyItMatters}</p>
            <p><strong className="text-foreground">Failure modes:</strong> {span.failureModes.join(" · ")}</p>
            <p><strong className="text-foreground">FDE debug:</strong> {span.fdeDebug}</p>
            <p><strong className="text-foreground">Logs to request:</strong> {span.logsToRequest.join(", ")}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-sm">Common failure patterns</CardTitle></CardHeader>
        <CardContent className="grid gap-2 md:grid-cols-2">
          {TRACE_FAILURES.map((f) => (
            <div key={f.id} className="rounded-md border border-border p-3 text-xs">
              <p className="font-medium text-foreground">{f.title}</p>
              <p className="text-muted-foreground">Symptom: {f.symptom}</p>
              <p className="text-primary/90 mt-1">Fix: {f.fix}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
