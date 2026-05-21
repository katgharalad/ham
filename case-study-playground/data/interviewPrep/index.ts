import type { Flashcard, PrepModule, PrepTopic } from "@/lib/types";
import { backendModule } from "./backend";
import { behavioralModule } from "./behavioral";
import { companyProductModule } from "./companyProduct";
import { competitorsModule } from "./competitors";
import { evalsObservabilityModule } from "./evalsObservability";
import { fdeBusinessModule } from "./fdeBusiness";
import { frontendModule } from "./frontend";
import { mockDrillsModule } from "./mockDrills";
import { questionsToAskModule } from "./questionsToAsk";
import { SYSTEM_DESIGN_PROMPTS, systemDesignModule } from "./systemDesign";
import { voiceAiModule } from "./voiceAi";

export const PREP_MODULES: PrepModule[] = [
  companyProductModule,
  voiceAiModule,
  backendModule,
  frontendModule,
  systemDesignModule,
  evalsObservabilityModule,
  fdeBusinessModule,
  behavioralModule,
  competitorsModule,
  questionsToAskModule,
  mockDrillsModule,
];

export const ALL_TOPICS: PrepTopic[] = PREP_MODULES.flatMap((module) =>
  module.topics.map((topic) => ({
    ...topic,
    tags: [...(topic.tags ?? []), module.id],
  }))
);

export function searchPrep(query: string): PrepTopic[] {
  const q = query.trim().toLowerCase();
  if (!q) return ALL_TOPICS;
  return ALL_TOPICS.filter((topic) => {
    const haystack = [
      topic.title,
      topic.beginner,
      topic.technical,
      topic.interviewAnswer,
      topic.fdeAngle,
      topic.websiteRef,
      ...(topic.tags ?? []),
      ...(topic.followUps ?? []),
      ...(topic.mistakesToAvoid ?? []),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

export const HAMMING_30_SECOND =
  "Hamming helps companies test AI voice agents before and after deployment. Instead of manually calling agents and checking transcripts, teams generate realistic scenarios, run simulated calls, evaluate task success, compliance, latency, and production failures, then use those results as regression tests or CI/CD release gates.";

export const EXPANDED_RED_FLAGS = [
  "Pretending all architecture details are public Hamming internals.",
  "Calling Hamming a generic LLM eval tool instead of a voice-agent QA platform.",
  "Only discussing transcripts while ignoring audio, latency, barge-in, and TTS.",
  "Ignoring backend/API state when the business outcome depends on a record update.",
  "Saying an LLM judge solves everything without deterministic checks or calibration.",
  "Failing to mention production replay or heartbeats when discussing reliability.",
  "Skipping compliance, RBAC, BAA, audit logs, and PHI constraints for healthcare.",
  "Treating load tests as pure concurrency without evaluator backlog and provider limits.",
  "Using demo-only personas and ignoring accents, noise, interruptions, and silence.",
  "Not translating technical metrics into business outcomes for stakeholders.",
  "Overpromising ROI instead of framing estimates as directional.",
  "Forgetting to ask discovery questions before proposing an implementation.",
];

export const EXPANDED_FLASHCARDS: Flashcard[] = [
  { caseId: "mia-labs", oneLine: "Dealership appointment lifecycle via sequential simulated calls.", technicalPattern: "Stateful multi-call runner + backend DMS assertions", businessPattern: "4-5x faster QA across dealership configurations", metricToMention: "Booking completion + backend state match", interviewInsight: "Sounding polite does not prove an appointment exists." },
  { caseId: "podium", oneLine: "Enterprise load and multilingual/accent stress testing.", technicalPattern: "Concurrent call workers + persona/language matrix", businessPattern: "Reliability before high-volume CX rollout", metricToMention: "p95 latency under load + containment", interviewInsight: "Monday morning traffic is the real acceptance test." },
  { caseId: "grove-ai", oneLine: "Clinical trial recruitment with patient-safety compliance evals.", technicalPattern: "Eligibility rubrics + audit trails + safety checks", businessPattern: "Healthcare trust and regulatory risk reduction", metricToMention: "Compliance violation rate + patient satisfaction", interviewInsight: "Healthcare buyers need evidence, not demos." },
  { caseId: "bland-labs", oneLine: "Voice platform customer accelerating pre-deploy QA.", technicalPattern: "Large scenario suites + CI/CD-style gating", businessPattern: "3x faster deployments and fewer embarrassing launch bugs", metricToMention: "200+ pre-deploy tests; regression escape rate", interviewInsight: "Voice platforms also need QA for their own customers." },
  { caseId: "basata", oneLine: "Programmatic healthcare test generation via API/config.", technicalPattern: "Config/OpenAPI/YAML to scenario compiler", businessPattern: "90 min to 15 min testing workflow", metricToMention: "QA coverage per customer config", interviewInsight: "Scale comes from generation, not manual script writing." },
  { caseId: "synthpop", oneLine: "Agentic healthcare QA with proactive failure discovery.", technicalPattern: "Eval failures feed new scenarios and improvement loops", businessPattern: "Continuous safety improvement without linear QA headcount", metricToMention: "Mean time to add regression after failure", interviewInsight: "Proactive discovery beats reactive tickets." },
  { caseId: "maven-agi", oneLine: "Enterprise state-machine workflows with release gates.", technicalPattern: "FSM validation + deterministic transitions + retries", businessPattern: "Release confidence for support automation", metricToMention: "Regression escape rate + deploy frequency", interviewInsight: "Deterministic state machines complement nondeterministic dialog." },
  { caseId: "nextdimensionai", oneLine: "Daily regression and latency observability for voice reliability.", technicalPattern: "500+ daily tests + trace-based debugging", businessPattern: "99% reliability and 40% latency reduction (public claims)", metricToMention: "p95 latency + failed call rate", interviewInsight: "Traces turn war rooms into targeted debugging." },
  { caseId: "smith-ai", oneLine: "AI receptionists across thousands of client workflows.", technicalPattern: "Appointment, emergency escalation, and tenant-specific scenario suites", businessPattern: "Flawless 24/7 reception quality across many small business clients", metricToMention: "3,500+ clients and escalation accuracy", interviewInsight: "Multi-tenant receptionists require configuration-aware QA." },
  { caseId: "purplefish", oneLine: "High-volume recruiting calls improved by call quality reports.", technicalPattern: "Conversation-quality evals over screening workflows", businessPattern: "More robust, engaging, and fair candidate experience", metricToMention: "Screening quality and candidate engagement", interviewInsight: "Evals can find subtle workflow quality issues, not just hard failures." },
  { caseId: "lilac-labs", oneLine: "Drive-thru voice agents tested for noise, rush hour, and dietary constraints.", technicalPattern: "Noise/accent/order-modification scenario matrix", businessPattern: "Avoid wrong orders and allergy-related risk", metricToMention: "Order accuracy under noise + allergy handling", interviewInsight: "Physical environment makes voice QA harder than chat." },
  { caseId: "cisco-webex", oneLine: "Enterprise distribution and governance angle through Webex-style buyers.", technicalPattern: "Enterprise deployment, monitoring, security, and integration requirements", businessPattern: "Trust layer for customer-experience voice agents", metricToMention: "Governance readiness + monitoring coverage", interviewInsight: "Enterprise buyers need controls as much as features." },
];

export {
  SYSTEM_DESIGN_PROMPTS,
  backendModule,
  behavioralModule,
  companyProductModule,
  competitorsModule,
  evalsObservabilityModule,
  fdeBusinessModule,
  frontendModule,
  mockDrillsModule,
  questionsToAskModule,
  systemDesignModule,
  voiceAiModule,
};
