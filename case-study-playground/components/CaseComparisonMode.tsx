"use client";

import { CASE_STUDIES } from "@/data/caseStudies";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMemo, useState } from "react";

const COMPARE_FIELDS = [
  { key: "industry", label: "Industry" },
  { key: "theme", label: "Core workflow theme" },
  { key: "technical", label: "Technical pattern" },
  { key: "business", label: "Business pain" },
  { key: "testing", label: "Testing method" },
  { key: "metric", label: "Key metric to mention" },
  { key: "fde", label: "Strongest FDE talking point" },
] as const;

export function CaseComparisonMode() {
  const [aId, setAId] = useState("mia-labs");
  const [bId, setBId] = useState("basata");

  const comparison = useMemo(() => {
    const a = CASE_STUDIES.find((c) => c.id === aId)!;
    const b = CASE_STUDIES.find((c) => c.id === bId)!;
    return {
      a,
      b,
      rows: [
        { label: "Industry", a: a.industry, b: b.industry },
        { label: "Core workflow", a: a.theme, b: b.theme },
        { label: "Technical pattern", a: a.technicalFocus.join("; "), b: b.technicalFocus.join("; ") },
        { label: "Business pain", a: a.businessFocus.join("; "), b: b.businessFocus.join("; ") },
        { label: "Testing method", a: a.hammingSolution.callExecution.slice(0, 120) + "…", b: b.hammingSolution.callExecution.slice(0, 120) + "…" },
        { label: "Evaluation emphasis", a: a.evaluationRubric[0]?.category ?? "—", b: b.evaluationRubric[0]?.category ?? "—" },
        { label: "System complexity", a: a.systemDesign.components.length + " components", b: b.systemDesign.components.length + " components" },
        { label: "Deployment risk", a: a.fdeLens.deploymentRisks[0] ?? "—", b: b.fdeLens.deploymentRisks[0] ?? "—" },
        { label: "FDE talking point", a: a.oneLineLesson, b: b.oneLineLesson },
        { label: "Top metric", a: a.businessProblem.industryMetrics[0]?.metric ?? "—", b: b.businessProblem.industryMetrics[0]?.metric ?? "—" },
      ],
    };
  }, [aId, bId]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label>Case A</Label>
          <Select value={aId} onValueChange={setAId}>
            <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
            <SelectContent>
              {CASE_STUDIES.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Case B</Label>
          <Select value={bId} onValueChange={setBId}>
            <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
            <SelectContent>
              {CASE_STUDIES.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-5 text-sm text-muted-foreground">
          <strong className="text-foreground">Example insight:</strong> Mia is sequential workflow lifecycle testing; Basata is
          config/API-driven scenario generation at scale. Both need state management — Mia emphasizes multi-call chains,
          Basata emphasizes per-customer healthcare configurations.
        </CardContent>
      </Card>

      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="p-3 text-left font-medium">Dimension</th>
              <th className="p-3 text-left font-medium text-primary">{comparison.a.name}</th>
              <th className="p-3 text-left font-medium text-indigo-400">{comparison.b.name}</th>
            </tr>
          </thead>
          <tbody>
            {comparison.rows.map((row) => (
              <tr key={row.label} className="border-b border-border/50">
                <td className="p-3 text-muted-foreground whitespace-nowrap">{row.label}</td>
                <td className="p-3 text-foreground/90">{row.a}</td>
                <td className="p-3 text-foreground/90">{row.b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
