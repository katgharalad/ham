"use client";

import { PATTERN_CATEGORIES, type PatternCategoryFilter } from "@/data/patternsExpanded";
import { cn } from "@/lib/utils";

export function PatternFilters({
  active,
  onChange,
}: {
  active: PatternCategoryFilter;
  onChange: (category: PatternCategoryFilter) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {PATTERN_CATEGORIES.map((category) => (
        <button
          key={category}
          type="button"
          onClick={() => onChange(category)}
          className={cn(
            "rounded-md border px-3 py-1 text-xs capitalize transition-colors",
            active === category
              ? "border-primary/40 bg-primary/10 text-primary"
              : "border-border text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          {category.replace("-", " ")}
        </button>
      ))}
    </div>
  );
}
