import type { PrepModule } from "@/lib/types";

export const evalsObservabilityModule: PrepModule = {
  id: "evals-observability",
  title: "LLM Evals and Observability",
  description:
    "Deep prep for audio-native evals, two-step judges, goal-oriented scoring, 50+ metrics, OpenTelemetry, traces, heartbeats, drift, and debugging.",
  topics: [
    {
      id: "audio-native-evals",
      title: "Audio-native evals",
      confidence: "documented",
      tags: ["audio", "evals"],
      beginner:
        "Audio-native evals look at what the caller heard, not only the transcript.",
      technical:
        "They can capture latency, interruptions, tone, prosody, pauses, frustration, talk-over, and TTS quality that transcript-only evaluation misses.",
      interviewAnswer:
        "Audio-native evals are a core Hamming distinction. Transcript evaluation can say the words were correct, but audio tells whether the experience was slow, rude, interrupted, or unnatural.",
      fdeAngle:
        "For healthcare and CX, perceived quality often determines trust even when the literal answer was correct.",
      followUps: ["What signals are audio-native?", "How would you store audio safely?"],
      relatedPatternIds: ["audio-native-eval"],
      websiteRef: "Audio-native evals",
    },
    {
      id: "two-step-judge",
      title: "Two-step LLM-as-judge pipeline",
      confidence: "documented",
      tags: ["llm-judge", "evals"],
      beginner:
        "One model extracts evidence; another scores against the rubric.",
      technical:
        "A two-step judge reduces hallucinated rationale by separating evidence extraction from scoring. It can be calibrated against human labels and customer overrides.",
      interviewAnswer:
        "For high agreement, I would not ask one cheap judge for a free-form verdict. I would extract structured evidence first, then judge only against that evidence and a rubric.",
      fdeAngle:
        "This is how you explain why Hamming can be trusted more than ad hoc transcript review.",
      followUps: ["How do you measure agreement?", "What is Cohen's kappa?"],
      relatedPatternIds: ["two-step-llm-judge"],
      websiteRef: "95-96% agreement with human evaluators",
    },
    {
      id: "goal-oriented-scoring",
      title: "Goal-oriented scoring",
      confidence: "documented",
      tags: ["evals", "rubrics"],
      beginner:
        "Score whether the caller's goal was accomplished, not whether exact words matched.",
      technical:
        "Use outcome rubrics, required fields, tool post-conditions, compliance checks, and flexible conversation paths instead of brittle turn-by-turn matching.",
      interviewAnswer:
        "Turn-by-turn matching breaks because conversations take many valid paths. Hamming's product story is goal-oriented: did the caller book, cancel, enroll, resolve, or escalate correctly?",
      fdeAngle:
        "Business buyers care about outcomes, not whether the agent followed a script line by line.",
      followUps: ["When do deterministic checks beat LLM judges?", "How do you define success?"],
      relatedPatternIds: ["outcome-based-eval"],
      websiteRef: "Hamming evaluates whether the goal was achieved",
    },
    {
      id: "fifty-metrics",
      title: "50+ built-in metrics",
      confidence: "documented",
      tags: ["metrics", "dashboard"],
      beginner:
        "Hamming tracks many measurements beyond pass/fail.",
      technical:
        "Public examples include time-to-first-word, turn-taking latency, interruption handling, monologue detection, hallucinations, expected outcomes, and compliance guardrails.",
      interviewAnswer:
        "The metric taxonomy matters because different failures need different owners. Latency points to infra/provider issues, outcome failure points to prompt/tool issues, and compliance failure points to policy.",
      fdeAngle:
        "In discovery, translate customer goals into a small set of top metrics instead of overwhelming them with all 50.",
      followUps: ["Which metrics would you show a CTO?", "Which metrics are compliance-critical?"],
      relatedPatternIds: ["latency-breakdown", "custom-metrics"],
      websiteRef: "50+ built-in metrics",
    },
    {
      id: "component-latency",
      title: "Component-level latency breakdown",
      confidence: "documented",
      tags: ["latency", "traces"],
      beginner:
        "A trace tells whether STT, LLM, TTS, tool, or transport caused the slowdown.",
      technical:
        "Emit spans for audio receive, STT, LLM, tool calls, TTS, stream audio, and evaluator. Use histograms for p50, p95, and p99 by component.",
      interviewAnswer:
        "If p95 latency spikes, I would inspect component spans before blaming the model. The system should show whether the tail is STT endpointing, LLM queueing, tool API latency, TTS backlog, or transport.",
      fdeAngle:
        "This is the fastest way to be useful on a customer escalation.",
      followUps: ["What attributes go on spans?", "How do you alert on tail latency?"],
      relatedPatternIds: ["latency-breakdown", "otel-ingestion"],
      websiteRef: "component-level breakdowns (STT, LLM, TTS)",
    },
    {
      id: "otel-ingestion",
      title: "OpenTelemetry-native observability",
      confidence: "documented",
      tags: ["otel", "observability"],
      beginner:
        "OpenTelemetry is a standard way to send traces, metrics, and logs.",
      technical:
        "Voice-agent spans should propagate trace context across transport, agent runtime, LLM calls, tool APIs, evaluator, and dashboard links.",
      interviewAnswer:
        "OTel-native ingestion is valuable because Hamming should complement, not replace, a customer's observability stack. It links QA failures to traces engineers already understand.",
      fdeAngle:
        "Ask whether the customer emits OTel today and what trace IDs can be joined to production calls.",
      followUps: ["How do you propagate context?", "What is tail sampling?"],
      relatedPatternIds: ["otel-ingestion", "observability-first"],
      websiteRef: "OpenTelemetry-native ingestion",
    },
    {
      id: "heartbeats",
      title: "Heartbeats and golden-set replay",
      confidence: "documented",
      tags: ["monitoring", "drift"],
      beginner:
        "Heartbeats periodically replay a trusted set of calls to catch drift.",
      technical:
        "A scheduler runs representative scenarios against production, compares pass rate and metric distributions to baseline, de-dupes alerts, and links to failing traces.",
      interviewAnswer:
        "Heartbeats turn reliability into a continuous check. Instead of waiting for customers to report drift, the product replays known-good calls and alerts when behavior changes.",
      fdeAngle:
        "This is a strong story for model/vendor drift and silent prompt regressions.",
      followUps: ["How do you choose the golden set?", "How do you avoid alert fatigue?"],
      relatedPatternIds: ["heartbeats-golden-set"],
    },
    {
      id: "production-scoring",
      title: "Real-time production scoring",
      confidence: "documented",
      tags: ["monitoring", "evals"],
      beginner:
        "Production calls can be scored so teams know which ones need review.",
      technical:
        "Real-time or near-real-time scoring should handle sampling, privacy constraints, evaluator latency, and critical safety rules that need immediate alerts.",
      interviewAnswer:
        "I would separate safety-critical rules from expensive holistic judges. Critical compliance checks may run immediately; full scoring can be post-call or sampled depending on cost and SLA.",
      fdeAngle:
        "This helps operations teams review only the calls most likely to need attention.",
      followUps: ["What evals must run inline?", "When is batch safer?"],
      relatedPatternIds: ["real-time-prod-scoring", "sampled-batch-eval"],
      websiteRef: "Real-time production scoring",
    },
    {
      id: "evaluator-flakiness",
      title: "Reducing evaluator flakiness",
      confidence: "industry-pattern",
      tags: ["llm-judge", "ci"],
      beginner:
        "AI judges can be inconsistent, so combine them with stable checks.",
      technical:
        "Use deterministic assertions for tool state and policy; structured rubrics; evidence-first judge; multiple samples for ambiguous criteria; calibration data; customer overrides.",
      interviewAnswer:
        "I would never build a CI gate on a vague free-form judge alone. Use deterministic checks where possible and LLM judges for semantic outcomes that rules cannot capture.",
      fdeAngle:
        "This answers the common buyer objection: 'Will AI grading AI be trustworthy?'",
      followUps: ["What should never be judged by an LLM?", "How do overrides feed back?"],
      relatedPatternIds: ["human-override-calibration", "deterministic-state-assertions"],
    },
    {
      id: "custom-metrics",
      title: "Custom metrics",
      confidence: "documented",
      tags: ["metrics", "enterprise"],
      beginner:
        "Customers can define their own pass/fail criteria.",
      technical:
        "Custom metrics can encode domain-specific compliance scripts, required fields, tone, escalation behavior, or workflow outcomes.",
      interviewAnswer:
        "Built-in metrics get the customer started, but custom metrics make the platform fit each business workflow. A dealership and a clinical trial recruiter do not define success the same way.",
      fdeAngle:
        "Custom metrics are where FDE discovery turns into product configuration.",
      followUps: ["How would you design the custom metric schema?", "How do you validate customer rubrics?"],
      relatedPatternIds: ["custom-metrics"],
      websiteRef: "Custom metrics",
    },
    {
      id: "eval-evidence",
      title: "Evaluator evidence and auditability",
      confidence: "industry-pattern",
      tags: ["compliance", "evidence"],
      beginner:
        "A good eval explains why it passed or failed.",
      technical:
        "Store criterion-level scores, evidence quotes, audio timestamps, trace links, tool-call IDs, rubric version, evaluator version, and any human override.",
      interviewAnswer:
        "I would make eval results explainable by default. Pass/fail without evidence is not enough for compliance, debugging, or customer trust.",
      fdeAngle:
        "This is what lets a compliance officer or QA lead sign off without listening to every call.",
      followUps: ["What metadata goes in an audit trail?", "How do you version rubrics?"],
      relatedPatternIds: ["compliance-eval", "detailed-reports"],
    },
    {
      id: "regression-detection",
      title: "Regression detection after prompt changes",
      confidence: "documented",
      tags: ["regression", "ci"],
      beginner:
        "Small prompt changes can break old flows.",
      technical:
        "Run a baseline suite on old and new versions, compare outcome metrics and failure categories, gate release on critical deltas, and keep per-version reports.",
      interviewAnswer:
        "Voice-agent regression detection should be version-aware. If a prompt improves one flow but breaks cancellations or compliance, the dashboard should show the tradeoff before deploy.",
      fdeAngle:
        "This is the core release-confidence story for enterprise customers.",
      followUps: ["How do you compare nondeterministic runs?", "What threshold blocks deploy?"],
      relatedPatternIds: ["cicd-gates", "outcome-based-eval"],
      websiteRef: "Block bad prompts from reaching production",
    },
  ],
};
