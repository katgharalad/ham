import type { PrepModule } from "@/lib/types";

export const competitorsModule: PrepModule = {
  id: "competitors",
  title: "Competitors and Positioning",
  description:
    "How to explain Hamming's category position against manual QA, generic LLM evals, APM tools, and voice-agent platforms without sounding like marketing copy.",
  topics: [
    {
      id: "vs-manual-qa",
      title: "Hamming vs manual QA",
      confidence: "documented",
      tags: ["positioning", "qa"],
      beginner:
        "Manual QA does not scale when teams ship many agents and prompt changes.",
      technical:
        "Manual calling lacks parallelism, reproducibility, artifact consistency, full metric coverage, and CI/CD integration.",
      interviewAnswer:
        "Manual QA is useful for calibration, but it cannot cover thousands of scenarios, accents, interruptions, and regressions every time a prompt changes.",
      fdeAngle:
        "This is the easiest ROI story: reduce repetitive calls and use humans for strategy and exceptions.",
      followUps: ["When should humans still review?", "How do you build trust in automation?"],
      relatedPatternIds: ["auto-scenario-generation", "human-override-calibration"],
      websiteRef: "Manual voice testing was tedious and mind-numbing",
    },
    {
      id: "vs-text-eval",
      title: "Hamming vs generic text eval tools",
      confidence: "industry-pattern",
      tags: ["positioning", "evals"],
      beginner:
        "Voice QA needs audio and timing, not just transcript scoring.",
      technical:
        "Generic eval stacks usually do not test SIP/WebRTC transport, STT/TTS, barge-in, DTMF, component latency, audio quality, or production call replay.",
      interviewAnswer:
        "LangSmith-like tools are valuable for LLM traces, but Hamming's wedge is voice-agent QA: audio-native evals, simulated calls, load, telephony, and production replay.",
      fdeAngle:
        "This helps buyers understand why existing LLM observability is not enough.",
      followUps: ["Where would LangSmith still help?", "What is voice-native?"],
      relatedPatternIds: ["audio-native-eval", "sip-webrtc-fidelity"],
    },
    {
      id: "vs-apm",
      title: "Hamming vs Datadog/SigNoz/APM",
      confidence: "industry-pattern",
      tags: ["observability", "positioning"],
      beginner:
        "APM tells you system health; Hamming tells you whether the call succeeded.",
      technical:
        "APM stores traces/metrics/logs. Hamming can use OTel data but adds scenario execution, rubric scoring, replay, reports, and CI gates.",
      interviewAnswer:
        "I would position Hamming as complementary to APM. Datadog might show latency; Hamming tells whether latency caused a failed user outcome and turns it into a regression test.",
      fdeAngle:
        "This avoids attacking tools customers already like.",
      followUps: ["How do you integrate with APM?", "What should stay in Datadog?"],
      relatedPatternIds: ["otel-ingestion", "trace-linked-evals"],
    },
    {
      id: "vs-voice-platforms",
      title: "Hamming vs Vapi/Retell/Bland-style platforms",
      confidence: "documented",
      tags: ["platform", "positioning"],
      beginner:
        "Voice platforms build/run agents; Hamming tests and monitors them.",
      technical:
        "Hamming integrates with voice-agent platforms and can test their agents through SIP, WebRTC, APIs, or native import paths.",
      interviewAnswer:
        "I would not call Vapi or Retell direct substitutes. They are often the agent runtime, while Hamming is the QA and monitoring layer across runtimes.",
      fdeAngle:
        "This is why Bland can be both a voice platform and a Hamming customer.",
      followUps: ["Why would a platform customer need Hamming?", "What integration path would you use?"],
      relatedPatternIds: ["agent-import", "cicd-gates"],
      websiteRef: "One-click import for LiveKit, Pipecat, ElevenLabs, Retell, Vapi, and Hopper",
    },
    {
      id: "moat",
      title: "Reliability layer moat",
      confidence: "fde-assumption",
      tags: ["strategy", "moat"],
      beginner:
        "The more production failures Hamming converts into tests, the stronger the QA layer gets.",
      technical:
        "Data/network effects can come from scenario libraries, failure taxonomies, evaluator calibration, vertical rubrics, integrations, and embedded CI workflows.",
      interviewAnswer:
        "The moat is not only running calls. It is the compounding reliability loop: production failures become scenarios, evaluator feedback improves rubrics, and CI gates become embedded in customer workflows.",
      fdeAngle:
        "This is a founder-level way to discuss why Hamming can become infrastructure.",
      followUps: ["What is defensible here?", "What data can be shared across customers?"],
      relatedPatternIds: ["production-replay", "human-override-calibration"],
    },
    {
      id: "bakeoffs",
      title: "Bake-off positioning",
      confidence: "documented",
      tags: ["sales", "positioning"],
      beginner:
        "Hamming says teams choose it in head-to-head evaluations.",
      technical:
        "Bake-offs likely test integration speed, scenario quality, eval accuracy, report usefulness, load capacity, and security requirements.",
      interviewAnswer:
        "In a bake-off, I would expect Hamming to win if it produces credible failures quickly, integrates with the real agent path, and gives engineers enough evidence to act.",
      fdeAngle:
        "The FDE role in a bake-off is to make evaluation criteria explicit and then demonstrate value against those criteria.",
      followUps: ["What would you measure in a bake-off?", "How do you avoid demo-only wins?"],
      relatedPatternIds: ["detailed-reports", "auto-scenario-generation"],
      websiteRef: "Proven in bake-offs",
    },
    {
      id: "enterprise-readiness",
      title: "Enterprise readiness positioning",
      confidence: "documented",
      tags: ["enterprise", "security"],
      beginner:
        "Large buyers require controls beyond feature demos.",
      technical:
        "Security, compliance, audit logs, data residency, RBAC, single tenant, BAA, webhooks, and CI/CD all affect enterprise buying.",
      interviewAnswer:
        "Enterprise readiness is why Hamming's product story includes SOC2, HIPAA/BAA, RBAC, SIEM export, and single-tenant options alongside evals.",
      fdeAngle:
        "A technical sale can stall if security is not handled early.",
      followUps: ["What would a CISO ask?", "How do enterprise controls change architecture?"],
      relatedPatternIds: ["rbac-isolation", "single-tenant-kms", "audit-siem"],
      websiteRef: "Built for cross-functional teams",
    },
    {
      id: "vertical-expertise",
      title: "Vertical expertise as positioning",
      confidence: "documented",
      tags: ["verticals", "market"],
      beginner:
        "Hamming's public site highlights healthcare, support, scheduling, drive-thru, recruiting, and receptionists.",
      technical:
        "Vertical expertise translates into scenario templates, rubrics, compliance checks, edge-case libraries, and stakeholder reports.",
      interviewAnswer:
        "I would position vertical expertise as product acceleration. A generic test runner becomes much more valuable when it already understands appointment scheduling, clinical screening, support escalation, or drive-thru edge cases.",
      fdeAngle:
        "This is where an FDE can create leverage by codifying customer-specific workflows into reusable product patterns.",
      followUps: ["Which vertical should Hamming double down on?", "How do you avoid overfitting to one customer?"],
      relatedPatternIds: ["config-driven-scenarios", "persona-variation"],
      websiteRef: "Cross-industry expertise in AI voice agent testing",
    },
  ],
};
