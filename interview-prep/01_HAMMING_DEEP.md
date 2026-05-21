# 01 — Hamming Deep

> Navigation: [00 Overview](./00_OVERVIEW_AND_SCHEDULE.md) · **01 Hamming** · [02 Voice AI](./02_VOICE_AI_DOMAIN.md) · [03 Backend](./03_TECHNICAL_BACKEND_INFRA.md) · [04 Product](./04_TECHNICAL_PRODUCT_FRONTEND.md) · [05 Evals](./05_LLM_EVALS_AND_OBSERVABILITY.md) · [06 Competitors](./06_COMPETITORS_AND_MARKET.md) · [07 Behavioral](./07_BEHAVIORAL_AND_QUESTIONS.md)

Everything about the company. This is the most important file. Every other answer you give in the interview should be downstream of what's here.

---

## The pitch (memorize verbatim)

**One-liner**: "Hamming is the complete QA platform for voice AI agents — pre-deployment simulation and post-deployment monitoring. The flight simulator for voice agents."

**Elevator (30 seconds)**:
> Hamming automates QA for voice AI agents. Voice agents are probabilistic systems — STT, LLMs, TTS, and telephony all introduce variability — so small changes to prompts, models, or infra create silent regressions that manual testing can't catch. Hamming runs thousands of simulated calls in parallel, evaluates them holistically against the caller's goal, and continuously monitors production calls with audio-native evals. We were first to market in voice agent QA, defined the category, and our platform has analyzed 4M+ calls across 10K+ agents.

**Founder's framing (from CEO blog posts, podcasts, interviews — memorize 2–3 verbatim)**:
> "Voice is a universal API for people. Voice agents are just becoming possible. They will be unreliable. Therefore, testing is very important. That's the math." (Frontlines podcast)

> "We always wanted to do voice — YC was the right time to go all in and make sure these voice agents are stable, so the next Air Canada or Chevy incident doesn't happen." (AIMinds podcast)

> "At Tesla… we had an internal simulation rig that would let the FSD team make changes and test before launching to prod. We're productizing the core insights from Tesla FSD, Citizen, and Anduril around safety and reliability."

> "The first step is to detect errors and to observe. The ideal version is having no human in the loop — self-healing, self-deporting voice agents. That's the holy grail."

> "Our vision is to be the trust and safety layer for conversational voice — Siri, Sonos, whatever."

> "Marketing is really secondary. The value we're delivering has just to be so profound."

> "You launch before you feel ready and build with customers."

> "This year folks are building MVPs. In 2025, everyone is going to be focused on reliability, governance, and clear guardrails." (2024 → 2025 thesis)

> "Silent vendor updates are the norm — OpenAI updates GPT, Deepgram tweaks Nova, ElevenLabs refines voice synthesis — small changes compound into noticeable quality degradation." (drift thesis)

> "Drive-throughs are the hardest. Poor audio, fast ordering, codes ('number one, number seven'), allergies — miss an allergy and that's a lawsuit." (the Lilac Labs example)

> "Reliability is the moat in voice AI. That's our whole job."

> "If your iteration loop depends on eyeballing a few examples, you don't have a reliable system yet."

> "More experiments = more reliability = more retention for AI products."

---

## Origin and timeline

- **Founded**: January 2024.
- **Founders**: Sumanyu Sharma (CEO), Marius Buleandra (technical co-founder).
- **YC batch**: S24 (Summer 2024). YC primary partner: Gustaf Alstromer.
- **Public launch**: August 15, 2024. First to market in voice agent QA.
- **TechCrunch coverage**: September 2024.
- **Seed round**: $3.8M, December 18, 2024. Axios also covered it.
- **Competitor entry**: First major competitor launched on Product Hunt Dec 4, 2024. Many entered in 2025 and beyond.
- **Engineering culture**: prod deploys 4×/day; team of 8 (per YC page); ranked #1 on workweave.ai.
- **Locations**: San Francisco HQ. Hiring SF / Austin / London / remote North America. US citizen/visa only for current roles.

---

## Founders

### Sumanyu Sharma — Founder & CEO

