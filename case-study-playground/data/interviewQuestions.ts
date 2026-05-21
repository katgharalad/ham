import type { InterviewQuestion } from "@/lib/types";
import {
  EXPANDED_FLASHCARDS,
  EXPANDED_RED_FLAGS,
  HAMMING_30_SECOND,
} from "./interviewPrep";

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  { id: "sequential-design", question: "How would you design a sequential calling test system?", beginner: "Run several calls in a row where each call depends on what happened before — like book, then verify, then cancel.", technical: "Scenario runner with shared context object, job DAG per step, artifact persistence, backend state assertions between calls, idempotent fixtures, and per-step evaluators.", fdeAngle: "Proves full appointment lifecycle without 30 minutes of manual QA per dealership configuration." },
  { id: "scenario-gen", question: "How would you generate test scenarios from an agent prompt?", beginner: "Read the agent instructions and automatically list realistic callers, goals, and edge cases.", technical: "Parse tools/slots/policies → intent graph → happy paths + combinatorial edge cases → persona templates → rubric generation → versioned YAML suite.", fdeAngle: "Customer paste prompt once; FDE reviews generated suite instead of writing hundreds of scripts by hand." },
  { id: "evaluate-call", question: "How do you evaluate a voice agent call?", beginner: "Check if the caller got what they needed, not just if the words sounded polite.", technical: "Hybrid: deterministic API/state checks, compliance rules, latency metrics, audio-native signals, two-step LLM judge for goal accomplishment.", fdeAngle: "Align eval metrics to contractual outcomes — booked appointment, compliant disclaimer, no escalation miss." },
  { id: "load-test", question: "How would you load test 1,000 concurrent calls?", beginner: "Simulate many callers at once to see what breaks under pressure.", technical: "Orchestrator fans out to worker pool + queue; rate limits per tenant; sampled eval under extreme load; watch p95 latency, drop rate, evaluator backlog.", fdeAngle: "Enterprise buyers need proof before marketing campaigns — not a single demo line." },
  { id: "debug-failed", question: "How would you debug a failed call?", beginner: "Start with the timeline to see which step was slow or wrong.", technical: "Open trace → inspect STT/LLM/tool/TTS spans → compare transcript vs audio-native eval → verify backend state → replay with same scenario.", fdeAngle: "Bring customer a hypothesis in 30 minutes: 'tool timeout on scheduling API, not model quality'." },
  { id: "prod-replay", question: "How would production replay work?", beginner: "Save a bad real call and run it again whenever you change the agent.", technical: "Ingest prod audio + metadata + trace; redact PII; normalize to scenario; store in suite; diff results across versions.", fdeAngle: "Every production incident becomes permanent coverage — Tesla Shadow Mode narrative." },
  { id: "voice-vs-chat", question: "Why is voice-agent QA harder than chatbot QA?", beginner: "Voice adds audio, timing, interruptions, and phone network issues.", technical: "Realtime latency, barge-in, ASR errors, prosody, telephony drops, stateful multi-turn with silence — transcript-only eval misses failures.", fdeAngle: "Buyers who only tested chat will be surprised by prod voice failure modes." },
  { id: "flaky-llm", question: "How do you reduce flaky LLM-based tests?", beginner: "Use rules where possible and clear success criteria instead of judging exact wording.", technical: "Outcome rubrics, deterministic checks, multi-run aggregation, temperature control, human override loop, separate compliance rules from style judging.", fdeAngle: "CI gates require stable signals — explain hybrid eval, not 'LLM judges everything'." },
  { id: "compliance-eval", question: "How do you design a compliance evaluator?", beginner: "Automatic checks that the agent said required things and avoided forbidden things.", technical: "Rule engine on transcripts + audio keywords + escalation triggers + audit log bundle; LLM judge only where rules insufficient.", fdeAngle: "Healthcare buyers need exportable evidence for legal/compliance review." },
  { id: "nontechnical-healthcare", question: "How would you explain this to a nontechnical healthcare customer?", beginner: "We automatically call your agent like a patient would and score safety and outcomes before real patients hear mistakes.", technical: "(Keep hidden in interview — use simple analogies: flight simulator, routine lab tests before surgery.)", fdeAngle: "Emphasize patient safety, audit trails, and fewer manual call reviews — not STT acronyms." },
];

export { HAMMING_30_SECOND };

export const RED_FLAGS = EXPANDED_RED_FLAGS;

export const FLASHCARDS = EXPANDED_FLASHCARDS;
