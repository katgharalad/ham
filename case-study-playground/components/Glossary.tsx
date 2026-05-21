"use client";

import { GLOSSARY } from "@/data/glossary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";

function InputField(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="flex h-9 w-full rounded-md border border-border bg-background px-3 py-1 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    />
  );
}

export function Glossary({ embedded }: { embedded?: boolean }) {
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const lower = q.toLowerCase();
    return GLOSSARY.filter(
      (t) =>
        t.term.toLowerCase().includes(lower) ||
        t.beginner.toLowerCase().includes(lower) ||
        t.technical.toLowerCase().includes(lower)
    );
  }, [q]);

  return (
    <div className={embedded ? "" : "mx-auto max-w-5xl space-y-4"}>
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <InputField
          placeholder="Search glossary…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="pl-9"
          aria-label="Search glossary"
        />
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        {filtered.map((t) => (
          <Card key={t.term}>
            <CardHeader className="py-3">
              <CardTitle className="text-sm font-mono text-primary">{t.term}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-xs text-muted-foreground pb-4">
              <p>{t.beginner}</p>
              <p className="text-foreground/80">{t.technical}</p>
              {t.fdeNote && <p className="italic">{t.fdeNote}</p>}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