- **Previously**: Head of Data at Citizen (May 2019 – Sep 2022) — Founders Fund / Sequoia / 8VC backed personal safety app. Quadrupled MAU, bootstrapped revenue from $0 → millions ARR in under 6 months.
- **Before that**: Senior Staff Data Scientist at Tesla. Built and scaled an AI-powered sales program to $100Ms in revenue per year.
- **Education**: BASc, University of Waterloo. Dean's list. Engineering honors. First-author AI paper as an undergrad on medical image search.
- **Twitter/LinkedIn handle**: `sumanyusharma`. Email surfaced publicly: `sumanyu@hamming.ai`, `sales@hamming.ai`.
- **Public theses (memorize)**:
  - Experimentation drives reliability. More experiments = more growth = more retention.
  - LLMs-as-judges are the fastest way to shorten the eval feedback loop.
  - Reliability comes from fast detection, clear ownership, and regression coverage that grows every time something breaks.
  - "Perfect" demos fail in production for operational reasons: noisy audio, interruptions, latency drift, ASR updates, brittle integrations.
  - When systems are customer-facing and high-stakes, you either build the infra to catch problems early or you deal with the consequences in production.

### Marius Buleandra — Co-founder

- **Previously**: Data infrastructure at Anduril Industries; user growth at Citizen alongside Sumanyu; founding engineer at Spell (MLOps startup acquired by Reddit).
- **Note**: Per public reporting in a Coval comparison piece, Marius reportedly transitioned to Anthropic by early 2026. **Do not bring this up unprompted.** If asked, "I saw something about it publicly, I'd love to learn more about how the team is set up today" is safe.

---

## Funding and investors

**Seed round** — $3.8M, Dec 18, 2024 (plus ~$500K YC seed earlier → ~$4.3–4.5M total).

**Lead**: Mischief — Lauren Farleigh (Co-founder & GP), Nate Abbott (GP), Dustin Moring (GP).

**Other funds**: Y Combinator, AI Grant, Pioneer, Coalition Operators, Coughdrop, NEA.

**Notable angels** (memorize ~10):
- Zach Perret — Co-founder & CEO of Plaid
- Hiten Shah — CEO of Crazy Egg
- Michael Stoppelman — Former SVP Engineering, Yelp
- Richard Aberman — Co-founder, WePay
- Kulveer Taggar — Founder & Investor, Phosphor Capital
- Ran Makavy — Founder of Snaptu (acquired by Facebook)
- Max Kolysh — Co-founder, Dover
- Lawrence Lin Murata — CEO & Co-founder, Slope
- Kerry Wang — Partner, Accel
- Sisun Lee — Product & GTM, Aven
- Eric Pollmann — Co-founder, ClearBrain
- Plus 30+ more including operators from Tesla, Notion, xAI, Jane Street, etc.

**Quote to remember**: Lauren Farleigh (Mischief) said testing and governance tools haven't caught up to what developers actually need. That's the gap Hamming fills.

---

## What the product actually does

Three pillars: **Simulate → Evaluate → Monitor**. Memorize the features under each.

### Pillar 1 — Simulation (pre-deployment)

- **Agent import**: one-click for LiveKit, Pipecat, ElevenLabs, Retell, Vapi, Hopper. Also supports any agent via SIP number dial-in or REST API.
- **Auto-generated test scenarios**: paste an agent's system prompt; Hamming analyzes it and generates hundreds of scenarios — happy paths, edge cases, adversarial inputs, accent variations, background noise. **Hamming pioneered automated scenario generation for voice agents.**
- **1,000+ concurrent call stress testing** with realistic voice characters across 65+ languages and regional accents. 1K+ calls/minute throughput.
- **Realistic caller behavior simulation**: interruptions, barging in mid-sentence, long silences, background noise, elderly callers, fast/slow speakers, emotional conversations.
- **DTMF + IVR emulation**: simulates IVR menus and sends DTMF tones to test legacy-system handoffs.
- **Red-teaming suite**: curated safety tests for prompt injection, jailbreak attempts, PII leakage — patterns learned from many production deployments.
- **Character generation from production**: 1-click conversion of any production failure into a replayable test case with caller audio, ASR text, and expected intent preserved.

### Pillar 2 — Evaluation (the hard technical core)

