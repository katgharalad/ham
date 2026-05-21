"use client";

import {
  INITIAL_STATE,
  SEQUENTIAL_STEPS,
  applyStep,
  type AppointmentState,
} from "@/data/sequentialSimulator";
import { CodeBlock } from "@/components/CodeBlock";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";

export function SequentialCallSimulator() {
  const [happyPath, setHappyPath] = useState(true);
  const [state, setState] = useState<AppointmentState>(INITIAL_STATE);
  const [stepIndex, setStepIndex] = useState(-1);
  const [history, setHistory] = useState<{ before: AppointmentState; after: AppointmentState; stepId: string }[]>([]);

  const currentStep = stepIndex >= 0 ? SEQUENTIAL_STEPS[stepIndex] : null;
  const done = stepIndex >= SEQUENTIAL_STEPS.length - 1;

  function runNext() {
    const nextIdx = stepIndex + 1;
    if (nextIdx >= SEQUENTIAL_STEPS.length) return;
    const step = SEQUENTIAL_STEPS[nextIdx];
    const before = { ...state };
    const after = applyStep(state, step, happyPath);
    setHistory((h) => [...h, { before, after, stepId: step.id }]);
    setState(after);
    setStepIndex(nextIdx);
  }

  function reset() {
    setState(INITIAL_STATE);
    setStepIndex(-1);
    setHistory([]);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Card className="border-primary/20">
        <CardContent className="pt-5 text-sm text-muted-foreground">
          Sequential calling tests whether the <strong className="text-foreground">full business workflow</strong> works,
          not just whether one call sounded good. Default scenario: Mia Labs dealership appointment lifecycle.
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <Switch id="happy" checked={happyPath} onCheckedChange={setHappyPath} />
          <Label htmlFor="happy">{happyPath ? "Happy Path" : "Failure Path"}</Label>
        </div>
        <Button onClick={runNext} disabled={done}>Run next call</Button>
        <Button variant="outline" onClick={reset}>Reset</Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-sm">Shared state JSON</CardTitle></CardHeader>
          <CardContent>
            <CodeBlock code={JSON.stringify(state, null, 2)} language="json" />
          </CardContent>
        </Card>

        {currentStep && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm">{currentStep.title}</CardTitle>
              {state.last_call_result === "pass" ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              ) : (
                <XCircle className="h-5 w-5 text-red-400" />
              )}
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-muted-foreground">
              <p><strong className="text-foreground">Caller objective:</strong> {currentStep.callerObjective}</p>
              <pre className="whitespace-pre-wrap rounded-md bg-muted/40 p-3 font-mono text-[11px]">{currentStep.transcript}</pre>
              <p><strong className="text-foreground">Evaluator:</strong> {currentStep.evaluatorCheck}</p>
              <p>{currentStep.technicalExplanation}</p>
              <p className="italic">{currentStep.fdeExplanation}</p>
              {!happyPath && currentStep.failureExplanation && (
                <p className="text-red-400/90">{currentStep.failureExplanation}</p>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {history.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">State transitions</p>
          {history.map((h) => (
            <Card key={h.stepId}>
              <CardContent className="pt-4 grid gap-2 md:grid-cols-2 text-[10px] font-mono">
                <div>
                  <p className="text-muted-foreground mb-1">Before</p>
                  <pre>{JSON.stringify(h.before, null, 2)}</pre>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1">After</p>
                  <pre>{JSON.stringify(h.after, null, 2)}</pre>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
