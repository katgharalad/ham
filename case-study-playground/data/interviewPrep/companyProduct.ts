import type { PrepModule } from "@/lib/types";

export const companyProductModule: PrepModule = {
  id: "company-product",
  title: "Company and Product",
  description:
    "How to explain Hamming's product, public positioning, customer proof, and category thesis with enough precision for founder, recruiter, and engineering screens.",
  topics: [
    {
      id: "flight-simulator",
      title: "Flight simulator for voice agents",
      confidence: "documented",
      tags: ["positioning", "pitch"],
      beginner:
        "Hamming lets teams crash-test voice agents before real callers experience the mistakes.",
      technical:
        "The product loops simulated calls, production monitoring, evaluator scoring, and production replay into one reliability system for nondeterministic voice agents.",
      interviewAnswer:
        "I would describe Hamming as the flight simulator for voice agents: generate realistic calls, run them at scale, score outcome and compliance, then turn production failures into regression tests.",
      fdeAngle:
        "This is the safest way to explain Hamming to a buyer because it connects technical QA to business risk.",
      followUps: [
        "What exactly gets simulated?",
        "Why is voice different from a normal chatbot test?",
        "What does production replay add?"
      ],
      mistakesToAvoid: [
        "Do not say Hamming makes the agent deterministic.",
        "Do not imply every architecture detail is public."
      ],
      relatedPatternIds: ["production-replay", "outcome-based-eval"],
      websiteRef: "The flight simulator for voice agents",
    },
    {
      id: "three-pillars",
      title: "Simulate, Evaluate, Monitor",
      confidence: "documented",
      tags: ["product", "pillars"],
      beginner:
        "Before launch, Hamming simulates calls. During and after launch, it scores and monitors calls.",
      technical:
        "Simulation covers generated scenarios and load; evaluation combines outcome, compliance, latency, and audio quality; monitoring adds heartbeats, drift detection, and production replay.",
      interviewAnswer:
        "The product surface is Simulate, Evaluate, Monitor. Simulate tests agent behavior before launch, Evaluate turns calls into reliable pass/fail and metric evidence, and Monitor catches drift after deployment.",
      fdeAngle:
        "This maps cleanly to a buyer journey: prove readiness, sign off launch, then reduce production risk.",
      followUps: [
        "Which pillar is hardest technically?",
        "How would you build each pillar from scratch?"
      ],
      relatedPatternIds: ["load-concurrency", "heartbeats-golden-set", "audio-native-eval"],
      websiteRef: "From prompt to production in 4 steps",
    },
    {
      id: "four-step-flow",
      title: "Prompt to production in four steps",
      confidence: "documented",
      tags: ["workflow", "product"],
      beginner:
        "Connect the agent, auto-generate tests, run lots of calls, monitor production.",
      technical:
        "Agent import can happen through Vapi, Retell, ElevenLabs, LiveKit, Pipecat, SIP dial-in, or API. Test definitions then fan out through call execution and evaluation pipelines.",
      interviewAnswer:
        "The public workflow is connect your agent, auto-generate tests, run thousands of calls, then monitor production. That is a strong product story because it hides a complex orchestration system behind a simple workflow.",
      fdeAngle:
        "For implementation, I would focus first on the customer's top workflow, connect their actual stack, and produce a first report quickly.",
      followUps: [
        "What would you ask during onboarding?",
        "Where can integration fail?"
      ],
      relatedPatternIds: ["agent-import", "auto-scenario-generation"],
      websiteRef: "Connect your agent; Auto-generate tests; Run thousands of calls; Production monitoring",
    },
    {
      id: "first-test-under-10",
      title: "First test report in under 10 minutes",
      confidence: "documented",
      tags: ["onboarding", "activation"],
      beginner:
        "Hamming's public site emphasizes fast time to first value.",
      technical:
        "Fast activation implies low-friction agent import, opinionated default rubrics, generated scenarios, and report generation without deep custom setup.",
      interviewAnswer:
        "The under-10-minute first report matters because QA products often die in onboarding. Hamming's wedge is fast evidence: connect, generate, run, and show failures before the team has built a custom test suite.",
      fdeAngle:
        "As an FDE, I would design onboarding around one high-value workflow and one executive-visible report.",
      followUps: [
        "What should that first report include?",
        "How do you balance speed with correctness?"
      ],
      relatedPatternIds: ["detailed-reports", "auto-scenario-generation"],
      websiteRef: "First test report in under 10 mins",
    },
    {
      id: "customer-proof",
      title: "Customer proof points to cite",
      confidence: "documented",
      tags: ["customers", "metrics"],
      beginner:
        "Public case-study numbers show Hamming is used in high-stakes verticals.",
      technical:
        "Examples include Bland Labs with 200+ pre-deployment tests, Grove AI with 165K+ calls analyzed, NextDimensionAI with 500+ daily tests, and Hamming's public 1,000+ calls/minute testing claim.",
      interviewAnswer:
        "I would cite customer proof carefully: Grove for healthcare trust and monitoring, Bland for pre-deploy QA velocity, Podium for load testing, Basata for programmatic test generation, and NextDimensionAI for latency/reliability improvement.",
      fdeAngle:
        "Use the proof point that matches the buyer: healthcare hears Grove, platform teams hear Bland, high-volume support hears Podium.",
      followUps: [
        "Which customer story maps to dealership scheduling?",
        "Which metric would you bring up for a CTO?"
      ],
      relatedCaseIds: ["grove-ai", "bland-labs", "podium", "basata", "nextdimensionai"],
      websiteRef: "Trusted by quality obsessed voice AI teams",
    },
    {
      id: "category-leader",
      title: "Category leader in voice agent QA",
      confidence: "documented",
      tags: ["market", "positioning"],
      beginner:
        "Hamming positions itself as the complete QA platform for voice agents.",
      technical:
        "The wedge is not only evals; it is the operational platform around scenario generation, call execution, metrics, reports, CI/CD, monitoring, and replay.",
      interviewAnswer:
        "I would avoid saying Hamming is just an LLM eval tool. The category is voice-agent QA: simulation, audio-native evaluation, load, compliance, monitoring, and replay.",
      fdeAngle:
        "That broader framing matters because budgets can come from engineering, QA, compliance, support, and product.",
      followUps: [
        "How is this different from LangSmith or Datadog?",
        "Why voice-first instead of generic evals?"
      ],
      relatedPatternIds: ["audio-native-eval", "otel-ingestion"],
      websiteRef: "Category leader in voice agent QA",
    },
    {
      id: "works-with-stack",
      title: "Works with the voice stack customers already use",
      confidence: "documented",
      tags: ["integrations", "stack"],
      beginner:
        "Customers do not have to rebuild their agent to test it.",
      technical:
        "Public integrations include LiveKit, Pipecat, ElevenLabs, Retell, Vapi, Hopper, SIP, and API-based connections.",
      interviewAnswer:
        "Hamming's integration strategy is important: join the customer's production-like path, whether that is SIP dial-in, WebRTC/LiveKit, Pipecat, Vapi, Retell, ElevenLabs, or an API.",
      fdeAngle:
        "During discovery I would ask whether we should test through the same path real callers use or a lower-friction API path first.",
      followUps: [
        "Why does test path fidelity matter?",
        "When would API testing be enough?"
      ],
      relatedPatternIds: ["agent-import", "sip-webrtc-fidelity"],
      websiteRef: "Works with your voice stack",
    },
    {
      id: "api-first",
      title: "API-first workflows",
      confidence: "documented",
      tags: ["platform", "developer"],
      beginner:
        "Engineers can trigger tests and fetch results programmatically.",
      technical:
        "REST APIs and webhooks enable CI/CD integration, customer dashboards, automated releases, and programmatic test generation.",
      interviewAnswer:
        "API-first matters because voice-agent QA has to live inside the customer's deploy pipeline. A pretty report is useful, but a release gate that blocks a bad prompt is operationally valuable.",
      fdeAngle:
        "This is the backend/platform buyer story: integrate once, then every prompt or model change gets tested automatically.",
      followUps: [
        "How would you design the API shape?",
        "How do you make webhooks idempotent?"
      ],
      relatedPatternIds: ["rest-api-webhooks", "cicd-gates"],
      websiteRef: "REST APIs for everything",
    },
    {
      id: "security-enterprise",
      title: "Enterprise security is part of the product",
      confidence: "documented",
      tags: ["security", "enterprise"],
      beginner:
        "Healthcare and banking buyers need security, auditability, and data controls.",
      technical:
        "Public claims include SOC 2 Type II, HIPAA with BAA support, RBAC, audit-log export to SIEM, single-tenant architecture, data residency, and customer-managed encryption keys.",
      interviewAnswer:
        "For enterprise Hamming, security is not a checkbox. Voice calls may contain PHI or sensitive customer data, so RBAC, audit logs, single-tenant options, and BAA support are part of making QA deployable.",
      fdeAngle:
        "I would bring compliance into discovery early so the deployment model is not redesigned late in the sale.",
      followUps: [
        "How would you design RBAC?",
        "What data should contractors never access?"
      ],
      relatedPatternIds: ["rbac-isolation", "single-tenant-kms", "audit-siem"],
      websiteRef: "SOC 2 Type II; HIPAA (BAA available)",
    },
    {
      id: "product-thesis",
      title: "Reliability is the moat in voice AI",
      confidence: "documented",
      tags: ["thesis", "founder"],
      beginner:
        "The models are impressive, but production trust is the hard part.",
      technical:
        "Voice agents combine probabilistic LLMs with STT, TTS, real-time orchestration, telephony, tools, latency, and compliance. Testing must cover the full system.",
      interviewAnswer:
        "The capability frontier is moving fast, but reliability is the bottleneck. Hamming's thesis is that teams need simulation, evals, observability, and production replay to make voice agents safe enough for real workflows.",
      fdeAngle:
        "This is also the business thesis: missed bookings, unsafe healthcare advice, and slow support calls are measurable losses.",
      followUps: [
        "Where would reliability fail first?",
        "What would you build in your first 90 days?"
      ],
      relatedPatternIds: ["observability-first", "production-replay"],
      websiteRef: "Common Voice Agent Testing Challenges",
    },
  ],
};
