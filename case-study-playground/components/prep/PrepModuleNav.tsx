"use client";

import type { PrepModule, PrepModuleId } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PrepModuleNav({
  modules,
  active,
  onSelect,
}: {
  modules: PrepModule[];
  active: PrepModuleId;
  onSelect: (id: PrepModuleId) => void;
}) {
  return (
    <div className="rounded-lg border border-border bg-card/60 p-2">
      <p className="px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
        Prep modules
      </p>
      <div className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
        {modules.map((module) => (
          <button
            key={module.id}
            type="button"
            onClick={() => onSelect(module.id)}
            className={cn(
              "shrink-0 rounded-md px-2 py-1.5 text-left text-xs transition-colors lg:w-full",
              active === module.id
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {module.title}
          </button>
        ))}
      </div>
    </div>
  );
}
