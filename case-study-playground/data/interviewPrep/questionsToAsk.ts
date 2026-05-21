import type { PrepModule } from "@/lib/types";

export const questionsToAskModule: PrepModule = {
  id: "questions-to-ask",
  title: "Questions to Ask Them",
  description:
    "High-signal questions for recruiter, founder, engineering, FDE, product, and security-oriented interviews.",
  topics: [
    {
      id: "founder-roadmap",
      title: "Founder: what reliability bottleneck is most urgent?",
      confidence: "fde-assumption",
      tags: ["founder", "roadmap"],
      technical:
        "Asks whether the company is currently most constrained by simulation scale, evaluator accuracy, integrations, production monitoring, or enterprise deployment.",
      interviewAnswer:
        "Of the reliability problems in voice agents - simulation scale, evaluator accuracy, integrations, and production monitoring - which one is most urgent for Hamming over the next six months?",
      fdeAngle:
        "Shows you understand the product has multiple deep technical fronts.",
      followUps: ["How do you expect that to change as customers mature?"],
    },
    {
      id: "eng-incidents",
      title: "Engineering: what does a great incident response look like?",
      confidence: "fde-assumption",
      tags: ["engineering", "culture"],
      technical:
        "Probes ownership, observability, on-call expectations, postmortems, and regression coverage.",
      interviewAnswer:
        "When a voice-agent test or production monitor catches a critical failure, what does a great incident response look like internally?",
      fdeAngle:
        "Connects to Hamming's trace-everything and reliability culture.",
      followUps: ["How often do incidents become product improvements?"],
    },
    {
      id: "fde-motion",
      title: "FDE: what makes an implementation successful?",
      confidence: "fde-assumption",
      tags: ["fde", "implementation"],
      technical:
        "Asks about proof-of-value, integration depth, stakeholder alignment, and product gaps discovered through deployments.",
      interviewAnswer:
        "For a forward-deployed engagement, what separates a successful implementation from one that stalls after a pilot?",
      fdeAngle:
        "Shows you are thinking beyond code into adoption and value.",
      followUps: ["What do customers underestimate about voice-agent QA?"],
    },
    {
      id: "eval-calibration",
      title: "Evaluation: how do you calibrate judges?",
      confidence: "fde-assumption",
      tags: ["evals", "technical"],
      technical:
        "Asks about human labels, customer overrides, evaluator drift, rubric versioning, and audio-native signals.",
      interviewAnswer:
        "How do you calibrate evaluator outputs against human judgment and customer-specific definitions of success?",
      fdeAngle:
        "Signals that you know eval trust is central to the product.",
      followUps: ["How are overrides used without overfitting?"],
    },
    {
      id: "product-ui",
      title: "Product: what is hardest to make obvious in the UI?",
      confidence: "fde-assumption",
      tags: ["frontend", "product"],
      technical:
        "Probes call debugger, eval evidence, failure clustering, and different user personas.",
      interviewAnswer:
        "What part of the voice-agent QA workflow is hardest to make obvious and actionable in the product UI?",
      fdeAngle:
        "Good for product-engineer interviews because it opens discussion about messy data and UX.",
      followUps: ["How do customer roles differ in what they need to see?"],
    },
    {
      id: "integrations",
      title: "Engineering: which integrations are deepest?",
      confidence: "fde-assumption",
      tags: ["integrations", "backend"],
      technical:
        "Probes LiveKit/Pipecat/Vapi/Retell/SIP support, API boundaries, and fidelity tradeoffs.",
      interviewAnswer:
        "Which voice stack integrations require the deepest product or infrastructure work today, and why?",
      fdeAngle:
        "Shows you are thinking about real deployment paths, not generic demos.",
      followUps: ["How do you decide between native integration and SIP dial-in?"],
    },
    {
      id: "load-scale",
      title: "Backend: what breaks first at high concurrency?",
      confidence: "fde-assumption",
      tags: ["backend", "load"],
      technical:
        "Asks about workers, providers, queues, telephony, evaluator backlog, and cost.",
      interviewAnswer:
        "When customers run large load tests, what tends to break first: transport, worker capacity, provider rate limits, customer agent capacity, or evaluator backlog?",
      fdeAngle:
        "Makes the conversation concrete around scale and architecture.",
      followUps: ["How do you model safe customer load limits?"],
    },
    {
      id: "security-buyer",
      title: "Security: what enterprise control matters most?",
      confidence: "fde-assumption",
      tags: ["security", "enterprise"],
      technical:
        "Probes SOC2, HIPAA/BAA, single-tenant, customer-managed keys, audit logs, and SIEM integration.",
      interviewAnswer:
        "For healthcare and banking customers, which security or compliance control most often determines whether the deployment can move forward?",
      fdeAngle:
        "Shows you understand enterprise adoption blockers.",
      followUps: ["What is hardest to support across tenants?"],
    },
    {
      id: "customer-learning",
      title: "Team: what have customers taught you recently?",
      confidence: "fde-assumption",
      tags: ["customer", "culture"],
      technical:
        "Asks how customer failures feed product roadmap, scenario libraries, and evaluator improvements.",
      interviewAnswer:
        "What is a recent customer workflow or production failure that changed how you think about the product?",
      fdeAngle:
        "Very strong FDE question because it connects field learning to product strategy.",
      followUps: ["Did it become a reusable pattern?"],
    },
    {
      id: "success-90-days",
      title: "Hiring manager: what should I accomplish in 90 days?",
      confidence: "fde-assumption",
      tags: ["role", "expectations"],
      technical:
        "Gets clarity on ownership area, onboarding, expected output, and collaboration style.",
      interviewAnswer:
        "If I joined, what would make you say after 90 days that hiring me was clearly the right decision?",
      fdeAngle:
        "Shows ownership and helps tailor follow-up answers to their expectations.",
      followUps: ["What project would you want this person to own first?"],
    },
  ],
};
