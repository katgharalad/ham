"use client";

import { INDUSTRY_METRICS } from "@/data/industryMetrics";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
function SearchInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="flex h-9 w-full max-w-md rounded-md border border-border bg-background px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    />
  );
}

import { useMemo, useState } from "react";
import { Search } from "lucide-react";

export function IndustryMetricsSection() {
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const lower = q.toLowerCase();
    return INDUSTRY_METRICS.filter(
      (m) =>
        m.name.toLowerCase().includes(lower) ||
        m.definition.toLowerCase().includes(lower)
    );
  }, [q]);

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <p className="text-sm text-muted-foreground">
        Business metrics library for FDE discovery and ROI conversations. Technical measurement notes are illustrative patterns.
      </p>
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <SearchInput
          placeholder="Search metrics…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="pl-9"
          aria-label="Search metrics"
        />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {filtered.map((m) => (
          <Card key={m.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">{m.name}</CardTitle>
              {m.exampleTarget && (
                <p className="text-xs text-primary">Target: {m.exampleTarget}</p>
              )}
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-muted-foreground">
              <p>{m.definition}</p>
              <p><strong className="text-foreground">Measure:</strong> {m.technicalMeasurement}</p>
              <p><strong className="text-foreground">Business:</strong> {m.businessRelevance}</p>
              <p><strong className="text-foreground">Example:</strong> {m.exampleUseCase}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
