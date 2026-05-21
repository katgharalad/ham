"use client";

import { CASE_STUDIES } from "@/data/caseStudies";
import type { AbstractionLevel } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMemo, useState } from "react";

const LEVELS: { id: AbstractionLevel; label: string }[] = [
  { id: "beginner", label: "Beginner" },
  { id: "intermediate", label: "Intermediate" },
  { id: "system-design", label: "System Design" },
  { id: "fde", label: "FDE Explanation" },
];

export function TechnicalWorkflowPlayground() {
  const [caseId, setCaseId] = useState("mia-labs");
  const [level, setLevel] = useState<AbstractionLevel>("beginner");
  const cs = CASE_STUDIES.find((c) => c.id === caseId) ?? CASE_STUDIES[0];

  const steps = useMemo(() => {
    return cs.technicalWorkflow.steps.map((step) => {
      let text = step.beginnerExplanation;
      if (level === "intermediate") text = step.technicalExplanation;
      if (level === "system-design") text = step.systemDesignView ?? step.technicalExplanation;
      if (level === "fde") text = step.fdeExplanation ?? step.technicalExplanation;
      return { ...step, display: text };
    });
  }, [cs, level]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label>Case study</Label>
          <Select value={caseId} onValueChange={setCaseId}>
            <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
            <SelectContent>
              {CASE_STUDIES.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Abstraction level</Label>
          <Select value={level} onValueChange={(v) => setLevel(v as AbstractionLevel)}>
            <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
            <SelectContent>
              {LEVELS.map((l) => (
                <SelectItem key={l.id} value={l.id}>{l.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">{cs.technicalWorkflow.summary}</p>
      <div className="space-y-3">
        {steps.map((step, i) => (
          <Card key={step.id}>
            <CardHeader className="flex flex-row items-center gap-3 pb-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 text-xs font-mono text-primary">
                {i + 1}
              </span>
              <CardTitle className="text-sm">{step.title}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">{step.display}</CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
