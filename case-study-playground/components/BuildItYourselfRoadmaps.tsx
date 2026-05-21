"use client";

import { ROADMAP_LEVELS } from "@/data/roadmaps";
import { CASE_STUDIES } from "@/data/caseStudies";
import { CodeBlock } from "@/components/CodeBlock";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useState } from "react";

export function BuildItYourselfRoadmaps() {
  const [caseId, setCaseId] = useState("mia-labs");
  const cs = CASE_STUDIES.find((c) => c.id === caseId) ?? CASE_STUDIES[0];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="max-w-xs">
        <Label>Anchor case study</Label>
        <Select value={caseId} onValueChange={setCaseId}>
          <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
          <SelectContent>
            {CASE_STUDIES.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="pt-5 text-sm text-muted-foreground">
          Case-specific build notes for <strong className="text-foreground">{cs.name}</strong>: {cs.buildFromScratch.mvpSteps[0]}
        </CardContent>
      </Card>

      <Accordion type="single" collapsible className="space-y-2">
        {ROADMAP_LEVELS.map((level) => (
          <AccordionItem key={level.level} value={`l${level.level}`} className="rounded-lg border border-border px-4">
            <AccordionTrigger className="text-sm font-medium">
              Level {level.level}: {level.title}
            </AccordionTrigger>
            <AccordionContent className="space-y-3 text-sm text-muted-foreground pb-4">
              <p><strong className="text-foreground">Goal:</strong> {level.goal}</p>
              <p><strong className="text-foreground">Components:</strong> {level.components.join(" · ")}</p>
              <p><strong className="text-foreground">Data model:</strong> {level.dataModel.join(" · ")}</p>
              <CodeBlock code={level.pseudoCode} language="pseudocode" />
              <p className="text-red-400/80"><strong className="text-foreground">Common mistake:</strong> {level.commonMistake}</p>
              <p className="text-primary/90"><strong className="text-foreground">FDE lesson:</strong> {level.fdeLesson}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <Card>
        <CardHeader><CardTitle className="text-sm">{cs.name} — case-specific pseudocode</CardTitle></CardHeader>
        <CardContent>
          <CodeBlock code={cs.buildFromScratch.pseudoCode} language="pseudocode" />
        </CardContent>
      </Card>
    </div>
  );
}
