"use client";

import { ConfidenceBadge } from "@/components/ConfidenceBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SystemDesignPrompt } from "@/lib/types";

export function SystemDesignCard({ prompt }: { prompt: SystemDesignPrompt }) {
  return (
    <Card>
      <CardHeader className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-sm">{prompt.title}</CardTitle>
          <ConfidenceBadge confidence={prompt.confidence} />
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {prompt.prompt}
        </p>
      </CardHeader>
      <CardContent className="grid gap-4 text-xs text-muted-foreground lg:grid-cols-2">
        <List title="Requirements" items={prompt.requirements} />
        <List title="Tradeoffs" items={prompt.tradeoffs} />
        <div className="lg:col-span-2">
          <List title="Answer scaffold" items={prompt.scaffold} ordered />
        </div>
        <div className="rounded-md border border-primary/20 bg-primary/5 p-3 text-sm text-foreground lg:col-span-2">
          <strong>Hamming mapping:</strong> {prompt.hammingMapping}
        </div>
      </CardContent>
    </Card>
  );
}

function List({
  title,
  items,
  ordered,
}: {
  title: string;
  items: string[];
  ordered?: boolean;
}) {
  const Comp = ordered ? "ol" : "ul";
  return (
    <div>
      <p className="mb-2 text-xs font-medium text-foreground">{title}</p>
      <Comp
        className={`${ordered ? "list-decimal" : "list-disc"} space-y-1 pl-4`}
      >
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </Comp>
    </div>
  );
}
