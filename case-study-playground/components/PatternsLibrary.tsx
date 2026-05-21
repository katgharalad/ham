"use client";

import { PatternCard } from "@/components/patterns/PatternCard";
import { PatternDetail } from "@/components/patterns/PatternDetail";
import { PatternFilters } from "@/components/patterns/PatternFilters";
import {
  EXPANDED_PATTERNS,
  getPatternsByCategory,
  type PatternCategoryFilter,
} from "@/data/patternsExpanded";
import { useMemo, useState } from "react";

export function PatternsLibrary() {
  const [category, setCategory] = useState<PatternCategoryFilter>("all");
  const [selectedId, setSelectedId] = useState(EXPANDED_PATTERNS[0].id);

  const patterns = useMemo(() => getPatternsByCategory(category), [category]);
  const selected =
    patterns.find((pattern) => pattern.id === selectedId) ??
    patterns[0] ??
    EXPANDED_PATTERNS[0];

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <p className="text-sm text-muted-foreground">
        Reusable patterns across Hamming case studies and public website
        positioning. Filter by category, then use the detail panel to practice
        technical, system-design, and FDE/business answers.
      </p>
      <PatternFilters
        active={category}
        onChange={(next) => {
          setCategory(next);
          const nextPatterns = getPatternsByCategory(next);
          setSelectedId(nextPatterns[0]?.id ?? EXPANDED_PATTERNS[0].id);
        }}
      />
      <div className="grid gap-4 lg:grid-cols-[1fr_430px]">
        <div className="grid gap-3 md:grid-cols-2">
          {patterns.map((pattern) => (
            <PatternCard
              key={pattern.id}
              pattern={pattern}
              active={selected.id === pattern.id}
              onSelect={() => setSelectedId(pattern.id)}
            />
          ))}
        </div>
        <PatternDetail pattern={selected} />
      </div>
    </div>
  );
}
