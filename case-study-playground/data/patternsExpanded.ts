import type { ExpandedPattern } from "@/lib/types";

type PatternSeed = Omit<
  ExpandedPattern,
  "antiPatterns" | "interviewQuestions" | "systemDesignNotes" | "deepDive"
> &
  Partial<
    Pick<
      ExpandedPattern,
      "antiPatterns" | "interviewQuestions" | "systemDesignNotes" | "deepDive"
    >
  >;

function pattern(seed: PatternSeed): ExpandedPattern {
  return {
    ...seed,
    antiPatterns: seed.antiPatterns ?? [
      `Treating ${seed.name.toLowerCase()} as a demo-only feature instead of production infrastructure.`,
      "Shipping without a clear owner, metric, and rollback path.",
    ],
    interviewQuestions: seed.interviewQuestions ?? [
      `How would you design ${seed.name.toLowerCase()} from scratch?`,
      `What metric proves ${seed.name.toLowerCase()} is working?`,
      "What failure mode would you test first?",
    ],
    systemDesignNotes: seed.systemDesignNotes ?? [
      "Represent the pattern as a versioned resource with explicit inputs, outputs, ownership, and trace IDs.",
      "Connect product UI, backend jobs, artifact storage, evaluator results, and observability in one flow.",
    ],
    deepDive: seed.deepDive ?? {
      whenToUse:
        "Use when the customer needs repeatable evidence that a voice-agent behavior works under realistic conditions.",
      whenNotToUse:
        "Do not overbuild it for a one-off demo before the core workflow and success metric are clear.",
      failureStories: [
        "A call sounded successful but the backend state was wrong.",
        "A production issue was fixed once, then returned because it never became a regression test.",
      ],
      metricsToCite: ["Task success rate", "p95 latency", "Regression escape rate"],
    },
  };
}

