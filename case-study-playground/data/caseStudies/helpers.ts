import type { CaseStudy, SourceConfidence } from "@/lib/types";

export type WorkflowStep = CaseStudy["technicalWorkflow"]["steps"][number];

export type WorkflowStepInput = {
  id: string;
  title: string;
  beginnerExplanation: string;
  technicalExplanation: string;
  systemDesignView?: string;
  fdeExplanation?: string;
  input?: string;
  output?: string;
  stateChange?: string;
  possibleFailures: string[];
};

/** Build a fully-typed technical workflow step with all explanation tiers. */
export function workflowStep(input: WorkflowStepInput): WorkflowStep {
  return input;
}

/** Convenience for documentedFacts entries. */
export function fact(
  text: string,
  confidence: SourceConfidence,
): { text: string; confidence: SourceConfidence } {
  return { text, confidence };
}

/** Standard Hamming pipeline step IDs reused across case studies. */
export const PIPELINE = {
  ingest: "ingest-config",
  scenarios: "scenario-generation",
  execute: "call-execution",
  traces: "trace-ingestion",
  evaluate: "evaluation-scoring",
  gate: "ci-regression-gate",
  monitor: "production-monitoring",
} as const;
