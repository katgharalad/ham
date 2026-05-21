import type { PrepModule } from "@/lib/types";

export const behavioralModule: PrepModule = {
  id: "behavioral",
  title: "Behavioral and Culture",
  description:
    "Behavioral prep for founder screens, recruiter calls, and engineering culture interviews. Answers are structured around Hamming's velocity, reliability, and customer-first themes.",
  topics: [
    {
      id: "why-hamming",
      title: "Why Hamming?",
      confidence: "fde-assumption",
      tags: ["pitch", "motivation"],
      beginner:
        "Voice AI is growing, but reliability is the bottleneck.",
      technical:
        "Hamming sits at the intersection of realtime audio, AI evals, observability, orchestration, and enterprise workflows.",
      interviewAnswer:
        "I am excited by Hamming because voice agents are moving into real production workflows, and reliability is the bottleneck. The product is the right shape: simulation before deploy, audio-native evals, production replay, heartbeats, and CI/CD gates.",
      fdeAngle:
        "Add one personal reason: backend scale, debugging UI, eval pipelines, or customer deployment depending on the interviewer.",
      followUps: ["What specifically on our website resonated?", "Why not a model company?"],
      relatedPatternIds: ["production-replay", "audio-native-eval"],
    },
    {
      id: "why-voice",
      title: "Why voice AI?",
      confidence: "industry-pattern",
      tags: ["motivation", "voice"],
      beginner:
        "Voice is the most natural interface for many people.",
      technical:
        "Voice expands AI from typed chat to phone-based workflows, but it introduces realtime constraints, telephony, STT/TTS, interruptions, and safety requirements.",
      interviewAnswer:
        "Voice is compelling because it adapts software to humans rather than forcing humans into screens. The technical stack is hard - realtime latency, audio, tools, safety, and evals - and the outcomes are concrete.",
      fdeAngle:
        "Use examples: healthcare follow-ups, scheduling, drive-thru, support, recruiting.",
      followUps: ["Why is voice harder than chat?", "What domain excites you most?"],
      relatedPatternIds: ["persona-variation", "latency-breakdown"],
    },
    {
      id: "why-you",
      title: "Why you?",
      confidence: "fde-assumption",
      tags: ["story", "fit"],
      beginner:
        "Connect your experience to owning ambiguous customer-facing systems.",
      technical:
        "Mention TypeScript/Next/backend, debugging production systems, data-to-UX work, evals/testing, and customer communication if true.",
      interviewAnswer:
        "I would answer in three layers: I have shipped across the stack, I like turning messy data into clear product workflows, and I care about reliability for AI systems where simple unit tests are not enough.",
      fdeAngle:
        "Bring a specific story where you moved from ambiguity to shipped customer value.",
      followUps: ["Tell me about a production incident.", "Tell me about customer feedback changing your roadmap."],
    },
    {
      id: "velocity-craft",
      title: "Velocity with craftsmanship",
      confidence: "documented",
      tags: ["culture", "execution"],
      beginner:
        "Ship quickly, but keep the system observable and safe.",
      technical:
        "Small PRs, feature flags, fast tests, typed APIs, rollback paths, dashboards, and ownership over incidents support high deploy frequency.",
      interviewAnswer:
        "Velocity does not mean skipping quality. For a company like Hamming, I would bias toward small deployable changes with instrumentation, feature flags, and a clear rollback path.",
      fdeAngle:
        "This matches the reliability product itself: fast iteration plus guardrails.",
      followUps: ["How do you keep four deploys/day safe?", "When do you slow down?"],
      relatedPatternIds: ["cicd-gates", "observability-first"],
    },
    {
      id: "incident-story",
      title: "Production incident story",
      confidence: "fde-assumption",
      tags: ["story", "incident"],
      beginner:
        "Have a STAR story about diagnosing, fixing, and preventing a recurrence.",
      technical:
        "Emphasize instrumentation, hypothesis narrowing, blast-radius control, communication, remediation, and regression coverage.",
      interviewAnswer:
        "Structure it as: what broke, what the stakes were, what signals you inspected, how you isolated root cause, how you communicated, and what permanent fix or test you added.",
      fdeAngle:
        "Connect it to Hamming's trace-everything and production-replay culture.",
      followUps: ["What would you do differently?", "How did you prevent recurrence?"],
      relatedPatternIds: ["production-replay", "observability-first"],
    },
    {
      id: "ambiguous-requirements",
      title: "Ambiguous requirements story",
      confidence: "fde-assumption",
      tags: ["story", "product"],
      beginner:
        "Show you can turn vague asks into concrete scope.",
      technical:
        "Define user, workflow, success metric, constraints, MVP, edge cases, and iteration loop.",
      interviewAnswer:
        "I would tell a story where I clarified the customer outcome, chose a narrow MVP, instrumented success, shipped, then iterated with feedback.",
      fdeAngle:
        "FDE work is full of ambiguity; this story proves you can create structure without waiting for perfect specs.",
      followUps: ["How did you decide what not to build?", "What changed after feedback?"],
    },
    {
      id: "customer-feedback",
      title: "Customer feedback changed the roadmap",
      confidence: "fde-assumption",
      tags: ["story", "customer"],
      beginner:
        "Have one story where user feedback changed what you built.",
      technical:
        "Mention user interviews, usage data, support tickets, prototype iteration, and measurable impact.",
      interviewAnswer:
        "I would show that I do not treat customer conversations as sales theater. I turn them into product requirements, prioritize by impact, ship, and validate whether the customer behavior changed.",
      fdeAngle:
        "This maps directly to Hamming's customer-driven, forward-deployed product motion.",
      followUps: ["How did you know the feedback was representative?", "What metric changed?"],
    },
    {
      id: "disagreement",
      title: "Disagreement with teammate or PM",
      confidence: "fde-assumption",
      tags: ["story", "collaboration"],
      beginner:
        "Show directness, humility, and commitment.",
      technical:
        "Frame the disagreement around tradeoffs, evidence, experiment design, and final ownership rather than personality.",
      interviewAnswer:
        "I would explain the tradeoff, what evidence I brought, how we tested or decided, and how I committed once a path was chosen.",
      fdeAngle:
        "High-velocity startups need candid communication without ego.",
      followUps: ["Were you wrong?", "How did you rebuild trust?"],
    },
  ],
};