export const EXPANDED_PATTERNS: ExpandedPattern[] = [
  pattern({
    id: "auto-scenario-generation",
    name: "Auto Scenario Generation",
    category: "simulation",
    usedIn: ["All cases", "Basata", "Bland Labs"],
    technical:
      "Agent prompts, configs, tool schemas, and production failures become scenario suites with personas, edge cases, pass criteria, and evaluator rubrics.",
    business:
      "Removes the manual bottleneck of writing hundreds of test scripts and accelerates customer-specific deployments.",
    implementationHints: ["Prompt/config parser", "Intent and slot extraction", "Rubric generator", "Versioned scenario store"],
    confidence: "documented",
    websiteFeature: "Auto-generated scenarios",
    relatedModuleIds: ["company-product", "backend", "fde-business"],
    caseStudyIds: ["basata", "bland-labs"],
    antiPatterns: [
      "Generating only happy paths because they are easy to pass.",
      "Creating scenarios without expected outcomes or backend post-conditions.",
      "Letting generated suites grow without tags, ownership, or pruning.",
    ],
    interviewQuestions: [
      "How would you generate test scenarios from an agent prompt?",
      "How do you avoid combinatorial explosion?",
      "How do you decide whether a generated scenario is valid?",
    ],
    systemDesignNotes: [
      "Model generation as a pipeline: ingest config, extract intents, expand personas/edges, attach rubric, store versioned suite.",
      "Keep a human-review loop so FDEs can approve generated scenarios before they gate releases.",
    ],
  }),
  pattern({
    id: "character-persona-library",
    name: "Character and Persona Library",
    category: "simulation",
    usedIn: ["Podium", "Grove AI", "Smith.ai"],
    technical:
      "Synthetic callers vary language, accent, speaking rate, emotion, age, interruption rate, background noise, and goal.",
    business:
      "Prevents fragile demo-only agents by testing callers who resemble production users.",
    implementationHints: ["Persona schema", "Voice/accent catalog", "Environment params", "Sampling strategy"],
    confidence: "documented",
    websiteFeature: "We mimic your customers",
    relatedModuleIds: ["voice-ai", "fde-business"],
    caseStudyIds: ["podium", "grove-ai"],
    antiPatterns: [
      "Using one calm caller persona for every test.",
      "Ignoring elderly callers, angry callers, accents, and long silences.",
    ],
    interviewQuestions: [
      "How would you represent a caller persona in data?",
      "How do you choose which personas matter for a customer?",
    ],
    systemDesignNotes: [
      "Attach persona parameters to every scenario and propagate them into call workers and evaluator context.",
    ],
  }),
  pattern({
    id: "multilingual-accent-matrix",
    name: "Multilingual and Accent Matrix",
    category: "simulation",
    usedIn: ["Podium", "Bland Labs"],
    technical:
      "Scenario runs are segmented by language, accent, region, STT provider behavior, and expected workflow outcome.",
    business:
      "Gives enterprise buyers confidence that agent quality generalizes across real customer populations.",
    implementationHints: ["Language tags", "Accent metadata", "Segmented dashboards", "STT drift tracking"],
    confidence: "documented",
    websiteFeature: "Test in 65+ languages and regional accents",
    relatedModuleIds: ["voice-ai", "backend"],
    caseStudyIds: ["podium", "bland-labs"],
  }),
  pattern({
    id: "dtmf-ivr-emulation",
    name: "DTMF and IVR Emulation",
    category: "simulation",
    usedIn: ["Enterprise support", "AI receptionists"],
    technical:
      "Test callers send keypad tones, navigate IVR menus, and verify transfer or routing outcomes in legacy phone systems.",
    business:
      "Lets enterprises test real call paths without human callers repeatedly walking through phone menus.",
    implementationHints: ["IVR state machine", "DTMF sender", "Prompt detector", "Route assertion"],
    confidence: "documented",
    websiteFeature: "DTMF & IVR emulation",
    relatedModuleIds: ["voice-ai", "backend"],
    caseStudyIds: ["smith-ai"],
  }),
  pattern({
    id: "red-teaming-suite",
    name: "Red-Teaming Suite",
    category: "simulation",
    usedIn: ["Healthcare", "Enterprise support", "Voice platforms"],
    technical:
      "Curated safety tests exercise prompt injection, jailbreaks, PII disclosure, policy bypasses, and adversarial caller behavior.",
    business:
      "Catches vulnerabilities before malicious or confused callers trigger them in production.",
    implementationHints: ["Attack template library", "Safety rubric", "PII detector", "Escalation rules"],
    confidence: "documented",
    websiteFeature: "Red-teaming suite",
    relatedModuleIds: ["company-product", "evals-observability"],
    caseStudyIds: ["grove-ai", "bland-labs"],
    antiPatterns: [
      "Treating red-team cases as separate from regression coverage.",
      "Running jailbreak prompts but ignoring audio/phone-specific attack paths.",
    ],
  }),
  pattern({
    id: "load-concurrency",
    name: "Load and Concurrency Testing",
    category: "simulation",
    usedIn: ["Podium", "Maven AGI"],
    technical:
      "Parallel call workers simulate traffic spikes while tracking p95 latency, drop rate, tool failures, and evaluator backlog.",
    business:
      "Proves readiness before campaigns, launches, or Monday morning support surges.",
    implementationHints: ["Worker autoscaling", "Tenant quotas", "Provider rate limits", "Sampled eval under load"],
    confidence: "documented",
    websiteFeature: "1,000+ calls per minute",
    relatedModuleIds: ["backend", "system-design"],
    caseStudyIds: ["podium", "maven-agi"],
  }),
  pattern({
    id: "stateful-multi-call",
    name: "Stateful Multi-Call Testing",
    category: "simulation",
    usedIn: ["Mia Labs", "Maven AGI"],
    technical:
      "A scenario runner maintains shared state across multiple calls and asserts backend state after each step.",
    business:
      "Validates full business workflows such as book, verify, reschedule, and cancel.",
    implementationHints: ["Shared scenario context", "State snapshots", "Backend assertions", "Fixture cleanup"],
    confidence: "industry-pattern",
    relatedModuleIds: ["backend", "system-design", "fde-business"],
    caseStudyIds: ["mia-labs", "maven-agi"],
    antiPatterns: [
      "Resetting test state between calls.",
      "Accepting transcript success without checking the backend.",
    ],
  }),
  pattern({
    id: "config-driven-scenarios",
    name: "Config-Driven Scenario Generation",
    category: "simulation",
    usedIn: ["Basata"],
    technical:
      "Customer-specific YAML, API definitions, tool schemas, and policies compile into scenario suites.",
    business:
      "Scales QA across many healthcare deployments without writing scripts by hand.",
    implementationHints: ["Schema validation", "Template expansion", "Versioned config snapshots", "Generated rubrics"],
    confidence: "inferred",
    relatedModuleIds: ["backend", "fde-business"],
    caseStudyIds: ["basata"],
  }),
  pattern({
    id: "audio-native-eval",
    name: "Audio-Native Evaluation",
    category: "evaluation",
    usedIn: ["All voice cases", "Grove AI", "NextDimensionAI"],
    technical:
      "Evaluators inspect audio signals such as latency, pauses, interruptions, tone, frustration, and voice quality in addition to transcript content.",
    business:
      "Catches experience failures that transcript-only review misses.",
    implementationHints: ["Audio feature extraction", "Timestamped evidence", "Prosody/tone model", "Transcript-audio join"],
    confidence: "documented",
    websiteFeature: "Audio-native evals",
    relatedModuleIds: ["evals-observability", "frontend"],
    caseStudyIds: ["grove-ai", "nextdimensionai"],
  }),
  pattern({
    id: "two-step-llm-judge",
    name: "Two-Step LLM Judge",
    category: "evaluation",
    usedIn: ["All cases"],
    technical:
      "An extractor produces structured evidence; a judge scores criteria using that evidence and the rubric.",
    business:
      "Improves trust in automated scoring and supports Hamming's public human-agreement claims.",
    implementationHints: ["Evidence extraction", "Rubric scoring", "Calibration set", "Evaluator versioning"],
    confidence: "documented",
    websiteFeature: "95-96% agreement with human evaluators",
    relatedModuleIds: ["evals-observability"],
    caseStudyIds: ["grove-ai", "bland-labs"],
  }),
  pattern({
    id: "outcome-based-eval",
    name: "Outcome-Based Evaluation",
    category: "evaluation",
    usedIn: ["All cases"],
    technical:
      "Score task completion and business outcome rather than exact wording or turn-by-turn script matching.",
    business:
      "Aligns quality measurement with what customers actually care about: booked, resolved, escalated, enrolled, or compliant.",
    implementationHints: ["Goal rubric", "Tool post-conditions", "Outcome fields", "Flexible transcript judge"],
    confidence: "documented",
    websiteFeature: "Evaluates whether the goal was achieved",
    relatedModuleIds: ["evals-observability", "fde-business"],
    caseStudyIds: ["mia-labs", "basata", "grove-ai"],
  }),
  pattern({
    id: "deterministic-state-assertions",
    name: "Deterministic State Assertions",
    category: "evaluation",
    usedIn: ["Mia Labs", "Basata", "Maven AGI"],
    technical:
      "Check backend state, required fields, tool outputs, schemas, and policy rules without relying on LLM judgment.",
    business:
      "Makes CI/CD gates stable enough for engineering teams to trust.",
    implementationHints: ["API post-condition checks", "JSON schema validation", "Idempotent fixtures", "State diffs"],
    confidence: "industry-pattern",
    relatedModuleIds: ["backend", "evals-observability"],
    caseStudyIds: ["mia-labs", "basata", "maven-agi"],
  }),
  pattern({
    id: "custom-metrics",
    name: "Custom Metrics",
    category: "evaluation",
    usedIn: ["Enterprise", "Healthcare", "Support"],
    technical:
      "Customer-specific rubrics encode required disclosures, escalation behavior, tone, field collection, and domain outcomes.",
    business:
      "Turns discovery into measurable deployment criteria.",
    implementationHints: ["Metric schema", "Rubric editor", "Test examples", "Versioned thresholds"],
    confidence: "documented",
    websiteFeature: "Custom metrics",
    relatedModuleIds: ["evals-observability", "fde-business"],
    caseStudyIds: ["grove-ai", "basata"],
  }),
  pattern({
    id: "human-override-calibration",
    name: "Human Override Calibration",
    category: "evaluation",
    usedIn: ["All cases"],
    technical:
      "Human corrections to AI scores feed calibration data, rubric improvements, and evaluator versioning.",
    business:
      "Builds customer trust by letting teams align automated scoring to their definition of quality.",
    implementationHints: ["Override UI", "Reason capture", "Calibration dataset", "Judge regression tests"],
    confidence: "documented",
    websiteFeature: "Override AI scores",
    relatedModuleIds: ["evals-observability", "frontend"],
    caseStudyIds: ["grove-ai", "bland-labs"],
  }),
  pattern({
    id: "monologue-turn-taking",
    name: "Turn-Taking and Monologue Detection",
    category: "evaluation",
    usedIn: ["Support", "Healthcare", "Coaching"],
    technical:
      "Measure whether the agent speaks too long, interrupts, fails to yield, or repeats itself.",
    business:
      "Improves perceived naturalness and reduces caller frustration.",
    implementationHints: ["Talk/listen ratio", "Long-agent-turn detector", "Barge-in events", "Repetition detector"],
    confidence: "documented",
    websiteFeature: "turn-taking latency and monologue detection",
    relatedModuleIds: ["voice-ai", "evals-observability"],
    caseStudyIds: ["podium", "grove-ai"],
  }),
  pattern({
    id: "compliance-eval",
    name: "Compliance-Aware Evaluation",
    category: "evaluation",
    usedIn: ["Grove AI", "Basata", "Synthpop", "NextDimensionAI"],
    technical:
      "Evaluators check prohibited claims, required disclaimers, PII handling, escalation rules, and audit evidence.",
    business:
      "Reduces healthcare, banking, and support regulatory risk.",
    implementationHints: ["Rule engine", "LLM judge for semantic policy", "Audit bundle", "PHI-safe storage"],
    confidence: "documented",
    relatedModuleIds: ["evals-observability", "fde-business"],
    caseStudyIds: ["grove-ai", "basata", "synthpop", "nextdimensionai"],
  }),
  pattern({
    id: "production-replay",
    name: "Production Call Replay",
    category: "monitoring",
    usedIn: ["All cases", "NextDimensionAI"],
    technical:
      "Failed real calls convert into replayable scenarios with caller audio, ASR text, timing, expected intent, and rubric.",
    business:
      "Turns every production issue into permanent regression coverage.",
    implementationHints: ["Replay importer", "PII redaction", "Scenario normalizer", "Version comparison"],
    confidence: "documented",
    websiteFeature: "One-click prod -> test",
    relatedModuleIds: ["company-product", "system-design"],
    caseStudyIds: ["nextdimensionai", "grove-ai"],
  }),
  pattern({
    id: "heartbeats-golden-set",
    name: "Heartbeats and Golden Sets",
    category: "monitoring",
    usedIn: ["Enterprise", "NextDimensionAI"],
    technical:
      "A scheduler periodically replays trusted scenarios to detect drift, outages, or prompt regressions.",
    business:
      "Finds failures before customers do and supports SLA-style monitoring.",
    implementationHints: ["Golden set selection", "Scheduler", "Baseline comparator", "Alert dedupe"],
    confidence: "documented",
    relatedModuleIds: ["evals-observability", "system-design"],
    caseStudyIds: ["nextdimensionai", "maven-agi"],
  }),
  pattern({
    id: "real-time-prod-scoring",
    name: "Real-Time Production Scoring",
    category: "monitoring",
    usedIn: ["Grove AI", "Support", "Healthcare"],
    technical:
      "Production calls are scored during or soon after completion to flag cases that require review.",
    business:
      "Reduces manual review burden and shortens time to detect quality issues.",
    implementationHints: ["Inline safety checks", "Post-call batch judge", "Review queue", "Severity routing"],
    confidence: "documented",
    websiteFeature: "Real-time production scoring",
    relatedModuleIds: ["evals-observability", "frontend"],
    caseStudyIds: ["grove-ai"],
  }),
  pattern({
    id: "drift-detection",
    name: "Behavioral and Provider Drift Detection",
    category: "monitoring",
    usedIn: ["All production monitoring cases"],
    technical:
      "Track changes in STT, LLM, TTS, latency, compliance, and outcome metrics across time and versions.",
    business:
      "Catches silent vendor updates and prompt regressions before they become customer incidents.",
    implementationHints: ["Rolling baselines", "Metric distribution compare", "Version labels", "Alert thresholds"],
    confidence: "documented",
    relatedModuleIds: ["evals-observability", "backend"],
    caseStudyIds: ["nextdimensionai", "podium"],
  }),
  pattern({
    id: "trace-linked-evals",
    name: "Trace-Linked Evaluations",
    category: "monitoring",
    usedIn: ["NextDimensionAI", "Maven AGI"],
    technical:
      "Every evaluator failure links to spans, tool logs, audio timestamps, and backend state evidence.",
    business:
      "Shortens time to reproduce and resolve failures.",
    implementationHints: ["trace_id on eval result", "Span attributes", "Evidence timestamps", "Dashboard deep links"],
    confidence: "industry-pattern",
    relatedModuleIds: ["frontend", "evals-observability"],
    caseStudyIds: ["nextdimensionai"],
  }),
  pattern({
    id: "rbac-isolation",
    name: "RBAC and Contractor Isolation",
    category: "enterprise",
    usedIn: ["Healthcare", "Enterprise"],
    technical:
      "Role and permission checks restrict production artifacts, PHI, overrides, exports, and admin operations.",
    business:
      "Lets cross-functional teams collaborate without exposing sensitive data unnecessarily.",
    implementationHints: ["Role matrix", "Permission tuples", "Server-side authz", "Locked-state UI"],
    confidence: "documented",
    websiteFeature: "RBAC ensures contractors only access testing environments",
    relatedModuleIds: ["frontend", "backend", "fde-business"],
    caseStudyIds: ["grove-ai", "basata"],
  }),
  pattern({
    id: "single-tenant-kms",
    name: "Single-Tenant and Customer-Managed Keys",
    category: "enterprise",
    usedIn: ["Healthcare", "Banks", "Enterprise"],
    technical:
      "High-sensitivity customers can require isolated infrastructure, data residency, and customer-controlled encryption keys.",
    business:
      "Unlocks enterprise deployments that would fail central security review otherwise.",
    implementationHints: ["Tenant namespace", "Dedicated DB/bucket", "KMS envelope encryption", "Residency routing"],
    confidence: "documented",
    websiteFeature: "single-tenant architecture; customer-managed encryption keys",
    relatedModuleIds: ["backend", "fde-business"],
    caseStudyIds: ["grove-ai", "basata"],
  }),
  pattern({
    id: "audit-siem",
    name: "Audit Logs and SIEM Export",
    category: "enterprise",
    usedIn: ["Compliance", "Security"],
    technical:
      "Privileged actions, artifact access, exports, overrides, and policy changes emit immutable audit events.",
    business:
      "Gives security teams visibility and evidence for compliance reviews.",
    implementationHints: ["Audit event schema", "Signed webhooks", "Retention policy", "SIEM delivery log"],
    confidence: "documented",
    websiteFeature: "Audit logs exportable to SIEM via webhooks",
    relatedModuleIds: ["backend", "fde-business"],
    caseStudyIds: ["grove-ai"],
  }),
  pattern({
    id: "detailed-reports",
    name: "Detailed PDF and Stakeholder Reports",
    category: "enterprise",
    usedIn: ["QA", "Compliance", "Executives"],
    technical:
      "Reports package run results, metric deltas, representative failures, compliance evidence, and artifact links.",
    business:
      "Enables QA signoff, compliance review, and executive proof-of-value.",
    implementationHints: ["Report template", "Metric snapshot", "Evidence appendix", "Share permissions"],
    confidence: "documented",
    websiteFeature: "Detailed reports",
    relatedModuleIds: ["frontend", "fde-business"],
    caseStudyIds: ["grove-ai", "bland-labs"],
  }),
  pattern({
    id: "agent-import",
    name: "Agent Import and Runtime Integrations",
    category: "integration",
    usedIn: ["All cases", "Voice platforms"],
    technical:
      "Connect to Vapi, Retell, ElevenLabs, LiveKit, Pipecat, Hopper, SIP dial-in, or API paths.",
    business:
      "Reduces switching cost and lets Hamming test the stack customers already run.",
    implementationHints: ["Adapter interface", "Credential flow", "Health checks", "Capability detection"],
    confidence: "documented",
    websiteFeature: "One-click import for LiveKit, Pipecat, ElevenLabs, Retell, Vapi, and Hopper",
    relatedModuleIds: ["company-product", "backend"],
    caseStudyIds: ["bland-labs", "podium"],
  }),
  pattern({
    id: "sip-webrtc-fidelity",
    name: "SIP and WebRTC Test-Path Fidelity",
    category: "integration",
    usedIn: ["Podium", "Mia Labs", "Voice platforms"],
    technical:
      "Choose whether to test through production phone/SIP paths, WebRTC rooms, native SDK integration, or faster API mocks.",
    business:
      "Balances speed of testing with confidence that production-like failures are covered.",
    implementationHints: ["Transport adapters", "Fidelity mode flag", "Path-specific metrics", "Fallback API mode"],
    confidence: "documented",
    websiteFeature: "Dial your SIP number or connect straight to LiveKit / Pipecat",
    relatedModuleIds: ["voice-ai", "backend"],
    caseStudyIds: ["podium", "mia-labs"],
  }),
  pattern({
    id: "rest-api-webhooks",
    name: "REST API and Webhooks",
    category: "integration",
    usedIn: ["Basata", "Maven AGI", "Platform teams"],
    technical:
      "Programmatic endpoints create scenarios, trigger runs, fetch results, and deliver signed lifecycle events.",
    business:
      "Makes Hamming fit into customer engineering workflows instead of forcing manual UI operation.",
    implementationHints: ["Run lifecycle API", "Signed webhook", "Idempotency key", "Delivery attempt log"],
    confidence: "documented",
    websiteFeature: "REST APIs for everything; webhooks",
    relatedModuleIds: ["backend", "company-product"],
    caseStudyIds: ["basata", "maven-agi"],
  }),
  pattern({
    id: "cicd-gates",
    name: "CI/CD Release Gates",
    category: "integration",
    usedIn: ["Maven AGI", "Bland Labs", "Enterprise teams"],
    technical:
      "Prompt, tool, or model changes trigger regression suites; failing critical metrics blocks deploy.",
    business:
      "Prevents bad agent versions from reaching customers while preserving deploy velocity.",
    implementationHints: ["GitHub Action", "Webhook callback", "Baseline diff", "Required checks"],
    confidence: "documented",
    websiteFeature: "Run tests on every deploy; GitHub Actions; Jenkins",
    relatedModuleIds: ["backend", "system-design"],
    caseStudyIds: ["bland-labs", "maven-agi"],
  }),
  pattern({
    id: "otel-ingestion",
    name: "OpenTelemetry Ingestion",
    category: "integration",
    usedIn: ["NextDimensionAI", "Enterprise observability"],
    technical:
      "Ingest OTel traces, spans, and logs to correlate test failures with production agent internals.",
    business:
      "Works with existing observability stacks and reduces debugging time.",
    implementationHints: ["OTel collector", "Trace correlation", "Span attributes", "Tail sampling"],
    confidence: "documented",
    websiteFeature: "OpenTelemetry-native ingestion",
    relatedModuleIds: ["evals-observability", "backend"],
    caseStudyIds: ["nextdimensionai"],
  }),
  pattern({
    id: "sampled-batch-eval",
    name: "Sampled and Batch Evaluation",
    category: "integration",
    usedIn: ["Load testing", "Production monitoring"],
    technical:
      "Under heavy load, evaluate all critical checks but sample or batch expensive semantic/audio judges.",
    business:
      "Controls cost while still detecting systemic quality regressions.",
    implementationHints: ["Sampling policy", "Priority queue", "Critical inline rules", "Batch evaluator workers"],
    confidence: "industry-pattern",
    relatedModuleIds: ["backend", "evals-observability"],
    caseStudyIds: ["podium", "nextdimensionai"],
  }),
  pattern({
    id: "debugger-ui",
    name: "Call Debugger UI",
    category: "integration",
    usedIn: ["Product engineering", "FDE deployments"],
    technical:
      "A time-synced UI joins waveform, transcript, trace spans, tool calls, eval rationale, and backend state.",
    business:
      "Makes failures understandable for engineers, QA, compliance, and customer stakeholders.",
    implementationHints: ["Timeline lanes", "Virtualized transcript", "Audio seek sync", "Failure side panel"],
    confidence: "inferred",
    relatedModuleIds: ["frontend", "evals-observability"],
    caseStudyIds: ["nextdimensionai", "grove-ai"],
  }),
];

export const PATTERN_CATEGORIES = [
  "all",
  "simulation",
  "evaluation",
  "monitoring",
  "enterprise",
  "integration",
] as const;

export type PatternCategoryFilter = (typeof PATTERN_CATEGORIES)[number];

export function getPatternsByCategory(category: PatternCategoryFilter): ExpandedPattern[] {
  if (category === "all") return EXPANDED_PATTERNS;
  return EXPANDED_PATTERNS.filter((patternItem) => patternItem.category === category);
}
