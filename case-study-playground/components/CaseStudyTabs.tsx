"use client";

import type { CaseStudy } from "@/lib/types";
import { ConfidenceBadge } from "@/components/ConfidenceBadge";
import { CodeBlock } from "@/components/CodeBlock";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function CaseStudyTabs({ caseStudy: cs }: { caseStudy: CaseStudy }) {
  return (
    <Tabs defaultValue="beginner" className="w-full">
      <TabsList className="flex h-auto flex-wrap gap-1">
        <TabsTrigger value="beginner">Beginner</TabsTrigger>
        <TabsTrigger value="business">Business</TabsTrigger>
        <TabsTrigger value="technical">Technical Workflow</TabsTrigger>
        <TabsTrigger value="hamming">Hamming Solution</TabsTrigger>
        <TabsTrigger value="system">System Design</TabsTrigger>
        <TabsTrigger value="scenarios">Scenarios</TabsTrigger>
        <TabsTrigger value="rubric">Evaluation</TabsTrigger>
        <TabsTrigger value="fde">FDE Lens</TabsTrigger>
        <TabsTrigger value="build">Build From Scratch</TabsTrigger>
      </TabsList>

      <TabsContent value="beginner" className="space-y-4">
        <Card>
          <CardContent className="pt-5 space-y-3 text-sm">
            <p>{cs.beginnerSummary}</p>
            <p className="text-muted-foreground"><strong className="text-foreground">Lesson:</strong> {cs.oneLineLesson}</p>
          </CardContent>
        </Card>
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Documented facts & confidence</p>
          {cs.documentedFacts.map((f, i) => (
            <div key={i} className="flex gap-2 rounded-md border border-border p-3 text-sm">
              <ConfidenceBadge confidence={f.confidence} />
              <span className="text-muted-foreground">{f.text}</span>
            </div>
          ))}
        </div>
        <Card>
          <CardHeader><CardTitle className="text-sm">Key takeaways</CardTitle></CardHeader>
          <CardContent>
            <ul className="list-disc pl-4 text-sm text-muted-foreground space-y-1">
              {cs.keyTakeaways.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="business" className="space-y-4">
        <Card>
          <CardHeader><CardTitle className="text-sm">Customer workflow</CardTitle></CardHeader>
          <CardContent className="text-sm text-muted-foreground">{cs.businessProblem.workflow}</CardContent>
        </Card>
        <div className="grid gap-3 md:grid-cols-2">
          <ListCard title="Pain points" items={cs.businessProblem.painPoints} />
          <ListCard title="Why manual QA fails" items={cs.businessProblem.manualProcessFailure} />
          <ListCard title="Stakeholders" items={cs.businessProblem.stakeholders} />
          <ListCard title="Business risks" items={cs.businessProblem.businessRisks} />
        </div>
        <Card>
          <CardHeader><CardTitle className="text-sm">Industry metrics</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {cs.businessProblem.industryMetrics.map((m) => (
              <div key={m.metric} className="text-sm">
                <p className="font-medium">{m.metric}{m.exampleTarget ? ` (${m.exampleTarget})` : ""}</p>
                <p className="text-muted-foreground">{m.whyItMatters}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="technical" className="space-y-4">
        <p className="text-sm text-muted-foreground">{cs.technicalWorkflow.summary}</p>
        {cs.technicalWorkflow.steps.map((step) => (
          <Card key={step.id}>
            <CardHeader>
              <CardTitle className="text-sm">{step.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-muted-foreground">
              <p><strong className="text-foreground">Beginner:</strong> {step.beginnerExplanation}</p>
              <p><strong className="text-foreground">Technical:</strong> {step.technicalExplanation}</p>
              {step.systemDesignView && <p><strong className="text-foreground">System design:</strong> {step.systemDesignView}</p>}
              {step.fdeExplanation && <p><strong className="text-foreground">FDE:</strong> {step.fdeExplanation}</p>}
              {step.input && <p>Input: {step.input}</p>}
              {step.output && <p>Output: {step.output}</p>}
              {step.stateChange && <p>State: {step.stateChange}</p>}
              <p><strong className="text-foreground">Failures:</strong> {step.possibleFailures.join(" · ")}</p>
            </CardContent>
          </Card>
        ))}
      </TabsContent>

      <TabsContent value="hamming" className="space-y-4">
        <Card>
          <CardContent className="pt-5 text-sm text-muted-foreground">{cs.hammingSolution.summary}</CardContent>
        </Card>
        <ListCard title="What gets automated" items={cs.hammingSolution.automated} />
        <div className="grid gap-3 md:grid-cols-2 text-sm">
          <Card><CardHeader><CardTitle className="text-xs">Scenario creation</CardTitle></CardHeader><CardContent className="text-muted-foreground">{cs.hammingSolution.scenarioCreation}</CardContent></Card>
          <Card><CardHeader><CardTitle className="text-xs">Call execution</CardTitle></CardHeader><CardContent className="text-muted-foreground">{cs.hammingSolution.callExecution}</CardContent></Card>
          <Card><CardHeader><CardTitle className="text-xs">Evaluation</CardTitle></CardHeader><CardContent className="text-muted-foreground">{cs.hammingSolution.evaluation}</CardContent></Card>
        </div>
        <ListCard title="How results are used" items={cs.hammingSolution.resultsUsage} />
      </TabsContent>

      <TabsContent value="system" className="space-y-4">
        {cs.systemDesign.components.map((comp) => (
          <Card key={comp.name}>
            <CardHeader><CardTitle className="text-sm">{comp.name}</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-xs text-muted-foreground">
              <p>{comp.role}</p>
              <p><strong className="text-foreground">Beginner:</strong> {comp.beginnerExplanation}</p>
              <p><strong className="text-foreground">Implementation:</strong> {comp.implementationChoices.join(" · ")}</p>
              <p><strong className="text-foreground">Failures:</strong> {comp.failureModes.join(" · ")}</p>
            </CardContent>
          </Card>
        ))}
        <ListCard title="Data flow" items={cs.systemDesign.dataFlow} />
        {cs.systemDesign.stateModel && <Card><CardContent className="pt-5 text-sm"><strong>State:</strong> {cs.systemDesign.stateModel}</CardContent></Card>}
        {cs.systemDesign.concurrencyModel && <Card><CardContent className="pt-5 text-sm"><strong>Concurrency:</strong> {cs.systemDesign.concurrencyModel}</CardContent></Card>}
        {cs.systemDesign.observabilityModel && <Card><CardContent className="pt-5 text-sm"><strong>Observability:</strong> {cs.systemDesign.observabilityModel}</CardContent></Card>}
      </TabsContent>

      <TabsContent value="scenarios" className="space-y-4">
        {cs.scenarioExamples.map((s) => (
          <Card key={s.title}>
            <CardHeader><CardTitle className="text-sm">{s.title}</CardTitle></CardHeader>
            <CardContent className="grid gap-2 text-xs text-muted-foreground md:grid-cols-2">
              <p><strong className="text-foreground">Persona:</strong> {s.persona}</p>
              <p><strong className="text-foreground">Objective:</strong> {s.objective}</p>
              <p><strong className="text-foreground">Environment:</strong> {s.environment.join(", ")}</p>
              <p><strong className="text-foreground">Variables:</strong> {s.variables.join(", ")}</p>
              <div><strong className="text-foreground">Pass:</strong><ul className="list-disc pl-4">{s.passCriteria.map((p) => <li key={p}>{p}</li>)}</ul></div>
              <div><strong className="text-foreground">Failures:</strong><ul className="list-disc pl-4">{s.failureModes.map((f) => <li key={f}>{f}</li>)}</ul></div>
            </CardContent>
          </Card>
        ))}
      </TabsContent>

      <TabsContent value="rubric" className="space-y-3">
        {cs.evaluationRubric.map((r) => (
          <Card key={r.category}>
            <CardHeader><CardTitle className="text-sm">{r.category}</CardTitle></CardHeader>
            <CardContent className="text-xs text-muted-foreground space-y-1">
              <p>{r.beginnerMeaning}</p>
              <p><strong className="text-foreground">Check:</strong> {r.technicalCheck}</p>
              <p><strong className="text-foreground">Business:</strong> {r.businessImportance}</p>
              <p className="text-emerald-400/90">Pass: {r.examplePass}</p>
              <p className="text-red-400/90">Fail: {r.exampleFail}</p>
            </CardContent>
          </Card>
        ))}
      </TabsContent>

      <TabsContent value="fde" className="space-y-4">
        <ListCard title="Discovery questions" items={cs.fdeLens.discoveryQuestions} />
        <ListCard title="Technical questions" items={cs.fdeLens.technicalQuestions} />
        <ListCard title="Business questions" items={cs.fdeLens.businessQuestions} />
        {cs.fdeLens.buyerObjections.map((o) => (
          <Card key={o.objection}>
            <CardContent className="pt-4 text-sm">
              <p className="font-medium text-amber-400/90">Objection: {o.objection}</p>
              <p className="mt-1 text-muted-foreground">Response: {o.response}</p>
            </CardContent>
          </Card>
        ))}
        <ListCard title="ROI framing" items={cs.fdeLens.roiFrame} />
        <ListCard title="Deployment risks" items={cs.fdeLens.deploymentRisks} />
        <ListCard title="Success metrics" items={cs.fdeLens.successMetrics} />
        <div className="grid gap-2 md:grid-cols-2">
          {cs.fdeLens.stakeholderPitch.map((s) => (
            <Card key={s.stakeholder}>
              <CardHeader><CardTitle className="text-xs">{s.stakeholder}</CardTitle></CardHeader>
              <CardContent className="text-xs text-muted-foreground">{s.message}</CardContent>
            </Card>
          ))}
        </div>
      </TabsContent>

      <TabsContent value="build" className="space-y-4">
        <ListCard title="MVP steps" items={cs.buildFromScratch.mvpSteps} />
        <ListCard title="Data structures" items={cs.buildFromScratch.dataStructures} />
        <CodeBlock code={cs.buildFromScratch.pseudoCode} language="pseudocode" />
        <CodeBlock code={cs.buildFromScratch.yamlExample} language="yaml" />
        <ListCard title="Required services" items={cs.buildFromScratch.requiredServices} />
        <ListCard title="Stretch features" items={cs.buildFromScratch.stretchFeatures} />
      </TabsContent>
    </Tabs>
  );
}

function ListCard({ title, items }: { title: string; items: string[] }) {
  return (
    <Card>
      <CardHeader className="pb-2"><CardTitle className="text-sm">{title}</CardTitle></CardHeader>
      <CardContent>
        <ul className="list-disc pl-4 text-sm text-muted-foreground space-y-1">
          {items.map((i) => <li key={i}>{i}</li>)}
        </ul>
      </CardContent>
    </Card>
  );
}
