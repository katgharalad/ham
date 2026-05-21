"use client";
import { useState } from "react";
import { allSystemDesigns, modules } from "@/lib/content";
import { SystemDesignCard } from "./SystemDesignCard";

export function SystemDesignHub() {
  const [moduleFilter, setModuleFilter] = useState<string>("all");
  const list = moduleFilter === "all" ? allSystemDesigns : allSystemDesigns.filter(s => s.module === moduleFilter);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">System design simulator</h1>
        <p className="text-ink-300">
          {allSystemDesigns.length} prompts. Each prompt gives you a question, optional hints, and a strong-answer scaffold to compare against once you've thought it through.
        </p>
        <p className="text-ink-400 text-sm italic">
          Process: read prompt → write your answer (out loud or in a notebook) for ~5 min → reveal scaffold → diff your answer against the scaffold → note gaps.
        </p>
      </header>

      <div>
        <label className="text-xs uppercase tracking-wider text-ink-400">Filter by module</label>
        <select
          value={moduleFilter}
          onChange={e => setModuleFilter(e.target.value)}
          className="block mt-1 bg-ink-950 border border-ink-700 rounded-md px-3 py-2 text-sm"
        >
          <option value="all">All modules</option>
          {modules.map(m => (
            <option key={m.slug} value={m.slug}>{m.title}</option>
          ))}
        </select>
      </div>

      <div className="space-y-6">
        {list.map(sd => (
          <div key={sd.id} className="space-y-2">
            <div className="text-xs text-ink-500">{sd.moduleTitle}</div>
            <SystemDesignCard sd={sd} />
          </div>
        ))}
      </div>
    </div>
  );
}
