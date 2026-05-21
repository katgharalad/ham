"use client";

import { NAV_SECTIONS, SECTION_GROUPS } from "@/lib/sections";
import type { SectionId } from "@/lib/types";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export function Sidebar({
  active,
  onSelect,
}: {
  active: SectionId;
  onSelect: (id: SectionId) => void;
}) {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-border bg-card/50">
      <div className="border-b border-border p-4">
        <p className="text-[10px] font-medium uppercase tracking-widest text-primary">Hamming AI</p>
        <h1 className="mt-1 text-sm font-semibold leading-snug">Case Study Playground</h1>
        <p className="mt-1 text-xs text-muted-foreground">FDE Technical + Business Teardown</p>
      </div>
      <nav className="flex-1 overflow-y-auto p-2">
        {SECTION_GROUPS.map((group) => (
          <div key={group} className="mb-3">
            <p className="px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              {group}
            </p>
            <ul className="space-y-0.5">
              {NAV_SECTIONS.filter((s) => s.group === group).map((section) => {
                const Icon = section.icon;
                const isActive = active === section.id;
                return (
                  <li key={section.id}>
                    <button
                      type="button"
                      onClick={() => onSelect(section.id)}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors",
                        isActive
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{section.shortLabel}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-border p-3 text-[10px] text-muted-foreground">
        <p>Local data only · No external APIs</p>
        <p className="mt-1">npm run dev → localhost:3000</p>
      </div>
    </aside>
  );
}

export function MobileNav({
  active,
  onSelect,
}: {
  active: SectionId;
  onSelect: (id: SectionId) => void;
}) {
  return (
    <div className="flex gap-1 overflow-x-auto border-b border-border bg-card/80 p-2 lg:hidden">
      {NAV_SECTIONS.map((section) => (
        <button
          key={section.id}
          type="button"
          onClick={() => onSelect(section.id)}
          className={cn(
            "shrink-0 rounded-md px-2 py-1 text-[10px] font-medium",
            active === section.id ? "bg-primary/15 text-primary" : "text-muted-foreground"
          )}
        >
          {section.shortLabel}
        </button>
      ))}
    </div>
  );
}