- **Audio-native evals**: analyzes the audio directly, not just transcripts. Catches tone, latency spikes, voice quality, prosody issues that transcript analysis misses. **95–96% agreement with human evaluators** (their stated number — memorize).
- **Goal-oriented (holistic) scoring**: did the caller's goal get accomplished? Not "did each turn match a script?". Turn-by-turn matching is brittle and breaks constantly because real conversations take many paths.
- **Two-step LLM-as-judge pipeline** using higher-quality models. The two-step structure plus higher-quality judges is what gets the 95–96% number, vs. cheaper-LLM platforms that produce inconsistent pass/fail reasoning.
- **50+ built-in metrics** across three dimensions:
  - **Conversational**: time-to-first-word, turn-taking latency, talk-to-listen ratio, monologue detection, interruption handling, repetition, hallucinations.
  - **Expected outcomes**: did the agent collect required info, complete the booking, resolve the issue, route correctly?
  - **Compliance guardrails**: safety violations, prompt injection attempts, policy breaches, PII leak, jailbreak attempts.
- **Custom metrics**: unlimited custom scorers — compliance scripts, accuracy thresholds, sentiment targets, domain-specific criteria.
- **Override AI scores**: when their scores disagree with your definition of "good", you can override. The AI scorer learns from your feedback.

### Pillar 3 — Production monitoring

- **Production call replay (Scenario Rerun)** — convert any live conversation into a replayable test case with one click. Audio + timing + caller behavior preserved.
- **Heartbeats**: every few minutes, replay a golden set of calls to detect drift (model changes, infra incidents, prompt regressions) or outages. Email + Slack alerts when problems are found before customers do.
- **Real-time production scoring** — actively scores production outputs in real time and flags cases the team needs to double-click on.
- **OpenTelemetry-native ingestion**: natively ingests OTel traces, spans, and logs. Unified voice agent observability — testing, production monitoring, and debugging — in one place. Complements Datadog and existing observability stacks.
- **Speech-level analysis beyond transcripts**: caller frustration, sentiment shifts, emotional cues, pauses, interruptions, tone changes. How callers said things, not just what they said.

### Cross-cutting product surface

- **Voice + chat**: unified evaluation, metrics, and production monitoring for both modalities.
- **Detailed PDF reports**: shareable across teams for QA signoff, compliance, stakeholder reviews.
- **REST API for everything**: API-first, webhooks, GitHub Actions / Jenkins integration. Block bad prompts at PR time.
- **Prompt versioning + playground**: built-in versioning, instant retest after updates.
- **RBAC**: contractors only access testing environments, not production PHI.
- **SSO + single-tenant deployment**: customer-managed encryption keys, data residency US/EU/UK.

### Security and compliance

- **SOC 2 Type II certified**.
- **HIPAA-aligned + BAA available** for healthcare deployments handling PHI.
- **Single-tenant architecture** keeps customer systems out of PCI scope.
- **Audit logs exportable** to customer SIEM via webhooks.
- **US-only data residency** option for highest-sensitivity customers (plus EU/UK).

### Concepts/features you must be able to name

- **"Flight simulator for voice agents"** — their primary metaphor.
- **Shadow Mode for voice** — Tesla self-driving analogy. Every production failure becomes a test scenario automatically. Simulations predict reality with 95%+ accuracy.
- **Voice Agent Simulation Engine** — the underlying engine.
- **Scenario Rerun** — one-click production-to-test conversion.
- **Heartbeats** — golden-set replay every few minutes for drift detection.
- **Regression Detection Framework** — their post-deployment behavioral drift detection.
- **Audio-native evals** — analyze audio, not transcripts.
- **Goal-oriented evaluation** — caller-goal accomplishment, not turn-by-turn matching.
- **Two-step evaluation pipeline** — why their LLM-as-judge achieves 95–96% human agreement.
- **AgenticMCP** — Synthpop customer uses this term re Hamming's test infrastructure.

---

## Hamming's three product evolution moments

You should understand the company arc:

