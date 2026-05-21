import type { PrepModule, SystemDesignPrompt } from "@/lib/types";

export const systemDesignModule: PrepModule = {
  id: "system-design",
  title: "System Design",
  description:
    "Hamming-specific system-design prompts with the exact scaffolds to practice for 45-minute interviews.",
  topics: [
    {
      id: "how-to-answer-system-design",
      title: "How to structure a Hamming system-design answer",
      confidence: "fde-assumption",
      tags: ["system-design", "framework"],
      beginner:
        "Start with requirements, then draw the flow, then discuss failure modes.",
      technical:
        "Use: requirements, scale, APIs, data model, control plane, data plane, workers, storage, evals, observability, security, tradeoffs, rollout.",
      interviewAnswer:
        "I would open by clarifying the workflow and success metric, then split control plane from realtime call execution, then layer in evaluation, artifacts, tracing, and release gates.",
      fdeAngle:
        "Always tie architecture decisions back to customer risk: launch safety, compliance, latency, or debug time.",
      followUps: ["What would you build first?", "What metric proves it works?"],
      relatedPatternIds: ["observability-first", "cicd-gates"],
    },
  ],
};

export const SYSTEM_DESIGN_PROMPTS: SystemDesignPrompt[] = [
  {
    id: "design-10k-load-runner",
    title: "Design the 10K-parallel-call load-test runner",
    prompt:
      "A customer pastes their voice agent's SIP number and a test specification: run 200 scenarios with 50 parallel calls each in five languages. Hamming must spin up 10,000 simulated callers and produce per-call pass/fail with traces.",
    requirements: [
      "Support SIP and WebRTC/LiveKit-style paths",
      "Enforce per-customer and provider rate limits",
      "Persist audio, transcript, traces, and eval results",
      "Aggregate results into reports and CI/CD status",
      "Handle retries without duplicate side effects"
    ],
    scaffold: [
      "API gateway creates durable test_run and validates quota.",
      "Orchestrator starts a parent workflow for the suite and child workflows for calls.",
      "Job queue buffers call jobs by tenant, language, and scenario priority.",
      "Call workers dial SIP or join WebRTC rooms, run simulated caller behavior, and emit trace spans.",
      "Artifact pipeline stores audio in object storage, metadata in Postgres, and traces in OTel backend.",
      "Evaluator workers score results post-call or sampled under high load.",
      "Aggregator computes pass rate, p95 latency, failure clusters, and webhook/CI status.",
      "Autoscaling reacts to queue depth; circuit breakers protect providers and customer agents."
    ],
    tradeoffs: [
      "Real-time eval gives fast signal but increases queue pressure.",
      "SIP path has higher fidelity but more telephony failure modes.",
      "Full Cartesian language/persona coverage can be too expensive."
    ],
    hammingMapping:
      "Maps to public 1,000+ calls/minute, load testing, language/accent variation, and Podium-style enterprise readiness.",
    confidence: "inferred",
  },
  {
    id: "design-production-replay",
    title: "Design production call replay",
    prompt:
      "A customer's production agent had a failed call yesterday. They click convert to test case. What happens, and how does the test run against a new agent version?",
    requirements: [
      "Preserve enough caller behavior to reproduce the issue",
      "Redact or control sensitive data",
      "Attach expected outcomes and rubric",
      "Compare old and new behavior",
      "Promote useful replays into regression suites"
    ],
    scaffold: [
      "Fetch production artifacts: audio, transcript, tool events, traces, metadata.",
      "Run redaction and tenant policy checks.",
      "Extract caller goal, environment, failure category, required fields, and expected outcome.",
      "Create replay scenario with source link and rubric version.",
      "Run replay through the same agent path or an equivalent high-fidelity test path.",
      "Compare eval result, transcript, tool calls, latency, and backend state.",
      "If useful, add to golden/regression suite and CI gate."
    ],
    tradeoffs: [
      "Original audio playback is high fidelity but can be privacy-sensitive.",
      "Re-synthesized caller is safer but may lose timing/accent fidelity.",
      "One replay can overfit; cluster similar failures when possible."
    ],
    hammingMapping:
      "Directly maps to Hamming's public one-click prod-to-test and Shadow Mode narrative.",
    confidence: "documented",
  },
  {
    id: "design-heartbeats",
    title: "Design heartbeats and drift detection",
    prompt:
      "Every five minutes, Hamming replays a golden set of 50 calls against each customer's production agent. If pass rate drops by 10%, alert.",
    requirements: [
      "Schedule safely across tenants",
      "Use representative golden sets",
      "Detect metric and behavioral drift",
      "Avoid alert fatigue",
      "Link alerts to traces and replay artifacts"
    ],
    scaffold: [
      "Scheduler selects due tenant golden sets.",
      "Orchestrator fans out small call batches with tenant concurrency caps.",
      "Evaluator scores outcome, latency, compliance, and audio metrics.",
      "Baseline service compares current run to rolling historical distribution.",
      "Alert state machine de-dupes incidents and routes Slack/email/webhook.",
      "Dashboard deep-link shows failing calls, traces, and metric deltas."
    ],
    tradeoffs: [
      "Too frequent heartbeats cost more but catch drift faster.",
      "Small golden sets are cheap but can miss long-tail failures.",
      "Static thresholds are simple but adaptive baselines reduce noise."
    ],
    hammingMapping:
      "Maps to public heartbeats, regression detection, and post-deployment monitoring claims.",
    confidence: "documented",
  },
  {
    id: "design-llm-judge",
    title: "Design an LLM-as-judge pipeline with high human agreement",
    prompt:
      "Design the evaluator that scores whether a voice call succeeded, including compliance, task success, latency, and tone.",
    requirements: [
      "Handle nondeterministic conversations",
      "Use audio and transcript evidence",
      "Support customer-specific rubrics",
      "Calibrate against human labels",
      "Produce explainable results"
    ],
    scaffold: [
      "Ingest transcript, audio metrics, tool events, backend state, and rubric.",
      "Run deterministic checks first: required fields, API state, latency thresholds, prohibited phrases.",
      "Extractor model produces structured evidence with quotes, timestamps, and tool summaries.",
      "Judge model scores each criterion using only evidence and rubric.",
      "Store criterion scores, rationale, evaluator version, rubric version, and confidence.",
      "Human override UI captures disagreements and feeds calibration set."
    ],
    tradeoffs: [
      "Higher-quality judges cost more but reduce false decisions.",
      "Rules are stable but cannot capture every semantic outcome.",
      "Audio-native models improve quality but add privacy and compute considerations."
    ],
    hammingMapping:
      "Maps to public two-step LLM judge, 95-96% human agreement, custom metrics, and override loop.",
    confidence: "documented",
  },
  {
    id: "design-debug-ui",
    title: "Design the debug a voice call UI",
    prompt:
      "A customer has a failed production call. Design the product experience that helps them understand root cause in 30 seconds.",
    requirements: [
      "Show audio, transcript, trace, tool calls, and eval evidence",
      "Support long calls without freezing",
      "Jump directly to failure moments",
      "Show component latency",
      "Support before/after replay comparison"
    ],
    scaffold: [
      "Header summarizes outcome, failure category, call metadata, and key metrics.",
      "Timeline has synchronized lanes: waveform, transcript, spans, tool calls, eval events.",
      "Clicking an eval failure seeks audio and highlights transcript/tool/span evidence.",
      "Virtualize transcript and lazy-load audio/waveform chunks.",
      "Side panel explains likely root cause and suggested next action.",
      "Compare mode aligns production failure against replay/new version."
    ],
    tradeoffs: [
      "Dense UI helps experts but can overwhelm QA/compliance users.",
      "Client-side waveform is interactive but needs performance care.",
      "Too much evaluator explanation can hide the actual evidence."
    ],
    hammingMapping:
      "Maps to product-engineering work around messy high-dimensional data becoming obvious and actionable.",
    confidence: "inferred",
  },
  {
    id: "design-rbac-single-tenant",
    title: "Design RBAC and single-tenant deployments",
    prompt:
      "Design permissions and deployment isolation for healthcare customers with PHI, contractors, audit logs, and SIEM export.",
    requirements: [
      "Separate test and production artifacts",
      "Restrict PHI access by role",
      "Audit every privileged action",
      "Support SSO and data residency",
      "Optionally deploy single-tenant"
    ],
    scaffold: [
      "Model org, workspace, project, role, permission, resource, and audit_event.",
      "Enforce authz server-side for every artifact/action.",
      "Use scoped object storage paths and tenant IDs in metadata.",
      "Export audit events to SIEM through signed webhooks.",
      "For single-tenant, isolate namespace, database, bucket, and KMS key.",
      "UI reflects locked permissions without leaking hidden data."
    ],
    tradeoffs: [
      "Single-tenant improves isolation but raises operational overhead.",
      "Fine-grained RBAC improves compliance but increases product complexity.",
      "Contractor access must be useful without exposing production PHI."
    ],
    hammingMapping:
      "Maps to public SOC2, HIPAA/BAA, RBAC, SIEM export, single-tenant, and customer-managed key claims.",
    confidence: "documented",
  },
  {
    id: "design-temporal-dialing",
    title: "Design outbound dialing workflows with retries",
    prompt:
      "Design a workflow that runs outbound test calls or campaign-style test calls with retries, compliance windows, and idempotency.",
    requirements: [
      "Dial through provider safely",
      "Respect time windows and opt-out constraints",
      "Retry transient failures",
      "Avoid duplicate calls",
      "Record artifacts and final disposition"
    ],
    scaffold: [
      "Parent workflow owns campaign/run and concurrency cap.",
      "Child workflow owns callee/scenario and attempt state.",
      "Dial activity uses idempotency key: run_id + callee_id + attempt.",
      "Long-running call activity heartbeats while active.",
      "Non-retryable errors include opt-out, compliance stop, invalid number.",
      "Final disposition writes results and triggers evaluator/report."
    ],
    tradeoffs: [
      "Retries improve completion but can annoy real callees if misused.",
      "Workflow sleeps are durable but can create many long-lived executions.",
      "Testing-only dial lists should use synthetic/sandbox data."
    ],
    hammingMapping:
      "Maps to backend infra interview questions around Temporal, outbound calling, and reliability.",
    confidence: "inferred",
  },
  {
    id: "design-latency-monitoring",
    title: "Design p95/p99 latency monitoring across STT/LLM/TTS",
    prompt:
      "Design observability so customers can see whether latency comes from STT, LLM, tools, TTS, or transport.",
    requirements: [
      "Collect component spans",
      "Compute percentiles by customer/provider/region",
      "Alert on regressions",
      "Link metrics to example traces",
      "Support before/after version comparison"
    ],
    scaffold: [
      "Instrument spans for receive audio, STT, LLM, tool, TTS, stream audio, evaluator.",
      "Attach attributes: customer, agent version, model/provider, region, scenario, language.",
      "Aggregate histograms for p50/p95/p99 and error counts.",
      "Tail-sample slow/error traces and link them from alerts.",
      "Dashboard shows heatmap and top offending spans.",
      "Regression comparator shows latency deltas between versions."
    ],
    tradeoffs: [
      "High-cardinality attributes aid debugging but can increase cost.",
      "Tail sampling preserves outliers but may miss normal context.",
      "Inline monitoring must not add latency to the call path."
    ],
    hammingMapping:
      "Maps to public latency benchmarking and component-level breakdown claims.",
    confidence: "documented",
  },
];
