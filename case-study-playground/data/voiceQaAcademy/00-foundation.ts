import type { QaLesson } from "@/lib/voiceQaTypes";

export const foundationLesson: QaLesson = {
  slug: "00-foundation",
  order: 0,
  title: "Voice Agent QA from Zero",
  emoji: "🎙️",
  sourceLabel: "Synthesis (Hamming, Coval, Braintrust, industry)",
  oneLineWhy:
    "Before any tool or framework, you must understand what a voice agent really is, why testing it is fundamentally different from testing a web API, and the mental model that every later lesson builds on.",
  estimatedMinutes: 40,
  phase: "foundation",
  prerequisites: [
    "Comfortable reading basic Python and TypeScript",
    "Heard of LLMs, REST APIs, and the idea of unit tests — even if you have never written voice software",
  ],
  learningObjectives: [
    "Draw the full voice-agent pipeline (STT → NLU/LLM → tools → TTS → turn-taking) and name where each layer fails",
    "Explain why deterministic software-testing intuitions break for probabilistic conversational systems",
    "Recite Hamming's four evaluation layers and give one metric per layer with a target threshold",
    "Describe the universal QA loop (define → simulate → judge → gate → observe → learn) and place every later lesson inside it",
  ],
  theory: [
    {
      heading: "1. What a voice agent actually is",
      body: `Think of a voice agent as a **realtime pipeline** that ingests audio and emits audio while taking actions in the world. Here is the loop, end-to-end:

\`\`\`
user speaks → microphone → telephony / WebRTC
   → VAD (voice activity detection)        ← decides when user is "done talking"
   → STT (speech-to-text)                  ← turns audio into a string
   → NLU / LLM with tool-use               ← interprets intent, picks an action
   → backend tools (CRM, calendar, payments)
   → response text
   → TTS (text-to-speech)                  ← turns text back into audio
   → speaker / phone line                  ← user hears it
   → barge-in detector                     ← if user starts talking, interrupt TTS
\`\`\`

Each box is a separate model, service, or library — often from a different vendor (Deepgram for STT, OpenAI for the LLM, ElevenLabs for TTS, Twilio for telephony). Each one has its own latency budget, error modes, and version cadence.

**Key insight #1: a voice agent is not "an LLM that talks."** It is a small distributed system where the LLM is one component. If you only test the LLM, you are testing roughly one-fifth of what the user experiences.

**Key insight #2: it is realtime.** A 1-second latency feels like a hesitant friend. A 3-second latency feels broken. An 8-second latency makes users hang up. Latency is a quality metric, not just an infra metric.

**Key insight #3: it is bidirectional and interruptible.** Unlike a chatbot, the user can cut you off mid-sentence ("barge-in"). The agent must detect that, stop talking gracefully, and re-plan. This is the source of half the bugs in production.`,
      confidence: "industry-pattern",
    },
    {
      heading: "2. Why your software-testing intuitions break",
      body: `If you come from web/API engineering, you have absorbed three assumptions that all break for voice agents:

**Broken assumption A — "Same input, same output."**
A REST endpoint with input \`{a:1, b:2}\` always returns \`{sum:3}\`. A voice agent given the same audio twice can produce two different transcriptions, two different LLM responses, and two different TTS renderings — all valid, all subtly different. The same user *intent* can be expressed in dozens of ways: "I want to cancel," "Take me off the plan," "Just stop billing me." Your test suite cannot enumerate them all.

**Broken assumption B — "Pass or fail is binary."**
In traditional testing, the assertion \`actual == expected\` is true or false. For voice, "Sure, I can help with that — what is your account number?" and "Of course! Could I have your account number please?" are both correct, both pass the rubric, but neither equals the other. Regression is a **spectrum**: distributions of completion rates, latencies, and judge scores — not single diffs.

**Broken assumption C — "Bugs come from code changes."**
Hamming's deployment analysis found that **~40% of voice agent regressions come from upstream model providers** changing models silently (OpenAI ships a new \`gpt-4o\` snapshot; Deepgram updates an acoustic model). Your git history is empty. The system regressed anyway. This is why you must run a regression suite *weekly even when you did not deploy*.

So when an interviewer asks "how do you test a voice agent?" — the correct shape of an answer is: probabilistic, multi-layer, statistical, and continuous. Anyone who says "I'd write some unit tests" has not thought about it.`,
      confidence: "documented",
    },
    {
      heading: "3. The four evaluation layers (Hamming framing)",
      body: `Hamming, after analyzing 4M+ production calls, organizes voice quality into four layers. Think of them as a stack — failure in a lower layer cascades up.

**Layer 1 — Infrastructure.** Audio and component speed.
- Signal-to-noise ratio, codec/packet loss, jitter
- Component latency budgets: STT ~300–500ms, LLM ~400–800ms, TTS ~200–400ms
- End-to-end time-to-first-audio (TTFA): healthy <1.7s, critical >5s

**Layer 2 — Execution.** Did the agent follow its instructions?
- Prompt adherence (does it stay in character?)
- Intent classification accuracy (target >95%)
- Tool/slot extraction correctness
- Compliance behaviors (recording disclosure, identity verification before PHI)

**Layer 3 — User behavior.** Conversational dynamics.
- Barge-in recovery rate (>90%)
- Turn-taking timing — natural 1.5–2s between utterances
- Sentiment trajectory — is the user getting more frustrated?
- Talk-to-listen ratio — agent should not monologue

**Layer 4 — Business outcome.** Did the call deliver value?
- Task completion rate (>85%)
- First call resolution (>75%)
- Conversion / CSAT
- Escalation-to-human rate

**Why the layering matters.** If your task completion drops, you cannot fix it by tweaking the LLM prompt if the real cause is a 4s P95 latency in TTS — users were hanging up before the answer played. You must instrument every layer to attribute failure correctly.

This is the **one diagram you should always draw on the whiteboard** when asked about voice QA. Memorize the targets above; they come from Hamming's documented production data.`,
      confidence: "documented",
    },
    {
      heading: "4. The universal QA loop",
      body: `Every vendor in this course (Hamming, Langfuse, Braintrust, Coval, MLflow) implements some variant of the same six-step loop. If you remember nothing else, remember this:

\`\`\`
1. DEFINE   – per-scenario success criteria (not vibes)
2. SIMULATE – LLM-driven user or replayed real audio against the agent
3. JUDGE    – deterministic rules + LLM-as-judge on transcript + audio
4. GATE     – CI blocks deploy when metrics regress past threshold
5. OBSERVE  – production traffic monitored with the same metrics
6. LEARN    – production failures get converted into new test cases
\`\`\`

Notice it is a **loop**, not a checklist. Step 6 feeds back into step 1. Coval calls this "compounding excellence" — every production failure makes the next deployment safer.

**Mapping the vendors onto the loop:**
| Step | Hamming | Langfuse | Braintrust | Coval | MLflow |
| --- | --- | --- | --- | --- | --- |
| Define | scenarios from prompt | dataset rows | golden datasets | regression suite | test cases |
| Simulate | call orchestrator | OpenEvals user sim | voice cookbook | sim layer | ConversationSimulator |
| Judge | rules + LLM | judge prompts | scorers | voice evals | scorers (e.g. ConversationCompleteness) |
| Gate | CI integrations | dataset experiments | experiment compare | regression cadence | mlflow.evaluate runs |
| Observe | prod monitoring | tracing | online scorers | voice observability | tracking server |
| Learn | replay calls to scenarios | feedback → dataset | failures → dataset | production-derived layer | extract from sessions |

When you walk into the interview, draw this loop on the board first. Then the rest of the conversation is "where does each piece live in your architecture?"`,
      confidence: "industry-pattern",
    },
    {
      heading: "5. Metrics you must be able to quote on the whiteboard",
      body: `Memorize this table. It comes from Hamming's documented production analysis and should fall out of your mouth without thinking:

| Metric | Healthy | Critical | Why it matters |
| --- | --- | --- | --- |
| Task completion rate | >85% | <70% | The business outcome — did the user accomplish their goal? |
| Word error rate (WER) | <10% normal, <15% noisy | >15% | STT errors cascade into wrong tool calls |
| Time to first audio (TTFA) | <1.7s | >5s | Latency over ~3s feels broken |
| Barge-in recovery | >90% | <75% | Interruption handling is the #1 source of bad reviews |
| Error rate (system) | <1% | >5% | Crashes, timeouts, dropped calls |
| FCR (first call resolution) | >75% | <60% | Repeat calls = unhappy users + cost |
| Latency P95 | <3.5–5.0s | >5s | Tail latency is what users remember |
| Latency P99 | <8–10s | >10s | Worst-case bad reviews |

**FDE move (deserves its own line in the answer):** always pair a metric with **who cares about it**. The support lead cares about FCR. Compliance cares about disclosure pass rate. Infra cares about P99 latency. The CFO cares about cost per resolved call. A metric without an owner is just a dashboard widget.`,
      confidence: "documented",
    },
    {
      heading: "6. The vocabulary you must own",
      body: `Quick definitions you will rely on for the rest of the course:

- **Scenario** — a single test case: opening utterance + persona + success criteria. (Not a script — the simulated user can improvise within the persona.)
- **Persona** — character traits given to the simulated user: impatient executive, confused elderly caller, adversarial tester.
- **Evaluation plan** — the spec for one scenario: per-turn checks plus scenario-level success thresholds.
- **Golden dataset** — versioned curated set of scenarios. Treated like code: tagged, stratified, never used to train.
- **LLM-as-judge** — a strong LLM that scores another model's output against a rubric. Produces JSON like \`{passed, rationale, evidence_turns}\`.
- **Rubric** — the criterion definitions the judge uses. Pinned by version so scores are comparable over time.
- **Trace / span** — structured log of one turn or one tool call. Used for debugging the failure layer.
- **Regression suite** — the ~50 core scenarios run on every deploy.
- **Adversarial suite** — deliberately hostile or edge-case scenarios (noise, multi-intent, prompt injection).
- **Production-derived test** — a regression test generated from a real production failure.
- **Drift** — gradual degradation over time, usually from upstream model changes.
- **TTFA / barge-in / endpointing** — voice-specific timing terms you will need for Layer 3 questions.

If any of these are fuzzy, pause and re-read. Lesson 1 onward assumes them as background.`,
      confidence: "industry-pattern",
    },
  ],
  workedExamples: [
    {
      id: "fnd-w1",
      title: "Worked example — diagnosing a real failure across the four layers",
      scenario:
        "A pizza-ordering voice agent is failing 18% of orders. Support says users complain the agent 'keeps talking over me.' You have access to traces, transcripts, and audio. How do you attribute the failure?",
      walkthrough: `**Step 1 — Recognize this is a Layer 3 user-behavior signal.** "Talking over me" = barge-in failure. But you cannot fix Layer 3 without checking Layers 1 and 2 first; those cascade up.

**Step 2 — Look at Layer 1 (infrastructure) first.** Pull the traces:

\`\`\`python
# Pseudo-Python — analyzing 1000 failed calls
import statistics
ttfas = [trace.first_audio_ms - trace.user_end_ms for trace in failed_traces]
print("P50:", statistics.median(ttfas))      # 1450ms
print("P95:", sorted(ttfas)[int(len(ttfas)*0.95)])  # 4800ms
\`\`\`

P50 is healthy, but P95 is ~5s — borderline. Note it; keep going.

**Step 3 — Check Layer 2 (execution).** Were the tools called correctly? Look at intent classification confidence on the failing calls:

\`\`\`python
low_conf = [t for t in failed_traces if t.intent_confidence < 0.6]
print(len(low_conf) / len(failed_traces))   # 7% — not the main story
\`\`\`

Most failures had high intent confidence. So execution is mostly fine.

**Step 4 — Layer 3 (user behavior).** Now check barge-in metrics:

\`\`\`python
# barge-in events that the agent ignored (kept TTS playing)
ignored_bargein = sum(1 for t in failed_traces if t.user_spoke_during_tts and not t.tts_interrupted)
print(ignored_bargein / len(failed_traces))   # 64%
\`\`\`

There it is. The agent is not handling barge-in for the majority of failures.

**Step 5 — Root cause.** Open three actual audio files. You hear: user says "Actually, can you—" and the TTS keeps playing for another 2 seconds. The VAD threshold is too strict; it only triggers barge-in for utterances longer than 800ms.

**Step 6 — Fix and validate.**
- Lower VAD barge-in threshold from 800ms to 250ms.
- Add **barge-in recovery rate** as a CI metric (target >90%).
- Add 10 new regression scenarios with mid-utterance interruptions.
- Re-run regression: completion rate climbs from 82% to 91%.

**The lesson:** the four-layer framework is not academic. It tells you *where to look* and in *what order*. Without it, engineers waste days tweaking the LLM prompt for what is actually a VAD configuration bug.`,
    },
  ],
  commonMistakes: [
    {
      mistake: "I would just write unit tests on the LLM responses.",
      why: "Misses STT, TTS, latency, tool calls, barge-in, and the entire conversational layer. Also treats voice as deterministic.",
      instead:
        "Talk about the four-layer framework, simulated multi-turn callers, and end-to-end evaluation with audio in the loop.",
    },
    {
      mistake: "Quoting metrics without thresholds ('we measure latency').",
      why: "Says nothing. Every team measures latency. The signal is whether you know what good vs critical looks like.",
      instead: "We gate on TTFA P95 < 1.7s and alert at >5s, with per-component breakdown.",
    },
    {
      mistake: "Treating LLM-as-judge as obviously correct.",
      why: "Judges have bias (position, length, self-preference) and drift silently when the underlying model is updated.",
      instead:
        "Pin the judge model + prompt version, calibrate on a human-labeled set quarterly, and report agreement metrics.",
    },
    {
      mistake: "Skipping production observability and assuming pre-launch tests are enough.",
      why: "Production has accents, noise, and phrasing your test set cannot anticipate; ~40% of regressions come from upstream model changes you do not control.",
      instead:
        "Run the same evaluation rubric in production as in pre-deploy, and convert failures into new regression tests within 24 hours.",
    },
  ],
  keyTakeaways: [
    "A voice agent is a realtime distributed pipeline; the LLM is one of five+ components and each fails independently.",
    "Software-testing intuitions break: probabilistic outputs, spectral regression, and ~40% of failures from upstream provider drift.",
    "Hamming's four layers — infrastructure, execution, user behavior, business outcome — tell you where to look and in what order.",
    "Every vendor implements the same six-step loop: define → simulate → judge → gate → observe → learn.",
  ],
  interviewBullets: ["Voice agent quality is a stack with four layers; let me draw it.",
    "'Regression is a spectrum, not binary — I compare distributions of completion, latency, and judge scores, not strings.",
    "'~40% of regressions come from upstream model providers; that is why we run prod regression weekly even on quiet weeks.",
    "'Transcript-only QA misses latency, barge-in, and TTS prosody — I log audio attachments and timing for every turn.",
  ],
  readAloud: [
    "A voice agent is not a language model that talks — it is a realtime distributed pipeline where the language model is one of at least five components.",
    "Speech recognition, reasoning, tool calls, speech synthesis, and turn taking each fail independently and cascade upward.",
    "Traditional software testing assumes the same input always produces the same output. Voice agents violate that assumption.",
    "The same user intent can be expressed in dozens of ways, so regression must compare distributions of outcomes rather than exact strings.",
    "Roughly forty percent of voice agent regressions can come from upstream model providers changing models without telling you.",
    "Hamming's four layers are infrastructure, execution, user behavior, and business outcome — and they cascade, so I always check them in order.",
    "Latency above three seconds feels broken; latency above five seconds is a critical incident.",
    "The universal voice QA loop is define success, simulate callers, judge transcripts and audio, gate deploys in CI, observe production with the same rubric, and convert failures into new tests.",
    "When I walk into the whiteboard I draw the pipeline first, then the four layers, then the loop — every later answer plugs into one of those three diagrams.",
  ],
  quiz: [
    {
      id: "fnd-q1",
      question:
        "Why does the BLEU or ROUGE score fail as the primary metric for evaluating a voice agent's response quality?",
      options: [
        "Those metrics only work on English transcripts.",
        "Many valid phrasings achieve the same conversational goal; n-gram overlap with a single reference unfairly punishes valid variation.",
        "Voice agents never produce text, so n-gram metrics cannot be computed.",
        "They require a GPU cluster.",
      ],
      correctIndex: 1,
      explanation:
        "Conversational success is goal-oriented. Multiple legitimate responses share little overlap with any single reference string, so n-gram metrics under- or over-score them.",
      difficulty: "easy",
    },
    {
      id: "fnd-q2",
      question:
        "A call fails because the user said 'Actually never mind' mid-utterance and the agent kept talking for another 4 seconds. Which evaluation layer is the primary owner of this failure?",
      options: [
        "Layer 1 — Infrastructure",
        "Layer 2 — Execution",
        "Layer 3 — User behavior (turn-taking / barge-in)",
        "Layer 4 — Business outcome",
      ],
      correctIndex: 2,
      explanation:
        "Barge-in detection and graceful turn-taking are Layer 3 (user behavior). The downstream impact (user hangs up) shows in Layer 4, but the primary failure layer is Layer 3.",
      difficulty: "medium",
    },
    {
      id: "fnd-q3",
      question:
        "You shipped no code changes this week, but task completion dropped from 88% to 81%. What is the FIRST hypothesis you should investigate, based on Hamming's deployment data?",
      options: [
        "Your team accidentally pushed a regression — re-check git history.",
        "An upstream model provider (OpenAI, Deepgram, ElevenLabs) silently updated a model.",
        "Your dashboard is broken.",
        "The customer's users became less competent.",
      ],
      correctIndex: 1,
      explanation:
        "Hamming reports ~40% of voice agent regressions originate from upstream model provider changes. Weekly regression on production catches this even when your repo is unchanged.",
      difficulty: "medium",
    },
    {
      id: "fnd-q4",
      question: "Which step is MISSING from this loop: Define → Simulate → ??? → Gate → Observe → Learn?",
      options: ["Train", "Judge", "Deploy", "Sleep"],
      correctIndex: 1,
      explanation:
        "The universal QA loop is Define → Simulate → Judge → Gate → Observe → Learn. Judging (rules plus LLM-as-judge plus human calibration) is what turns conversations into pass/fail scores.",
      difficulty: "easy",
    },
    {
      id: "fnd-q5",
      question:
        "Why is it wrong to evaluate a voice agent using only the response transcript (no audio, no timing)?",
      options: [
        "Audio files are too large to store.",
        "Transcripts hide latency, prosody, barge-in handling, and TTS quality — all of which materially affect the user experience.",
        "Transcripts are illegal under GDPR.",
        "LLMs cannot read transcripts.",
      ],
      correctIndex: 1,
      explanation:
        "Half of voice-specific bugs (latency spikes, robotic TTS, ignored interruptions) only surface when you listen or measure timing.",
      difficulty: "medium",
    },
  ],
  practice: [
    {
      id: "fnd-p1",
      title: "Draw and explain the pipeline",
      prompt:
        "Without looking at the lesson, draw the full voice-agent pipeline from microphone to speaker. Label every box, the typical latency budget, and the one most common failure mode at each step. Then explain it out loud in 90 seconds as if to a peer.",
      timeMinutes: 10,
      successCriteria: [
        "Includes VAD, STT, LLM/NLU, tools, TTS, and barge-in detection",
        "Latency budgets numerically close to documented ranges",
        "At least one realistic failure mode per box",
        "Explanation under 90 seconds",
      ],
    },
    {
      id: "fnd-p2",
      title: "Layer-attribution drill",
      prompt:
        "For each of these failures, name the primary layer (1–4) and one metric you would check first: (a) agent confirms an appointment that was never written to the calendar API; (b) elderly caller's words are consistently mis-transcribed; (c) every call shows P95 TTFA of 6 seconds; (d) users abandon mid-call but never explicitly complain.",
      timeMinutes: 6,
      successCriteria: [
        "(a) Layer 2 execution — tool execution verification",
        "(b) Layer 1 infrastructure — WER for that demographic",
        "(c) Layer 1 infrastructure — TTFA P95",
        "(d) Layer 4 business outcome — abandonment / completion rate",
      ],
    },
    {
      id: "fnd-p3",
      title: "Map the vendors",
      prompt:
        "Take the six steps of the universal loop and write one sentence on how Hamming, Langfuse, Braintrust, Coval, and MLflow each support each step. (You may peek at the table once; then close it and reproduce.)",
      timeMinutes: 12,
      successCriteria: [
        "Names a real artifact per cell (dataset row, simulator, scorer)",
        "Distinguishes simulate from observe",
        "Identifies that all vendors converge on the same loop",
      ],
    },
  ],
  flashcards: [
    { id: "fnd-f1", front: "TTFA target (Hamming production data)", back: "<1.7s healthy; >5s critical" },
    { id: "fnd-f2", front: "Task completion target", back: ">85% healthy; <70% critical" },
    { id: "fnd-f3", front: "% regressions from upstream models", back: "~40% (Hamming deployment data)" },
    { id: "fnd-f4", front: "Universal QA loop, 6 steps", back: "Define → Simulate → Judge → Gate → Observe → Learn" },
    { id: "fnd-f5", front: "Hamming's four evaluation layers", back: "Infrastructure, Execution, User behavior, Business outcome" },
    { id: "fnd-f6", front: "Barge-in recovery healthy / critical", back: ">90% healthy; <75% critical" },
    { id: "fnd-f7", front: "Why transcript-only QA fails", back: "Hides latency, prosody, barge-in, TTS quality" },
    { id: "fnd-f8", front: "WER targets", back: "<10% clean audio; <15% noisy; >15% critical" },
  ],
  furtherReading: [
    { label: "Hamming — Voice Agent Testing Guide", url: "https://hamming.ai/resources/voice-agent-testing-guide" },
    { label: "Hamming — QA framework + checklist", url: "https://hamming.ai/resources/guide-to-ai-voice-agents-quality-assurance" },
  ],
};
