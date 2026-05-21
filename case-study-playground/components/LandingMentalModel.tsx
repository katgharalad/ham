"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfidenceBadge } from "@/components/ConfidenceBadge";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";

const LOOP = [
  "Agent prompt / config",
  "Scenario generation",
  "Simulated calls",
  "Recording / transcript / traces",
  "Evaluator scoring",
  "Regression dashboard",
  "CI/CD gate",
  "Production monitoring",
  "Failed-call replay",
  "Improved agent",
];

const LEARN = [
  "How voice-agent testing works end-to-end",
  "Sequential multi-call workflow validation",
  "Scenario generation from prompts and configs",
  "Load testing and concurrency bottlenecks",
  "How evaluations are scored (hybrid, not transcript-only)",
  "Observability and trace-based debugging",
  "How to discuss Hamming as an FDE with business depth",
];

export function LandingMentalModel() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <ConfidenceBadge confidence="documented" />
          <span>Public Hamming positioning</span>
        </div>
        <h3 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Hamming AI helps teams test voice agents like production software systems.
        </h3>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          This playground teaches technical system design and Forward Deployed Engineer business framing for all eight
          public case studies. Architecture details are labeled as documented, inferred, industry pattern, or FDE
          assumption — not private Hamming internals.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Core quality loop</CardTitle>
          <CardDescription>Closed-loop reliability — Shadow Mode for voice (public metaphor)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-2">
            {LOOP.map((step, i) => (
              <motion.div
                key={step}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-2"
              >
                <span className="rounded-md border border-border bg-muted/50 px-2 py-1 text-xs">{step}</span>
                {i < LOOP.length - 1 && <ArrowRight className="h-3 w-3 text-muted-foreground" />}
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">System diagram (inferred platform)</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="overflow-x-auto rounded-lg border border-border bg-muted/30 p-4 text-[10px] leading-relaxed font-mono text-muted-foreground">
{`┌─────────────┐     ┌──────────────────┐     ┌─────────────┐
│ Agent Config│────▶│ Scenario Generator│────▶│ Scenario DB │
└─────────────┘     └──────────────────┘     └──────┬──────┘
                                                    │
                    ┌──────────────────┐            ▼
                    │ Test Orchestrator│◀─── Job Queue
                    └────────┬─────────┘
                             │
              ┌──────────────┼──────────────┐
              ▼              ▼              ▼
        ┌──────────┐  ┌────────────┐  ┌──────────┐
        │ Transport│  │ Voice Agent│  │ Tool/API │
        │ SIP/WebRTC│  │ under test │  │  layer   │
        └────┬─────┘  └─────┬──────┘  └────┬─────┘
             │              │              │
             └──────────────┼──────────────┘
                            ▼
                    ┌───────────────┐
                    │ Artifact Store│ audio · transcript · trace
                    └───────┬───────┘
                            ▼
                    ┌───────────────┐     ┌────────────┐
                    │   Evaluator   │────▶│ Dashboard  │
                    └───────┬───────┘     └─────┬──────┘
                            │                   │
                            ▼                   ▼
                    ┌───────────────┐     ┌────────────┐
                    │  CI/CD Gate   │     │ Production │
                    └───────────────┘     │  Monitor   │
                                          └─────┬──────┘
                                                ▼
                                          Production Replay`}
            </pre>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <ConfidenceBadge confidence="inferred" />
              <span>Reasonable platform shape from public product pillars + industry patterns</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">What you will learn</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {LEARN.map((item) => (
                <li key={item} className="flex gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-5 text-sm text-muted-foreground">
          <strong className="text-foreground">How to use:</strong> Start with Voice Agent Fundamentals if you are new to
          SIP/STT/TTS. Explore all eight cases in Case Study Explorer. Use interactive playgrounds to build intuition,
          then Interview Prep and Patterns before your FDE conversation.
        </CardContent>
      </Card>
    </div>
  );
}
