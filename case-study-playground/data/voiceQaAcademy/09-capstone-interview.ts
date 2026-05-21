import type { QaLesson } from "@/lib/voiceQaTypes";

export const capstoneInterviewLesson: QaLesson = {
  slug: "09-capstone-interview",
  order: 9,
  title: "Interview Practice Lab",
  emoji: "🎯",
  sourceLabel: "Capstone — all sources synthesized",
  oneLineWhy:
    "Drill the answers, the architectures, and the failure-mode reasoning under time pressure. In a real interview you may use AI agents — practice means owning the explanation, not the autocomplete.",
  estimatedMinutes: 75,
  phase: "capstone",
  prerequisites: ["Lessons 0–8 (you can speak to every section without notes)"],
  learningObjectives: [
    "Deliver the 60-second master narrative that links all eight sources into one architecture",
    "Whiteboard a complete voice QA system end-to-end in 15 minutes",
    "Answer 10 representative interview prompts with structured, time-bounded answers",
    "Use AI agents to stress-test your design without surrendering ownership of the reasoning",
  ],
  theory: [
    {
      heading: "1. How to use this capstone",
      body: `This lesson is a **drill ground**, not a content dump. The goal is muscle memory under pressure.

**Practice routine (90 minutes total):**
1. **10 min — Read aloud the master narrative.** Three repetitions. Time yourself; target ≤60 seconds.
2. **20 min — Read aloud tab.** Walk every line until the cadence is natural.
3. **20 min — Flashcards.** Until ≥90% known.
4. **40 min — Interview questions tab.** Pick 5 random prompts; answer each aloud (no notes) before opening the strong-answer bullets. Compare. Repeat any you missed.

**Use of AI agents (the realistic interview environment):**
- AI can draft scorer code, brainstorm adversarial personas, summarize trade-offs — fine.
- AI cannot replace your ability to explain *why* you made a design choice. Interviewers grade reasoning, not autocomplete.
- Always be ready to answer: "What did you ignore? What would you do differently with 10× the budget?"

**Self-grading rubric (use after every practice question):**
- ✅ Named ≥3 metrics with thresholds.
- ✅ Distinguished regression vs adversarial vs production-derived.
- ✅ Verified task success against world state, not transcript.
- ✅ Mentioned the closed loop or its mechanics explicitly.
- ✅ Owned at least one trade-off (cost, latency, coverage).`,
      confidence: "fde-assumption",
    },
    {
      heading: "2. The master narrative (60 seconds)",
      body: `Memorize this. Re-spool it when the interviewer asks "how would you build voice agent QA at Hamming's scale."

> "I'd build voice QA in four phases.
>
> **First, define success.** Extract scenarios and pass/fail criteria from the system prompt and the top production intents. Each scenario gets an evaluation plan with per-turn checks, multi-turn checks, and scenario-level success verified against world state.
>
> **Second, simulate at scale.** LLM-driven user personas — varied across acoustic and behavioral dimensions matched to my real demographic — drive full-stack runs against the agent under test. Trace every span. Judge transcripts and audio with frozen judge models, calibrated quarterly against humans for κ ≥ 0.80.
>
> **Third, gate deploys.** A ~50-scenario regression suite runs on every PR with statistical comparisons against frozen baselines, per intent. Full suite + adversarial on staging. Same suite weekly on production because ~40% of regressions come from upstream model providers I don't control.
>
> **Fourth, close the loop.** Production observability uses the same scorers. Low-score traces flow to an annotation queue; real failures become new regression tests within 24 hours. The suite grows 10–20% per quarter from real production reality.
>
> That's Hamming's lifecycle, Langfuse's simulation, Braintrust's agent-level trajectory scoring, Coval's three layers, and MLflow's reproducible experiments — one system, different vocabulary."

If you say only this in an interview and nothing else, you have already separated yourself from 90% of candidates.`,
      confidence: "industry-pattern",
    },
    {
      heading: "3. The one whiteboard diagram",
      body: `When asked "design a voice QA system," draw this. Then expand any box on request.

\`\`\`
                            ┌─────────────────────────────┐
                            │   PROMPT + TOOL SCHEMA       │  ← source of truth
                            └──────────────┬──────────────┘
                                           │
                                           ▼
       ┌───────────────────┐     ┌────────────────────────┐
       │ Production logs   │────►│  Scenario / Dataset    │── versioned, tagged
       │ (anonymized)      │     │  (designed + adv + prod)│
       └───────────────────┘     └──────────────┬──────────┘
                                                │
                                                ▼
                                 ┌────────────────────────┐
                                 │  Simulator (user LLM)   │  cheap model
                                 └──────────────┬──────────┘
                                                │
                ┌──────────────┐                ▼
                │  Telephony / │     ┌────────────────────────┐
                │  WebRTC sim  │◄────│  AGENT UNDER TEST       │  full pipeline
                └──────────────┘     │  STT▶NLU/LLM▶tools▶TTS  │  with sandbox
                                     └──────────────┬──────────┘
                                                    │
                                                    ▼
                                     ┌────────────────────────┐
                                     │  Traces + audio         │
                                     │  (Langfuse / Braintrust)│
                                     └──────────────┬──────────┘
                                                    │
                                                    ▼
                                     ┌────────────────────────┐
                                     │  Scorers                │
                                     │  • deterministic rules  │
                                     │  • LLM-judge (frozen)   │
                                     │  • conversation-level   │
                                     │  • world-state checks   │
                                     └──────────────┬──────────┘
                                                    │
                          ┌─────────────────────────┴─────────────────────────┐
                          ▼                                                   ▼
              ┌────────────────────────┐                       ┌────────────────────────┐
              │  CI regression gate     │                       │  Online prod scorer     │
              │  (block on critical Δ)  │                       │  (sample 5% of traffic) │
              └────────────────────────┘                       └─────────────┬──────────┘
                                                                              │ low-score
                                                                              ▼
                                                                  ┌────────────────────────┐
                                                                  │  Annotation queue        │
                                                                  │  (humans label real bugs)│
                                                                  └──────────────┬──────────┘
                                                                                 │  new test
                                                                                 │  <24h
                                                                                 ▼
                                                                  back into Scenario / Dataset
\`\`\`

Six things to point at when you walk the diagram:

1. **The dataset is one box that pulls from three sources** (prompt, prod, adversarial design). One box, three feeders — easy to defend.
2. **The simulator and the production telephony share the agent interface** — you only maintain one agent contract.
3. **Scorers are layered** — deterministic, LLM judge, conversation-level, world-state. Different costs, different signals.
4. **CI gate and online scorer use the same scorers.** This is the precondition for the loop.
5. **The annotation queue is where humans live.** Calibration + low-score review + new-test promotion.
6. **The loop closes back to the dataset.** That's what makes this compounding rather than firefighting.

You should be able to draw this in 90 seconds and explain it in 3 minutes.`,
      confidence: "industry-pattern",
    },
    {
      heading: "4. Failure stories — prepare two real ones",
      body: `Interviewers love "tell me about a bug you found." Have **two prepared stories** that exercise different muscles. STAR format — Situation, Task, Action, Result.

**Story A — STT cascade (technical depth).**
- *Situation:* Healthcare scheduling agent failing 12% of calls in the elderly cohort; success looked fine globally.
- *Task:* Find the root cause before the client's board demo.
- *Action:* Sliced WER by accent and age bucket; found elderly slice at 19%. Listened to 10 audio samples; found Lisinopril → "listening pro" mis-transcription pattern. Added domain vocabulary boost; added 8 production-derived regression scenarios with the affected phrasings.
- *Result:* Cohort completion recovered to baseline; regression suite now catches the class of bug.

**Story B — Prompt regression with downstream cascade (judgment).**
- *Situation:* Prompt change improved median latency 20% but completion dropped 8% on next day's prod sample.
- *Task:* Decide rollback vs hold; in either case, prevent recurrence.
- *Action:* Sliced regression by intent — found refund flow dropped 22pp because the leaner prompt skipped a confirmation step; agent was "confirming" un-finalized refunds. Rolled back same day; wrote production-derived scenario; required tool-state verification in the regression gate going forward.
- *Result:* Rollback restored completion; new gate prevented two future prompts from re-introducing the pattern.

Both stories let you talk about: world-state verification, slicing, production-derived tests, statistical comparisons. Re-spool them in your own words; do not memorize verbatim or you sound rehearsed.`,
      confidence: "fde-assumption",
    },
    {
      heading: "5. Questions YOU should ask the interviewer",
      body: `Strong candidates ask sharp questions. The best ones reveal that you understand FDE context.

**Product / scale questions:**
- "What's the call volume per top-3 customer? That changes whether we lean A/B or pure regression."
- "Which industries are mostly on your roadmap? Healthcare and finance push compliance very early."
- "Do customers usually bring an existing observability stack (Langfuse, Braintrust, MLflow), or are they greenfield?"

**Process / FDE questions:**
- "How is success measured for an FDE engagement — time to first regression suite, customer-reported completion lift, something else?"
- "What's the typical handoff to the customer's in-house team after an FDE deployment?"

**Technical depth questions:**
- "How do you keep the judge calibrated as model providers update silently?"
- "What's the failure mode you see most often that you wish customers caught earlier?"

Asking these flips the interview into a conversation and lets you map your strengths to their real problems.`,
      confidence: "fde-assumption",
    },
  ],
  workedExamples: [
    {
      id: "cap-w1",
      title: "Worked example — 15-minute whiteboard for a HIPAA scheduling agent",
      scenario: "Design a complete QA system for a voice agent that schedules medical appointments. You have 15 minutes.",
      walkthrough: `**Minute 0–1 — Clarify.**
- "What's the call volume?" Get an answer (e.g. 5k/day, growing).
- "What systems of record? Epic? Athena?"
- "Which compliance regimes — HIPAA only, or also PCI for copays?"
- "What's the deploy cadence — weekly?"

**Minute 1–4 — Master narrative + draw the diagram (Section 3).**

**Minute 4–7 — Expand "Define success."**
- Extract intents from prompt: book, reschedule, cancel, confirm, FAQ.
- Compliance criteria: identity verify before PHI, recording disclosure ≤ 30s, no medical advice (regex deny list).
- Per-turn checks + scenario-level success verified against Epic appointments table (sandboxed).
- 50 regression scenarios across 6 categories (Lesson 6).

**Minute 7–10 — Expand "Simulate."**
- 5 personas (calm, rushed, elderly, ESL, adversarial); proportional to actual demographic.
- Acoustic axes: 3 noise levels × 3 accents on critical subset.
- Cheap simulator (gpt-4o-mini); pinned judge (gpt-4o-2024-08-06); cross-family.
- Parallel execution; 500-run suite under an hour.

**Minute 10–12 — Expand "Gate + observe."**
- PR: core_50 + statistical gate per intent.
- Staging: full + adversarial + audio sim.
- Weekly prod regression on baseline.
- Online scorer @ 5% sample → annotation queue → new test in 24h.

**Minute 12–14 — Edge cases / pushback.**
- "How do you avoid PHI in test data?" → Synthetic patients only in CI sandbox; production audio scrubbed before storage.
- "What about judge cost?" → LLM judge runs on full suite weekly; cheaper deterministic on every PR.

**Minute 14–15 — Close.**
- "Phase 1 ships the regression gate in week 2. Phase 2 adds the closed loop in week 4. Phase 3 expands adversarial coverage and adds A/B once volume supports it. Total: 6 weeks to mature."

The structure carries you. If you blank, return to the diagram and walk the next box.`,
    },
    {
      id: "cap-w2",
      title: "Worked example — using AI agents during interview prep without losing depth",
      scenario:
        "You are practicing the 'how do you handle judge drift' question. You have access to an AI agent. How do you use it well?",
      walkthrough: `**Bad use:** ask AI to write the answer; read it; nod; move on. You learn nothing; in the real interview you stall on follow-ups.

**Good use:**
1. Answer the question aloud yourself first (90 seconds).
2. Ask AI: "Critique my answer on judge drift. What did I miss? What follow-ups would a Hamming interviewer ask?"
3. Read AI's critique. Decide which points you accept (e.g. "you didn't mention inter-judge agreement").
4. Re-answer the question aloud incorporating fixes. No script.
5. Ask AI to play interviewer: "Ask me 3 follow-ups to my answer."
6. Answer each aloud. Cap each at 90 seconds.
7. Repeat in 24 hours; if you can't reproduce the answer from memory, the concept didn't stick — re-read the relevant lesson.

**Why this works:** AI is a sparring partner, not a ghost writer. Interviewers can always probe deeper than your script; only your understanding scales.

**Tips:**
- Ask AI for "3 questions you'd ask a candidate who said X." Cheap drilling of follow-ups.
- Ask AI to compress your answer — long answers signal lack of confidence.
- Ask AI to grade your answer against a rubric you wrote yourself (see Section 1 rubric).`,
    },
  ],
  commonMistakes: [
    {
      mistake: "Memorizing the master narrative verbatim and reciting it stiffly.",
      why: "Interviewers can hear a script; the answer feels brittle, and follow-ups expose the gaps under the recitation.",
      instead: "Internalize the shape (4 phases) and the key phrases; vary the words; adapt to the customer context the interviewer hints at.",
    },
    {
      mistake: "Listing 8 vendor names without showing you understand they implement the same loop.",
      why: "Looks like name-dropping; misses the real point that the architecture is shared across tools.",
      instead:
        "Lead with the loop, then name the vendor that fits each step in the customer's existing stack.",
    },
    {
      mistake: "Claiming you would 'just use AI' for everything during the interview.",
      why: "Interviewers grade reasoning, not AI fluency; this signals you don't own the design.",
      instead:
        "Show you can drive AI to stress-test your design (worked example #2), but make every decision and every trade-off explicit yourself.",
    },
    {
      mistake: "Skipping clarifying questions and diving into a generic architecture.",
      why: "Generic answers are forgettable; the customer-specific answer is what wins offers.",
      instead: "Always spend the first 60 seconds asking 3–4 sharp clarifying questions before you draw the diagram.",
    },
    {
      mistake: "No prepared failure story.",
      why: "Behavioral questions are guaranteed; cold-improvising them comes out vague and unverifiable.",
      instead: "Have two STAR-format stories ready that exercise technical depth + product judgment.",
    },
  ],
  keyTakeaways: [
    "Drill the master narrative until it's 60 seconds, adaptable, and uncrunchable.",
    "Be able to draw the one architecture diagram in 90 seconds and walk it in 3 minutes.",
    "Have two STAR failure stories prepared, each exercising a different muscle.",
    "Use AI as a sparring partner, not a script writer — explanation is the skill being graded.",
    "Always clarify before designing; specifics make answers memorable.",
  ],
  interviewBullets: ["Four phases: define success, simulate at scale, gate deploys, close the prod loop.",
    "'~40% of regressions come from upstream models — that's why weekly prod regression even on quiet weeks.",
    "'Same scorers offline and online — the precondition for compounding.",
    "'Verify success against world state, not transcripts.",
    "'Vendor names are interchangeable; the loop is universal.",
  ],
  readAloud: [
    "I build voice agent quality assurance as a closed loop, not a one time checklist before launch.",
    "First, I define success — scenarios derived from the system prompt and from production replays, with measurable per turn and scenario level criteria.",
    "Second, I simulate at scale with personas matched to the real user demographic across acoustic and behavioral dimensions.",
    "Third, I gate deploys with a fifty scenario regression suite that runs statistical comparisons against frozen baselines.",
    "Fourth, I close the loop — production traffic is scored with the same rubric, and low score conversations become new regression tests within twenty four hours.",
    "I always verify task success against world state — the calendar record or the payment ledger — never the agent's spoken claim.",
    "I run multi trial pass at k for regression because agents are stochastic and one run is an anecdote.",
    "I pin the judge model and judge prompt and recalibrate against humans quarterly because judge drift would silently move every score.",
    "Same scorers offline and online — that is the precondition for compounding excellence.",
    "If allowed I use AI agents to stress test my design — but I own every trade off explanation myself.",
  ],
  quiz: [
    {
      id: "cap-q1",
      question: "What is the last step of the universal QA loop, the one that makes it 'compounding'?",
      options: [
        "Delete the logs.",
        "Convert production failures into new regression tests, fed back into the dataset.",
        "Skip regression next week.",
        "Disable speech-to-text.",
      ],
      correctIndex: 1,
      explanation: "Closing the loop turns each production failure into permanent coverage, making the suite grow toward reality.",
      difficulty: "easy",
    },
    {
      id: "cap-q2",
      question: "Strongest single evidence that a voice agent actually completed 'refund $50':",
      options: [
        "Agent said 'all done.",
        "Payment provider sandbox shows refund record with the right amount and idempotency key.",
        "Short call duration.",
        "High BLEU score on agent reply.",
      ],
      correctIndex: 1,
      explanation: "World-state verification — the agent eval principle from Lesson 5.",
      difficulty: "medium",
    },
    {
      id: "cap-q3",
      question:
        "You have ~80 calls per day in production. PM asks for A/B between two prompts. Best answer:",
      options: ["Sure, results next week.",
        "'A/B needs ~1000+ calls per variant for statistical power; let's run a 200-scenario regression compare instead.",
        "'Pick whichever the founder likes.",
        "'Run with 10 calls per variant.",
      ],
      correctIndex: 1,
      explanation: "Honest about statistical power; offers an actionable alternative — exactly the FDE move.",
      difficulty: "medium",
    },
    {
      id: "cap-q4",
      question: "Best use of an AI agent during interview practice:",
      options: [
        "Have it write all your answers.",
        "Answer aloud yourself first, then ask AI to critique and play interviewer with follow-ups.",
        "Use it to memorize verbatim.",
        "Ignore it entirely.",
      ],
      correctIndex: 1,
      explanation: "Sparring partner > ghost writer; depth of reasoning is what the interview tests.",
      difficulty: "easy",
    },
  ],
  practice: [
    {
      id: "cap-p1",
      title: "Whiteboard the architecture cold",
      prompt:
        "Without notes, draw the full QA architecture (Section 3) on paper and explain each box aloud in under 3 minutes. Record yourself. Critique against the rubric.",
      timeMinutes: 10,
      successCriteria: [
        "All 9 boxes present",
        "Dataset → simulator → agent → traces → scorers → gate + online → annotation → loop closed",
        "Under 3 minutes",
        "Reasoning clear, not recited",
      ],
    },
    {
      id: "cap-p2",
      title: "AI stress-test session",
      prompt:
        "Use an AI agent to ask 5 sharp follow-ups to your master narrative. Answer each aloud without reading AI's generated text. Repeat any you stalled on.",
      timeMinutes: 25,
      successCriteria: [
        "5 follow-ups attempted",
        "Each answer under 90 seconds",
        "Handles at least 1 hostile / adversarial follow-up",
        "Self-rated against the Section 1 rubric",
      ],
    },
    {
      id: "cap-p3",
      title: "Two failure stories",
      prompt:
        "Rehearse your two STAR stories (Section 4 or your own). Time each to ≤2 minutes. Ensure each names: layer attribution, world-state verification, regression test added.",
      timeMinutes: 15,
      successCriteria: [
        "Two distinct stories",
        "STAR format intact",
        "Each ≤2 minutes",
        "Each names a regression test added at closure",
      ],
    },
  ],
  flashcards: [
    { id: "cap-f1", front: "Master loop (6 steps)", back: "Define → Simulate → Judge → Gate → Observe → Learn" },
    { id: "cap-f2", front: "Low traffic team priority", back: "Regression + monitoring; defer A/B until ~1000 calls per variant" },
    { id: "cap-f3", front: "Interview AI use rule", back: "AI critiques and drills; you own every reasoning step" },
    { id: "cap-f4", front: "Two prepared stories", back: "STT cascade (depth) + prompt regression rollback (judgment)" },
    { id: "cap-f5", front: "Open with clarifying questions", back: "Volume, compliance, existing stack, deploy cadence" },
    { id: "cap-f6", front: "Verify task success", back: "World state (CRM/calendar/ledger), not spoken claim" },
    { id: "cap-f7", front: "Self-grade rubric", back: "Metrics+thresholds; 3 layers named; world-state; closed loop; trade-off" },
  ],
  interviewQuestions: [
    {
      id: "cap-i1",
      question: "Design an end-to-end QA system for a voice agent that books medical appointments. What do you build first?",
      category: "system-design",
      difficulty: "hard",
      hints: [
        "Start by clarifying: volume, compliance regime, system of record.",
        "Lead with prompt → scenarios → criteria → world-state verification.",
        "Three Coval layers; CI gate; closed loop in 24h.",
      ],
      strongAnswer: [
        "Clarify volume, HIPAA scope, EHR (Epic/Athena), deploy cadence.",
        "Phase 1 (week 1–2): extract intents from prompt; 10–15 golden scenarios with eval plans verified against EHR sandbox; compliance regex deny-list and identity-before-PHI ordering.",
        "Phase 2 (week 3–4): simulator with 5 personas + acoustic variants; cheap user-sim + pinned judge; per-turn rule scorers + LLM judge calibrated quarterly.",
        "Phase 3 (week 5): CI regression of 50 scenarios on every PR; full suite + adversarial in staging; weekly prod baseline.",
        "Phase 4 (week 6): online scorer + annotation queue; production failures → new test in 24h.",
      ],
      followUps: [
        "How do you handle PHI in CI test data?",
        "What WER target do you set for elderly cohorts in noisy waiting rooms?",
        "Where do you sandbox the Epic integration?",
      ],
      aiAgentTip: "Use AI to generate 20 adversarial personas; you curate the 5 that match the customer's real demographic.",
    },
    {
      id: "cap-i2",
      question: "A prompt change improved latency 20% but completion dropped 8%. What do you do?",
      category: "technical",
      difficulty: "hard",
      hints: ["Slice by intent", "World-state verification", "Rollback criteria", "Statistical signal"],
      strongAnswer: [
        "Treat as a regression — 8pp completion >> 20% latency win for most products.",
        "Slice metrics by intent — find the worst affected flow (probably one that skipped a confirmation step).",
        "Replay failing trajectories; check if shorter replies omit world-state verification calls.",
        "Roll back same day; add production-derived scenarios; harden regression gate to include a world-state check on that intent.",
      ],
      followUps: [
        "How would you detect this before prod if staging traffic is tiny?",
        "What if leadership wants to ship anyway for the latency win?",
      ],
      aiAgentTip: "Use AI to cluster the failing transcripts by root cause; you validate the clusters with audio samples.",
    },
    {
      id: "cap-i3",
      question: "How is evaluating a voice agent different from evaluating a chatbot?",
      category: "technical",
      difficulty: "medium",
      hints: ["STT/TTS", "Latency as quality", "Barge-in", "Audio attachments"],
      strongAnswer: [
        "Adds STT/TTS as failure surfaces — sliced WER, prosody, mispronunciation of domain terms.",
        "Latency is a first-class quality metric; <1.7s TTFA healthy, >5s critical; component-level breakdown gated.",
        "Turn-taking and barge-in handling have no chatbot analog; require audio and timing.",
        "Same agent-eval principles for trajectories and tool/world-state success; voice just adds three layers.",
      ],
      followUps: ["First three dashboards you'd build day one?", "How do you handle accented WER fairly?"],
    },
    {
      id: "cap-i4",
      question: "Explain LLM-as-judge. How do you prevent judge drift?",
      category: "technical",
      difficulty: "hard",
      hints: ["Frozen model + prompt", "Calibration κ ≥ 0.80", "Evidence turns", "Inter-judge agreement"],
      strongAnswer: [
        "Judge is a strong LLM scoring a transcript (+ audio metadata) against an explicit rubric, output in JSON with per-criterion booleans, rationale, and evidence_turns.",
        "Calibrate against human-labeled subset; target Cohen's κ ≥ 0.80; recalibrate quarterly or after any judge change.",
        "Freeze judge model snapshot and judge prompt version for SLO scoring; record version per run.",
        "Cross-family judge to mitigate self-preference bias; randomize position when comparing pairs.",
      ],
      followUps: ["What other biases? How do you mitigate length bias?", "What if humans only agree at κ=0.60?"],
    },
    {
      id: "cap-i5",
      question: "What is production-derived testing and why does it matter?",
      category: "fde",
      difficulty: "medium",
      hints: ["Coval closed loop", "Observability prerequisite", "24h SLA"],
      strongAnswer: [
        "Observe production failures → analyze root cause → generate regression test → validate fix → monitor.",
        "Captures phrasing variants no script writer imagined ('update' vs 'change' address).",
        "Target: >80% of incidents get a corresponding test; SLA <24h from detection to test.",
        "Requires same scoring rubric in prod and pre-deploy; without that, comparison is meaningless.",
      ],
      followUps: ["How do you prioritize which failures become tests first?", "How do you avoid suite bloat?"],
    },
    {
      id: "cap-i6",
      question: "How would you explain your QA strategy to a customer CEO in 2 minutes?",
      category: "fde",
      difficulty: "medium",
      hints: ["Business outcomes", "Risk reduction", "No tool names"],
      strongAnswer: ["We test your voice agent the way users actually use it — at thousands of simulated calls before any change ships.",
        "'Every real production failure becomes a permanent test, so the system gets safer every week.",
        "'You get dashboards on completion rate, latency, and compliance — with automatic gates before go-live.",
        "'Think of it as continuous integration for software, adapted to probabilistic voice. Reduces risk and accelerates iteration.",
      ],
      followUps: ["What's the ROI timeline?", "How do you handle our PHI?"],
    },
    {
      id: "cap-i7",
      question: "Compare regression, adversarial, and production-derived testing.",
      category: "system-design",
      difficulty: "medium",
      hints: ["Coval three layers", "Promotion path", "Same scorers"],
      strongAnswer: [
        "Regression: ~50 known critical flows; gates every deploy; grows 10–20% per quarter.",
        "Adversarial: engineered edge cases — noise, accents, multi-intent, stress — matched to my real demographic.",
        "Production-derived: closes unknown-unknowns; converts incidents into permanent tests in <24h.",
        "Failures promote from adversarial/prod into regression; same scorer rubric across all layers.",
      ],
      followUps: ["How big should regression grow?", "When do you retire a regression test?"],
    },
    {
      id: "cap-i8",
      question: "Walk through MLflow-style conversation simulation for your agent.",
      category: "technical",
      difficulty: "hard",
      hints: ["ConversationSimulator", "agent(history)", "scorers", "tagged runs"],
      strongAnswer: [
        "Define dataset rows: goal, persona, criteria; version-tag them.",
        "Simulator drives user turns; agent consumes full conversation history exactly as production.",
        "evaluate() with ConversationCompleteness + UserFrustration + custom rule scorers + world-state checks.",
        "Log run with tags: agent_sha, dataset_version, judge_model — comparability is the precondition for regression.",
      ],
      followUps: ["Experimental status risk?", "How do you wrap behind an internal interface?"],
      aiAgentTip: "AI can boilerplate MLflow SDK code; you explain idempotency and how you sandbox external APIs.",
    },
    {
      id: "cap-i9",
      question: "Tell me about a time you found a non-obvious voice agent bug.",
      category: "behavioral",
      difficulty: "medium",
      hints: ["STAR", "Audio evidence", "Layer attribution", "Closed-loop fix"],
      strongAnswer: [
        "S: Completion dropped only on elderly cohort; global metrics looked fine.",
        "T: Find root cause before board demo.",
        "A: Sliced WER by accent + age; listened to audio; identified Lisinopril → 'listening pro' mis-transcription; added domain vocabulary boost and 8 production-derived regression scenarios.",
        "R: Cohort completion recovered; regression suite now catches the entire class.",
      ],
      followUps: ["What would you do differently?", "How did you avoid PHI in the new tests?"],
    },
    {
      id: "cap-i10",
      question:
        "Hamming sells voice agent testing. Position it vs an in-house build using Langfuse + custom scripts + MLflow.",
      category: "fde",
      difficulty: "hard",
      hints: ["Time to value", "Voice-native sim engine", "Production replay", "FDE service"],
      strongAnswer: [
        "In-house build: flexible but high integration cost (telephony, audio sim, judges, dashboards, CI, on-call).",
        "Hamming: voice-native concurrent call simulation, prompt→scenario auto-generation, one-click production replay, regression dashboards — substantial time-to-value advantage.",
        "Hybrid common: Hamming for sim + regression + replay; customer keeps existing observability and trace store.",
        "Decision factors: call volume, compliance regime, internal team size, deploy frequency.",
      ],
      followUps: ["Vendor lock-in concerns?", "How does Hamming's FDE engagement look?"],
      aiAgentTip:
        "Use AI to draft a build-vs-buy table you can present; you defend the assumptions with the customer's specifics.",
    },
  ],
  furtherReading: [
    { label: "Hamming — Voice Agent Testing Guide", url: "https://hamming.ai/resources/voice-agent-testing-guide" },
    { label: "Hamming — Testing Maturity Model", url: "https://hamming.ai/resources/voice-agent-testing-maturity-model" },
    {
      label: "Coval — Three-Layer Testing Framework",
      url: "https://www.coval.ai/blog/the-three-layer-testing-framework-for-voice-ai-regression-adversarial-and-production-derived",
    },
    { label: "Braintrust — Agent Evaluation", url: "https://www.braintrust.dev/articles/agent-evaluation" },
    {
      label: "MLflow — Conversation Simulation",
      url: "https://mlflow.org/docs/latest/genai/eval-monitor/running-evaluation/conversation-simulation/",
    },
  ],
};
