import type { ModuleContent } from "@/lib/types";

export const hamming: ModuleContent = {
  slug: "hamming",
  title: "Hamming — Company, Product, Market",
  emoji: "🛰",
  oneLineWhy: "The bedrock you must internalize before walking in. Mission, product, market, founders, key quotes.",
  estimatedMinutes: 25,
  role: "both",
  theory: [
    {
      heading: "The pitch in one sentence",
      body: `"Flight simulator for voice AI agents." A platform that simulates, evaluates, and monitors voice agents so production failures get caught before customers hit them. Founded 2024. Y Combinator W24.

Also positioned as "Tesla Shadow Mode for voice": every production failure becomes a regression test. Closed-loop reliability for voice agents.

Founders:
- **Sumanyu Sharma** — CEO. Previously self-driving / autonomous systems background. Public-facing voice (podcast, AIMinds, Frontlines).
- **Marius Buleandra** — CTO.

Funding: $3.8M seed. Investors include the names tied to YC W24 cohort.`,
    },
    {
      heading: "Why Hamming exists — the thesis",
      body: `Voice AI agents are exploding in production — call centers, drive-thrus, healthcare scheduling, sales follow-up. The infra is good enough to deploy, but reliability is the bottleneck. Sumanyu's clearest formulation:

> "Voice is a universal API for people. Voice agents are just becoming possible. They will be unreliable. Therefore, testing is very important. That's the math."

The pain customers feel:
- Production failures discovered by *customers*, not the team.
- Silent drift across STT/LLM/TTS providers degrades quality 15–20% over 90 days.
- No way to objectively grade hundreds of calls a day.
- Compliance violations (HIPAA disclosure, PCI exposure) are existential.
- No regression-test culture for prompt changes / model swaps.

Hamming's bet: ship the eval/QA layer before the underlying voice agents stabilize. Be the substrate every voice AI team depends on.`,
    },
    {
      heading: "Product surface",
      body: `Three product pillars (the docs/marketing structure them this way):

**1. Simulate**
- Generate thousands of caller personas: accent, mood, knowledge level, intent.
- Run synthetic load against the customer's agent (via SIP, WebRTC, LiveKit).
- Scenario library: scripted goals (book appointment, dispute charge, drive-thru order with allergies, navigate IVR).
- "Bug in the Code Stack" benchmark and similar adversarial methodology.

**2. Evaluate**
- LLM-as-judge over transcripts.
- Audio-native evaluation (95–96% agreement with human evaluators).
- Goal-oriented criteria: did the agent accomplish the caller's goal?
- Pass/fail rubrics with rationale and evidence.
- Regression detection on prompt / model changes (CI-gate friendly).
- Compliance checks (HIPAA, PCI, TCPA disclosures).

**3. Monitor**
- "Heartbeats" — periodic replays of a golden set against the production agent.
- 4-type drift detection: STT, LLM, TTS, behavioral.
- Production call replay: real failures become regression scenarios in one click.
- Alerting on baseline + 10% deviation.
- Webex App Hub integration; Cisco partnership for enterprise distribution.`,
    },
    {
      heading: "Customer roster and verticals",
      body: `Customers (publicly mentioned, in interviews, on the site):

**Healthcare & dental**: Grove, Synthpop, Luma Health, Mia Labs. HIPAA, BAA, PHI — high stakes.

**Customer engagement at volume**: Podium, Smith.ai. High call volume, brand consistency matters.

**Drive-thru**: Lilac Labs. Sumanyu's go-to "hardest domain" example — allergies, codes, static, accents. "Miss an allergy and that's a lawsuit."

**Voice agent platforms (partnership/integration)**: Retell AI (strategic partnership). Customers building on top of platforms still need eval.

The customer mix tells a story: heavy in regulated / compliance-sensitive verticals (healthcare, finance) and high-volume customer engagement. Both are where reliability infra has the highest willingness to pay.`,
    },
    {
      heading: "Tech stack signals",
      body: `From the JD, podcast comments, and public GitHub (HammingHQ):

**Backend / infra**:
- Python and TypeScript / Node.
- Temporal for workflows / orchestration.
- Postgres for OLTP.
- Redis for hot data, rate limiting, queues.
- AWS (EKS, S3, RDS, ALB/NLB, IAM, KMS).
- Kubernetes.
- Terraform.
- OpenTelemetry + SigNoz for observability (ClickHouse-backed).
- LiveKit for native voice transport; Pipecat compatibility.

**Frontend**:
- Next.js (App Router).
- TypeScript strict mode.
- Tailwind / design system.
- TanStack Table & Virtual for heavy lists.
- Audio visualization (likely Wavesurfer.js or similar).

**LLM / eval**:
- OpenAI, Anthropic, plus other providers.
- Custom LLM-as-judge pipeline.
- Audio-native evaluation models.

**Security / compliance**:
- SOC 2 Type II in progress / completed.
- HIPAA BAA available.
- PII redaction, PCI scope minimization.`,
    },
    {
      heading: "Partnerships",
      body: `- **Cisco** — formal commercial partnership. Webex App Hub listing. White-glove onboarding, pre/post-deployment monitoring + governance for Cisco's AI customer-experience suite. Cisco owns Webex AI Agent — enterprise distribution.

- **Retell AI** — strategic partnership for real-time monitoring and automated testing.

- **YC W24** — Y Combinator network. Cohort partner ecosystem.

The Cisco partnership is the biggest signal: enterprise distribution + governance positioning. Cisco doesn't bolt onto a startup's roadmap unless the product is ready for compliance-heavy enterprise.`,
    },
    {
      heading: "Research and benchmarks",
      body: `**BICS — Bug in the Code Stack**: Hamming's adversarial benchmark methodology. Injects "needle" bugs into code stacks at varying depths and asks the agent to find them. Measures accuracy across depth and length sweeps. The methodology transfers to voice scenario generation — adversarial needle insertion in a long conversation.

**The Voice Loop** — Hamming's podcast, hosted by Sumanyu. Three editorial pillars:
- Humans Behind the Machine.
- Across the Voice Stack.
- Systems That Scale.

Guest themes that recur:
- ASR is the bottleneck, not the LLM (multiple guests).
- Lily Clifford / Rime Labs on TTS quality beyond benchmarks.
- Brian Jeppesen: customer-effort score beats NPS.
- The drive-thru / Lilac Labs as canonical hardest domain.
- Self-healing voice agents as the multi-year vision.`,
    },
    {
      heading: "Founder quotes to memorize",
      body: `> "Voice is a universal API for people. Voice agents are just becoming possible. They will be unreliable. Therefore, testing is very important. That's the math." — Sumanyu, Frontlines podcast.

> "We always wanted to do voice — YC was the right time to go all in and make sure these voice agents are stable, so the next Air Canada or Chevy incident doesn't happen." — Sumanyu, AIMinds podcast.

> "The holy grail is self-healing voice agents with no human in the loop." — Sumanyu's framing of the 5-year vision.

> "Audio-native eval at 95–96% agreement with humans. We're not scoring transcripts — we're scoring what the caller actually heard."

These three quotes form the spine of "Why Hamming" — the math (testing is necessary), the urgency (incidents are expensive), the vision (self-healing).`,
    },
    {
      heading: "Talking points that signal you did the homework",
      body: `Sprinkle 1–2 of these naturally — don't force.

- "Your launch arc is interesting — prompt optimization, then RAG/agent reliability, then voice. Each layer needed a deeper eval substrate than the last."
- "The BICS methodology — adversarial needle insertion, depth/length sweeps — transfers really cleanly into voice scenario generation. Same backbone, different domain."
- "Tesla Shadow Mode is the right analogy. Production failure → regression test in one click is the same closed-loop reliability model."
- "Customer mix tells a story — heavy in healthcare (Grove, Synthpop, Luma Health, Mia Labs) and high-volume customer engagement (Podium, Smith.ai). Compliance + scale is where reliability infra has the highest willingness to pay."
- "The 4-type drift framework — STT / LLM / TTS / behavioral — plus the silent-vendor-update insight (compounds to 15–20% over 90 days) is the most underappreciated reliability story in voice. Explains why this isn't a 'better model' problem."
- "Sumanyu's framing on AIMinds — self-healing voice agents with no human in the loop — is a 5-year vision the platform actually has the substrate to deliver."
- "I noticed The Voice Loop hits the same theme repeatedly — ASR is the bottleneck, not the LLM. Brian Jeppesen's customer-effort beats NPS framing resonates."
- "Audio-native eval at 95–96% agreement is on the right side of the S2S shift. When transcripts go away under speech-to-speech, audio is all you have to score."`,
    },
  ],
  analogies: [
    {
      title: "Hamming = Datadog for voice agents",
      analogy: "Datadog watches your servers and alerts you when CPU spikes. Hamming watches your voice agents and alerts you when call quality, compliance, or latency regresses. Same role; different telemetry; same kind of operational moat.",
      technicalMap: "Heartbeats + drift detection = synthetic monitoring. LLM-as-judge + audio-native eval = the scoring engine. Regression suite = the alerting rules. Cisco partnership = enterprise distribution.",
    },
    {
      title: "Tesla Shadow Mode = closed-loop reliability",
      analogy: "Tesla cars 'watch' what the driver does and what the autopilot would have done; disagreements become training data. Hamming watches production calls; failures become regression scenarios. Every miss becomes a future test.",
      technicalMap: "Production call → flagged failure → one click to scenario → added to golden set → replayed weekly → drift detected before users hit it.",
    },
    {
      title: "Flight simulator = test before you deploy",
      analogy: "Airline pilots don't first learn a new plane on a real flight. They spend hundreds of hours in a simulator that recreates every wind shear, engine failure, and cockpit emergency. Hamming is that simulator for voice agents — thousands of personas, scenarios, edge cases, replayed safely.",
      technicalMap: "Persona generation + scenario library + parallel execution + objective scoring = a simulator. Production data → simulator scenarios closes the loop.",
    },
    {
      title: "Silent vendor drift = your favorite recipe changing without warning",
      analogy: "You haven't changed your recipe. The ingredients label looks the same. But the spice blend gets adjusted, the flour is reformulated, the salt swaps suppliers. After a year your bread isn't the same. That's what's happening to voice agents whose providers update silently.",
      technicalMap: "OpenAI / Deepgram / ElevenLabs all update silently. Cascading 1% changes compound to 15–20% over 90 days. Hamming's heartbeats detect it before customers do.",
    },
  ],
  examples: [
    {
      title: "Bare-minimum survival kit (memorize)",
      description: "The numbers and facts you must be able to recite cold.",
      code: `Hamming AI
Founded: 2024
Y Combinator batch: W24
Funding: $3.8M seed
Founders: Sumanyu Sharma (CEO), Marius Buleandra (CTO)
Mission: "Flight simulator for voice AI agents"
Audio-native eval agreement: 95–96% with humans
Drift detection types: 4 — STT, LLM, TTS, behavioral
Drift heuristic: baseline + 10% deviation
Compounding drift: ~15–20% accuracy loss / 90 days without detection
Conversational metrics: TTFW, turn-taking latency, talk-to-listen ratio (target 0.4–0.6), monologue detection
Three quality dimensions: conversational, expected outcomes, compliance
Partnership flagship: Cisco (Webex App Hub)
Customer roster: Grove, Synthpop, Luma Health, Mia Labs, Podium, Smith.ai, Lilac Labs, Retell AI`,
      language: "text",
    },
    {
      title: "Product mental map",
      description: "How the three pillars compose into a closed loop.",
      code: `[Production calls]  ─────────►  [Capture + Replay]
        │                                  │
        ▼                                  ▼
[Failure surfaced]               [Scenario added to golden set]
        │                                  │
        ▼                                  ▼
[Simulate]  ◄────  [Persona library]  ◄────┘
        │
        ▼
[Evaluate]  ◄────  [LLM-as-judge + audio-native eval]
        │
        ▼
[Pass/fail + score + rationale]
        │
        ▼
[Monitor] (heartbeats, drift detection)
        │
        └────►  [Alert]  ────►  [Customer fixes]  ────►  [Production calls]`,
      language: "text",
    },
  ],
  quiz: [
    {
      id: "hm-q1",
      question: "Which YC batch did Hamming join?",
      options: ["S23", "W24", "S24", "W25"],
      correctIndex: 1,
      explanation: "Y Combinator Winter 2024 (W24).",
      difficulty: "easy",
    },
    {
      id: "hm-q2",
      question: "Hamming's reported audio-native eval agreement with humans?",
      options: ["~80%", "85–90%", "95–96%", "Over 99%"],
      correctIndex: 2,
      explanation: "Headline number. Audio-native eval matches human evaluators ~95–96% of the time. Memorize.",
      difficulty: "easy",
    },
    {
      id: "hm-q3",
      question: "Which is Hamming's three-pillar product framing?",
      options: [
        "Test, deploy, observe",
        "Simulate, evaluate, monitor",
        "Record, replay, alert",
        "Train, test, ship",
      ],
      correctIndex: 1,
      explanation: "Simulate (synthetic load + personas), Evaluate (scoring), Monitor (drift detection + heartbeats). The three pillars structure their docs and marketing.",
      difficulty: "easy",
    },
    {
      id: "hm-q4",
      question: "Hamming's flagship enterprise partnership?",
      options: ["Microsoft (Teams)", "Cisco (Webex)", "Salesforce (Service Cloud)", "Zendesk"],
      correctIndex: 1,
      explanation: "Cisco. Webex App Hub listing, white-glove onboarding, pre/post-deployment monitoring + governance for Cisco's AI customer-experience suite.",
      difficulty: "medium",
    },
    {
      id: "hm-q5",
      question: "Why does Hamming view audio-native eval as future-proof?",
      options: [
        "Audio scales linearly with text",
        "Speech-to-speech models remove the transcript layer, leaving audio as the only thing to score",
        "Audio is cheaper than text to evaluate",
        "Audio-native eval works on cascaded pipelines only",
      ],
      correctIndex: 1,
      explanation: "S2S models like GPT Realtime and Gemini Live emit audio directly without a transcript layer. Audio-native scoring becomes the only path. Hamming is on the right side of this architectural shift.",
      difficulty: "hard",
    },
    {
      id: "hm-q6",
      question: "Sumanyu's most quoted insight about drift?",
      options: [
        "Drift only happens after major version bumps",
        "Silent vendor updates compound across the stack to ~15–20% accuracy loss over 90 days if you're not actively detecting it",
        "Drift is a model-quality problem, not an ops problem",
        "Drift can be detected without a golden set",
      ],
      correctIndex: 1,
      explanation: "The killer talking point: OpenAI, Deepgram, ElevenLabs all update silently. Cascading compounds to 15–20% accuracy loss over 90 days without active drift detection.",
      difficulty: "medium",
    },
    {
      id: "hm-q7",
      question: "Which customer does Sumanyu use as the canonical 'hardest domain' example?",
      options: [
        "Grove (dental)",
        "Smith.ai",
        "Lilac Labs (drive-thru)",
        "Podium",
      ],
      correctIndex: 2,
      explanation: "Lilac Labs / drive-thru: allergies, codes, static, accents. 'Miss an allergy and that's a lawsuit.' Hamming-flavored framing for why audio-native + holistic eval is necessary.",
      difficulty: "hard",
    },
  ],
  systemDesigns: [
    {
      id: "hm-sd-1",
      title: "What would you ship in your first 90 days at Hamming?",
      prompt: "Walk me through what you'd ship in 30/60/90 days as a backend or product engineer on this team. Be specific to Hamming's product surface.",
      hints: [
        "What's low-risk + high-signal for week 1?",
        "What's the right scope for a 'real' first contribution?",
        "What demonstrates judgment, not just throughput?",
      ],
      scaffold: [
        "**Days 1–14**: ramp, on-call shadow, read every code path in the call orchestrator (Temporal workflow → LiveKit agent → eval pipeline). Pair with on-call to deeply understand one P95-latency incident.",
        "**First shipped change (~2 weeks)**: a small, high-signal improvement. Backend candidate: tighten the rate-limit telemetry — add per-provider headroom dashboard with p95/p99 token consumption. Product candidate: fix two visible UX papercuts in the call detail page (jump-to-failure span, scroll-sync transcript ↔ audio).",
        "**30-day target**: own the regression-suite CI integration for one design partner. Tighten the latency from PR-open → eval result < 5 minutes on a 50-call set. Real measurable improvement.",
        "**60-day target**: ship a new drift surface — e.g. 'STT confidence rolling 7-day chart per customer' with one-click drill-down to specific calls. Goal: turn a Sumanyu-quotable insight (silent vendor drift) into a customer-facing signal.",
        "**90-day target**: own a product line in monitoring. Land at least one customer-visible feature, instrument it, and post the metrics in #wins. Shadow-run heartbeats for a new customer end-to-end.",
        "**Throughout**: read every customer call I can. Talk to the design partners. Bring product gut from real conversations, not whiteboard.",
        "**My filter**: every change asks 'does this make Hamming faster to deploy, harder to fool, or cheaper to operate?'. If yes, ship.",
      ],
      followups: [
        "What would you NOT do in your first 90 days?",
        "How would you handle disagreement with a more senior engineer?",
      ],
    },
  ],
  readAloud: [
    "Hamming is the flight simulator for voice AI agents. Founded twenty-twenty-four. Y Combinator Winter twenty-twenty-four. Three-point-eight million dollar seed.",
    "Founders: Sumanyu Sharma, CEO. Marius Buleandra, CTO.",
    "Three product pillars: simulate, evaluate, monitor. Simulate generates personas and scenarios; evaluate scores calls holistically; monitor watches for drift in production.",
    "Audio-native evaluation reaches ninety-five to ninety-six percent agreement with human evaluators. Hamming's signature scoring achievement.",
    "Four drift types: STT, LLM, TTS, behavioral. Alert on baseline plus ten percent deviation. Caused by silent vendor updates that compound to fifteen to twenty percent accuracy loss over ninety days.",
    "Cisco is the flagship enterprise partnership. Webex App Hub listing. White-glove onboarding plus pre and post deployment monitoring.",
    "Customer mix: healthcare like Grove, Synthpop, Luma Health, Mia Labs. High-volume engagement like Podium and Smith.ai. Drive-thru with Lilac Labs as the hardest domain.",
    "Voice is a universal API for people. Voice agents are just becoming possible. They will be unreliable. Therefore testing is very important. That's the math.",
  ],
  flashcards: [
    { id: "hm-fc-1", module: "hamming", front: "Hamming's one-line pitch?", back: "Flight simulator for voice AI agents — simulate, evaluate, monitor. Closed-loop reliability for voice agents." },
    { id: "hm-fc-2", module: "hamming", front: "Hamming founders and year/batch?", back: "Sumanyu Sharma (CEO), Marius Buleandra (CTO). Founded 2024. Y Combinator W24. $3.8M seed." },
    { id: "hm-fc-3", module: "hamming", front: "Hamming's three product pillars?", back: "Simulate (synthetic load + personas), Evaluate (LLM-as-judge + audio-native scoring), Monitor (heartbeats + drift detection)." },
    { id: "hm-fc-4", module: "hamming", front: "Audio-native eval human-agreement headline?", back: "95–96%. The number Hamming hangs marketing on. Bigger when speech-to-speech eliminates the transcript layer." },
    { id: "hm-fc-5", module: "hamming", front: "4 drift types?", back: "STT, LLM, TTS, behavioral. Alert on baseline + 10% deviation. Root cause: silent vendor updates compounding to 15–20% / 90 days." },
    { id: "hm-fc-6", module: "hamming", front: "Cisco partnership — why it matters?", back: "Formal commercial partnership; Webex App Hub listing; white-glove onboarding + governance for Cisco's AI customer-experience suite. Enterprise distribution + compliance positioning." },
    { id: "hm-fc-7", module: "hamming", front: "Sumanyu's 'math' quote (memorize)?", back: "Voice is a universal API for people. Voice agents are just becoming possible. They will be unreliable. Therefore, testing is very important. That's the math." },
    { id: "hm-fc-8", module: "hamming", front: "Lilac Labs use case in one sentence?", back: "Drive-thru voice agents. Hardest domain — accents, allergies, codes, static. 'Miss an allergy and that's a lawsuit.' Sumanyu's canonical hard-case story." },
  ],
};
