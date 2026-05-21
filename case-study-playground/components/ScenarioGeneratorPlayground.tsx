"use client";

import {
  EDGE_CONDITIONS,
  INDUSTRIES,
  PERSONAS,
  SCENARIO_GENERATION_PIPELINE,
  WORKFLOWS,
  generateScenario,
  type EdgeCondition,
  type Industry,
  type Persona,
  type Workflow,
} from "@/data/scenarioTemplates";
import { CodeBlock } from "@/components/CodeBlock";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMemo, useState } from "react";
import { ConfidenceBadge } from "@/components/ConfidenceBadge";

export function ScenarioGeneratorPlayground() {
  const [industry, setIndustry] = useState<Industry>("dealership");
  const [workflow, setWorkflow] = useState<Workflow>("book");
  const [persona, setPersona] = useState<Persona>("accented-speaker");
  const [edge, setEdge] = useState<EdgeCondition>("ambiguous-date");

  const scenario = useMemo(
    () => generateScenario({ industry, workflow, persona, edge }),
    [industry, workflow, persona, edge]
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">How scenario generation probably works</CardTitle>
          <ConfidenceBadge confidence="inferred" />
        </CardHeader>
        <CardContent>
          <ol className="list-decimal pl-4 text-sm text-muted-foreground space-y-1">
            {SCENARIO_GENERATION_PIPELINE.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Industry" value={industry} options={INDUSTRIES} onChange={(v) => setIndustry(v as Industry)} />
        <Field label="Workflow" value={workflow} options={WORKFLOWS} onChange={(v) => setWorkflow(v as Workflow)} />
        <Field label="Persona" value={persona} options={PERSONAS} onChange={(v) => setPersona(v as Persona)} />
        <Field label="Edge condition" value={edge} options={EDGE_CONDITIONS} onChange={(v) => setEdge(v as EdgeCondition)} />
      </div>

      <Card>
        <CardHeader><CardTitle>{scenario.title}</CardTitle></CardHeader>
        <CardContent className="grid gap-4 text-sm text-muted-foreground md:grid-cols-2">
          <div><p className="font-medium text-foreground">Caller goal</p><p>{scenario.callerGoal}</p></div>
          <div><p className="font-medium text-foreground">FDE note</p><p className="italic">{scenario.fdeNote}</p></div>
          <div><p className="font-medium text-foreground">Required fields</p><ul className="list-disc pl-4">{scenario.requiredFields.map((f) => <li key={f}>{f}</li>)}</ul></div>
          <div><p className="font-medium text-foreground">Environment</p><ul className="list-disc pl-4">{scenario.environment.map((e) => <li key={e}>{e}</li>)}</ul></div>
          <div><p className="font-medium text-foreground">Expected tool calls</p><ul className="list-disc pl-4">{scenario.expectedToolCalls.map((t) => <li key={t}>{t}</li>)}</ul></div>
          <div><p className="font-medium text-foreground">Pass criteria</p><ul className="list-disc pl-4">{scenario.passCriteria.map((p) => <li key={p}>{p}</li>)}</ul></div>
          <div><p className="font-medium text-foreground">Failure modes</p><ul className="list-disc pl-4">{scenario.failureModes.map((f) => <li key={f}>{f}</li>)}</ul></div>
          <div><p className="font-medium text-foreground">Evaluator rubric</p><ul className="list-disc pl-4">{scenario.evaluatorRubric.map((r) => <li key={r}>{r}</li>)}</ul></div>
        </CardContent>
      </Card>

      <CodeBlock code={scenario.yaml} language="yaml" />
    </div>
  );
}

function Field({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o} value={o}>{o.replace(/-/g, " ")}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