1. **Prompt Optimizer (2024)** — saved 80% of manual prompt engineering effort.
2. **LLM Experimentation Platform** — make RAG and AI agents reliable; offline evals + production scoring + golden datasets from production traces; root-cause retrieval vs reasoning vs tool-call failures.
3. **Automated AI Voice Agent Testing (current)** — "Character AI for voice testing". Created hundreds of characters that simulate real users; measures whether the character successfully accomplishes the task (orders a vegan burger, cancels next week's appointment, etc.).

The arc: **prompts → RAG/agents → voice agents.** Each layer required deeper evaluation infrastructure than the previous. Voice is the hardest because audio adds an entirely new dimension on top of the LLM problem.

---

## Stack (memorize verbatim)

From the public job description:

**App**: Next.js, TypeScript, Tailwind.
**AI**: OpenAI, Anthropic, STT/TTS providers.
**Realtime/Orchestration**: LiveKit, Pipecat/Daily, Temporal.
**Infra/DB**: AWS, k8s, PostgreSQL, Redis, Terraform.
**Observability**: OpenTelemetry, SigNoz.

This is **the** answer if asked "what's the stack?" — recite it cleanly.

---

## Customer roster (memorize 5–6 with stats)

| Customer | Vertical | What Hamming does for them | Quoted numbers |
|---|---|---|---|
| **Podium** | Customer engagement / SMB | Load-test 1,000+ concurrent calls, multi-language consistency | "drives revenue", "no errors" |
| **Bland Labs** | Voice agent platform | Pre-deployment scenario coverage in many languages | 200+ pre-deploy tests, 0 compliance failures, 3× faster deployments |
| **Grove AI** | Healthcare (clinical) | HIPAA-compliant patient-safety call testing | 165K+ calls analyzed, 97% patient satisfaction, 24/7 monitoring |
| **Smith.ai** | AI receptionists | Test thousands of scenarios from appointment scheduling to emergency escalations | 3,500+ clients served reliably |
| **NextDimensionAI** | Voice AI | 500+ daily test calls vs. ~20 manual previously | 99% production reliability, 40% latency reduction, 15-min eng onboarding |
| **Mia Labs** | Automotive dealerships | 4–5× parallel testing across hundreds of dealership deployments | 4–5× faster testing |
| **Basata** | Healthcare AI | Programmatic API-based test generation | 90 min → 15 min testing time, "6× faster" |
| **Lilac Labs** | Drive-thru | Automated drive-thru order testing including allergies, dietary restrictions | — |
| **PurpleFish** | High-volume recruiting | Call quality reports flagged subtle screening flaws | More fair, robust, engaging |
| **Synthpop** | Healthcare | AgenticMCP-driven test infra across patient flows | "Proactive discovery is the #1 most useful thing" |
| **11x** | AI workforce | Voice agent QA | (publicly named) |
| **Luma Health** | Healthcare | Voice agent QA | (publicly named) |

---

## Partnerships

- **Cisco** — formal commercial partnership. **Webex App Hub listing**. White-glove onboarding, pre/post-deployment monitoring + governance for Cisco's AI customer-experience suite. Cisco owns Webex AI Agent — enterprise distribution.
- **Retell AI** — strategic partnership for real-time monitoring and automated testing.
- **Fluents.ai** — bidirectional partnership. Fluents customers get access to Hamming; Hamming customers get 15% off Fluents' AI Voice Agents workflows.
- **Native integrations**: LiveKit, Pipecat, ElevenLabs, Retell, Vapi, Hopper.
- **Observability integrations**: OpenTelemetry (native ingestion). Complements Datadog.
- **Sentiment**: Hume AI integration — real-time emotional characteristics monitoring (pitch, tone, rhythm) in production calls.

---

## Research and IP

### Bug In The Code Stack (BICS) — their published research

Open-source benchmark at `github.com/HammingHQ/bug-in-the-code-stack` (33 stars). "Needle in a haystack" for code: place a syntactic bug in a 500-token to 16K-token Python codebase, ask the LLM to find the line number and bug type, average across 25 runs.

**Headline findings (memorize)**:
- GPT-4o highest accuracy across all context lengths and target depths.
- GPT-4-Turbo close second.
- Gemini 1.5 Pro performance stays constant across all context lengths and target depths (validates Google's claim).
- Codestral 22B punches above weight — on par with GPT-3.5-Turbo and Llama3-70B despite being much smaller.
- LLMs do worse on BICS than on BABILONG (text-based) at the same context length — code is harder than text for long-context retrieval.
- Generally longer context = lower accuracy, but with exceptions.
- Claude 3 Opus and GPT-3.5-Turbo are most sensitive to bug placement; GPT-4-series least sensitive (which signals robustness).

**Why this matters in an interview**: shows Hamming's depth in eval methodology and long-context model evaluation. The methodology — adversarial needle insertion, depth/length sweeps, accuracy-as-metric over many runs — is the same shape as their voice eval methodology.

**Authors**: Bingxu Hu and Sumanyu Sharma helped structure experiments.

### Other public research / blog assets

- **RAG Debugging** — separating retrieval vs reasoning vs function-calling errors. Score each retrieved context on hallucination, recall, precision.
- **Prompt Optimizer** — self-improving prompt optimizer; auto-optimize prompts in minutes; "saves 80% of manual prompt engineering".
- **Voice Agent Analytics & Post-Call Metrics** — KPI definitions and formulas for FCR, containment, WER, MOS, latency percentiles.
- **Beyond Benchmarks** — synthetic benchmarks vs real reliability; ASR bottlenecks; future of production-ready voice QA.
- **Voice Agent Drift Detection** — STT/LLM/TTS layer drift; baseline establishment; continuous monitoring; alerting on quality degradation.

---

## The Voice Loop — their podcast

Hosted by Sumanyu. Weekly. Three editorial pillars (memorize):
- **Humans Behind the Machine**
- **Across the Voice Stack**
- **Systems That Scale**

Themes that have come up. Memorize the takeaways.

- **Lily Clifford (Rime Labs)** — "Beyond Benchmarks": why public TTS benchmarks miss real-world quality; enterprise deployment patterns. Strong reference point because Rime focuses on contact-center voices.
- **Brian Jeppesen** (35+ years in contact centers): customer effort beats NPS. Companies that deploy voice AI to reduce *friction* (not cut costs) see 390% ROI. QA your virtual assistant.
- **Ultravox** episode: why they moved from cascaded pipelines to speech-to-speech. GLM 4.6, audio-native training, Voice Agent Bench. Latency / reasoning trade-offs.
- **Versaia** (Netherlands voice agents): Dutch language support challenges, earning enterprise trust after the chatbot-failure era, Soniox as their multilingual STT secret weapon.
- **Audio quality bottleneck episode**: input audio quality is one of the biggest bottlenecks in voice AI. Device, environment, transmission layers all degrade ASR.
- **"Beyond Benchmarks"** episode (the meta-theme): voice AI is moving past synthetic benchmarks toward real reliability. ASR remains a bottleneck. The future is production-ready QA.

**Dropping a podcast reference well**: "I listened to the Lily Clifford episode of The Voice Loop — the point about public TTS benchmarks missing what actually matters in deployment really stuck. It's exactly the gap Hamming closes for the full stack."

---

## Hamming's positioning lines (memorize)

If asked "what makes you different from X?", these are the precise lines:

- "Audio-native evals — we analyze audio directly, not just transcripts. 95–96% agreement with human evaluators."
- "Production call replay — convert real production failures to regression tests with one click."
- "We pioneered automated scenario generation for voice agents."
- "1,000+ concurrent call stress testing with realistic voice characters, accents, and background noise."
- "4M+ calls analyzed, 10K+ agents monitored — one of the longest track records and largest datasets in voice agent QA."
- "The only complete platform — every capability competitors specialize in, plus features they don't have."
- "90% win rate in head-to-head bake-offs."
- "First test report in under 10 minutes."
- "SOC 2 Type II, HIPAA + BAA, single-tenant, US/EU/UK data residency — built for regulated industries."

---

## Press, public mentions, accolades

- **TechCrunch** — September 2024 coverage of launch.
- **Axios** — covered the $3.8M seed round.
- **Devin case study** — Hamming featured as one of the showcase customers.
- **OpenAI Dev Day** — Hamming on the "100 billion token list" (top OpenAI API customers).
- **YC primary partner**: Gustaf Alstromer.
- **workweave.ai** — eng team ranked #1.

---

## Things the company explicitly cares about (from job descriptions)

Re-read these. They are the value-system you should mirror.

- **"Own product features end-to-end: spec → prototype → ship → iterate."** (PE role)
- **"Build core customer workflows: test creation, scenario management, evaluation results, analytics, debugging, triage."** (PE)
- **"Turn messy, high-dimensional data (calls, transcripts, tool events, traces, eval outputs) into product experiences that are obvious and actionable."** (PE)
- **"Maintain high engineering velocity while keeping craftsmanship: clean APIs, strong abstractions, excellent UI polish."** (PE)
- **"Own core services in TypeScript/Node.js and Python that orchestrate LiveKit, Temporal, STT/TTS, and LLM tooling."** (BE)
- **"Scale 1 → N → 100×: take what works today and harden it for 10K parallel calls with 99.99% uptime."** (BE)
- **"Level-up observability: deepen OpenTelemetry/SigNoz and trace-first practices to shrink mean-time-to-truth in prod."** (BE)
- **"Closed-loop reliability: turn prod failures into auto-generated tests and blocked deploys."** (BE)
- **"Trace-everything culture: make 'what happened?' a 30-second question, not a war room."** (BE)
- **"Outcomes over output. Demo early. Own incidents. Direct, candid, respectful communication."** (BE — company-wide)
- **"Power user of Cursor/Zed/Devin and were using code-gen before it was cool."** (BE)
- **"Have intuition for what current-gen LLMs can/can't do — and what tomorrow's models will unlock."** (BE)
- **"Think independently, grind with customers, and do whatever it takes — without dropping the quality bar."** (BE)

When you tell stories, you want to be hitting these phrases.

---

## Talking points only-you-have-noticed (signal differentiators)

Sprinkle 1–2 of these to show you actually did the homework. Do not force them.

- "Your launch arc is interesting — prompt optimization, then RAG/agent reliability, then voice. Each layer needed a deeper eval substrate than the last."
- "I read the BICS benchmark — what jumped out is the same methodology you use for voice: adversarial needle insertion, depth/length sweeps, accuracy over many runs. Did the methodology actually transfer?"
- "The Tesla Shadow Mode analogy is the right one — production failure → regression test in one click is the same closed-loop reliability model."
- "Customer mix tells a story — heavy in healthcare (Grove, Synthpop, Luma Health, Mia Labs) and high-volume customer engagement (Podium, Smith.ai). The compliance + scale combination is exactly where reliability infra has the highest willingness to pay."
- "I noticed The Voice Loop hits the same theme — ASR is the bottleneck, not the LLM. Brian Jeppesen's customer-effort beats NPS framing resonates."
- "Sumanyu uses Lilac Labs as his go-to hardest-domain example — drive-thru with allergies, codes, static — and 'miss an allergy and that's a lawsuit' is exactly the framing that explains why the audio dimension matters and why holistic eval beats turn-by-turn."
- "The 4-type drift framework — STT / LLM / TTS / behavioral — plus the silent-vendor-update insight that drift compounds to 15–20% over 90 days is the most underappreciated reliability story in voice. It's the part that explains why this isn't a 'better model' problem."
- "Sumanyu's framing on AIMinds — that the holy grail is self-healing voice agents with no human in the loop — is a 5-year vision the platform actually has the substrate to deliver. Detection is just step one."

---

## Key questions an interviewer might ask (Hamming-specific)

1. **What does Hamming do, in one sentence?** → Use the one-liner.
2. **Why is voice AI hard to test?** → Probabilistic stack, audio dimension, infinite scenarios, silent regressions from any layer (STT, LLM, TTS, telephony).
3. **Why now?** → 2024 was the year of the voice agent prototype. 2025+ is reliability. Compliance frameworks (HIPAA, SOC 2, PCI) weren't written for AI and are catching up. Enterprise won't deploy without QA infra.
4. **What's the most technically interesting part of the product?** → Audio-native evals + production replay → closed-loop regression growth. Pick one and go deep.
5. **Who do you compete with and how do you win?** → Cover in `06_COMPETITORS_AND_MARKET.md`.
6. **How does Hamming evaluate calls?** → Holistically. Did the caller's goal get accomplished? Two-step LLM-as-judge using higher-quality models = 95–96% human agreement. 50+ built-in metrics + unlimited custom scorers.
7. **What's a heartbeat?** → Golden-set replay every few minutes for drift detection across STT/LLM/TTS layers. Slack/email alerts before customers complain.
8. **What's Shadow Mode for voice?** → Tesla self-driving analogy. Every production failure auto-converts into a test scenario. Simulations predict reality with 95%+ accuracy.
9. **What stack do you use?** → Recite the stack from this file.
10. **Why would you join Hamming over $other_voice_AI_startup?** → Reliability is the moat in voice. Hamming was first to market, has the largest dataset, the most complete platform, and the eng-velocity culture (4× deploy/day, #1 on workweave). The category itself was defined here.
