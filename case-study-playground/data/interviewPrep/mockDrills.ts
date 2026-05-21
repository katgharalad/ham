import type { PrepModule } from "@/lib/types";

export const mockDrillsModule: PrepModule = {
  id: "mock-drills",
  title: "Mock Drills",
  description:
    "Timed drills to practice concise spoken answers, system-design whiteboards, website recall, and FDE discovery in interview conditions.",
  topics: [
    {
      id: "thirty-second-pitch",
      title: "30-second Hamming pitch",
      confidence: "documented",
      tags: ["pitch", "timed"],
      technical:
        "Mention voice-agent QA, simulated calls, evals, compliance, latency, production replay, and CI gates.",
      interviewAnswer:
        "Hamming helps companies test AI voice agents before and after deployment. Instead of manually calling agents and checking transcripts, teams generate realistic scenarios, run simulated calls, evaluate task success, compliance, latency, and production failures, then use those results as regression tests or CI/CD release gates.",
      fdeAngle:
        "Practice until this is crisp, then customize one sentence for the interviewer.",
      followUps: ["Now explain it to a nontechnical buyer.", "Now explain it to a backend engineer."],
      relatedPatternIds: ["production-replay", "cicd-gates"],
    },
    {
      id: "seventy-five-second-why",
      title: "75-second Why Hamming answer",
      confidence: "fde-assumption",
      tags: ["pitch", "behavioral"],
      technical:
        "Layer why voice, why reliability infrastructure, why Hamming's approach, why your background.",
      interviewAnswer:
        "Voice agents are moving into real business workflows, and reliability is now the bottleneck. Hamming's approach is compelling because it closes the loop: simulate before deploy, evaluate with audio-native and goal-oriented metrics, monitor production, and turn failures into regression coverage. I am especially interested in the systems and product work required to make that loop fast, trustworthy, and customer-facing.",
      fdeAngle:
        "Swap the final sentence based on backend, frontend, or FDE interviewer.",
      followUps: ["What exact feature would you want to work on?", "What customer story resonated?"],
    },
    {
      id: "system-design-10k",
      title: "45-minute whiteboard: 10K parallel calls",
      confidence: "inferred",
      tags: ["system-design", "backend"],
      technical:
        "Design API -> run record -> orchestrator -> queue -> call workers -> transport -> artifact store -> evaluator workers -> dashboard/webhook.",
      interviewAnswer:
        "Start with requirements and scale assumptions, then draw the control plane and data plane separately. Call out rate limits, retries, worker autoscaling, artifacts, traces, and result aggregation.",
      fdeAngle:
        "Tie it to Podium-style enterprise readiness under traffic spikes.",
      followUps: ["What breaks first?", "How do you control cost?", "How do you debug failures?"],
      relatedPatternIds: ["load-concurrency", "sampled-batch-eval"],
    },
    {
      id: "system-design-replay",
      title: "45-minute whiteboard: production replay",
      confidence: "documented",
      tags: ["system-design", "monitoring"],
      technical:
        "Ingest production call artifacts, redact, extract scenario intent, store replay spec, run against new version, compare evals and traces.",
      interviewAnswer:
        "Emphasize preservation of caller behavior, privacy, deterministic scenario metadata, version comparison, and adding failures back to the regression suite.",
      fdeAngle:
        "This is the Shadow Mode story in system-design form.",
      followUps: ["Original audio or re-synthesized caller?", "How do you avoid overfitting?"],
      relatedPatternIds: ["production-replay"],
      websiteRef: "One-click prod -> test",
    },
    {
      id: "debug-live",
      title: "Live debugging drill",
      confidence: "industry-pattern",
      tags: ["debugging", "observability"],
      technical:
        "Given a failed call, inspect audio, transcript, trace spans, tool logs, evaluator rationale, and backend state.",
      interviewAnswer:
        "I would localize the failure layer first: transport, STT, LLM, tool, TTS, evaluator, or backend state. Then I would verify with evidence rather than guessing.",
      fdeAngle:
        "Practice explaining root cause to a customer in plain language.",
      followUps: ["What logs do you request?", "How do you create a regression test?"],
      relatedPatternIds: ["observability-first", "trace-linked-evals"],
    },
    {
      id: "website-recall",
      title: "Website recall drill",
      confidence: "documented",
      tags: ["website", "prep"],
      technical:
        "Recall: first report under 10 minutes, 100s tests auto-generated, 1,000+ calls/min, 50+ metrics, SOC2 Type II, HIPAA BAA, 65+ languages, 4-step flow.",
      interviewAnswer:
        "I would cite two or three relevant website facts, not dump all of them. For example: 'I noticed the 4-step flow and the 1,000+ calls/min claim; that immediately raises interesting orchestration and eval-backlog questions.'",
      fdeAngle:
        "Shows you did homework and can turn marketing claims into technical questions.",
      followUps: ["Which website claim would you want to validate technically?"],
      websiteRef: "hamming.ai homepage",
    },
    {
      id: "nontechnical-healthcare",
      title: "Explain to nontechnical healthcare buyer",
      confidence: "fde-assumption",
      tags: ["communication", "healthcare"],
      technical:
        "Avoid jargon. Emphasize patient safety, audit evidence, fewer manual reviews, and catching mistakes before patients hear them.",
      interviewAnswer:
        "We automatically call your AI agent the way a real patient would, including interruptions and confusing edge cases, then score whether it stayed safe, followed policy, and accomplished the task before real patients are exposed.",
      fdeAngle:
        "This is a must-practice FDE translation skill.",
      followUps: ["What if they ask about PHI?", "How do you build trust in the scores?"],
      relatedPatternIds: ["compliance-eval", "detailed-reports"],
    },
    {
      id: "reduce-flaky-tests",
      title: "Answer: reduce flaky LLM tests",
      confidence: "industry-pattern",
      tags: ["evals", "ci"],
      technical:
        "Combine deterministic checks, structured rubrics, evidence-first judges, stable prompts, baseline comparisons, and human overrides.",
      interviewAnswer:
        "I would make the gate hybrid. Deterministic state and compliance checks should be hard gates; LLM judges should score semantic outcomes with structured evidence and calibrated thresholds.",
      fdeAngle:
        "This answers the customer objection that AI judging AI is too flaky.",
      followUps: ["What would you never put behind an LLM judge?", "How do you calibrate?"],
      relatedPatternIds: ["human-override-calibration", "deterministic-state-assertions"],
    },
    {
      id: "case-compare",
      title: "Case comparison drill",
      confidence: "documented",
      tags: ["cases", "business"],
      technical:
        "Practice comparing Mia vs Basata, Podium vs Maven-style load, Grove vs Synthpop, Bland vs voice platforms.",
      interviewAnswer:
        "Mia is sequential workflow lifecycle testing; Basata is programmatic config/API-driven scenario generation. Both need state, but Mia proves one lifecycle while Basata scales suites across customer-specific configurations.",
      fdeAngle:
        "Case comparisons show you understand patterns, not memorized customer blurbs.",
      followUps: ["Compare Podium and NextDimensionAI.", "Which case best maps to healthcare?"],
      relatedPatternIds: ["stateful-multi-call", "config-driven-scenarios"],
    },
    {
      id: "ask-smart-question",
      title: "End-of-interview question drill",
      confidence: "fde-assumption",
      tags: ["questions", "closing"],
      technical:
        "Ask a question that proves you understand their product surface and opens a useful technical conversation.",
      interviewAnswer:
        "One question I like: 'When a customer runs a large scenario suite, what most often limits the system today - call execution, provider limits, evaluator latency, or customer-agent capacity?'",
      fdeAngle:
        "This is stronger than generic culture questions because it shows architecture thinking.",
      followUps: ["What question would you ask a founder?", "What question would you ask an FDE?"],
      relatedPatternIds: ["load-concurrency"],
    },
  ],
};
