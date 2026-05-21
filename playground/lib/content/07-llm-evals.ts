import type { ModuleContent } from "@/lib/types";

export const llmEvals: ModuleContent = {
  slug: "llm-evals",
  title: "LLM Evals & LLM-as-Judge",
  emoji: "⚖️",
  oneLineWhy: "Hamming's entire wedge. Be able to explain the evaluation architecture and why classical NLP metrics fail.",
  estimatedMinutes: 35,
  role: "both",
  theory: [
    {
      heading: "Why classical NLP metrics fail for conversational AI",
      body: `BLEU, ROUGE, METEOR, BERTScore — all designed for tasks where there's a reference answer to compare to: machine translation, summarization. They compare n-gram overlap or embedding similarity.

For a voice agent, the same caller goal can complete via many valid paths and phrasings:

- "Sure, I can help with that. Can I have your account number?"
- "Of course — what's your account number?"
- "Yeah, no problem. Account number?"

All three are good. n-gram metrics see them as different. The same metrics will also score a wrong-but-fluent answer high if it overlaps the reference vocabulary. Total mismatch with what you actually want to measure.

Hamming's framing: voice agent quality has three dimensions (conversational, expected outcomes, compliance) and must be evaluated **holistically**, **goal-oriented**, and **on the audio**, not just transcript.`,
    },
    {
      heading: "Categories of LLM evaluation",
      body: `**Reference-based** — compare output to a known-good answer.
- Deterministic: exact match, regex, JSON schema, structural checks.
- Embedding similarity: cosine of output vs reference. Fuzzy but works for "did you stay on topic?".
- LLM-as-judge: ask another model "does this match the reference well?".

**Reference-free** — score output on intrinsic properties.
- LLM-as-judge: "rate this response on helpfulness 1–5 with rationale".
- Heuristic: response length, refusal detected, profanity detected.
- Structural: tool-call arguments valid, JSON parses.

**Pairwise / preference** — given two outputs, which is better?
- Used for model ranking. Cheaper to label than absolute scoring; lower variance.

**Pass/fail criteria suite** — a battery of yes/no checks per response:
- Includes greeting ✓
- Verified caller identity ✓
- Disclosed recording ✓ (compliance)
- Did not give medical advice ✓
- Stayed under 30s monologue ✓

This is what Hamming calls "goal-oriented evaluation". Each goal is a checkable criterion. A call passes if all criteria pass.`,
    },
    {
      heading: "LLM-as-judge — how it actually works",
      body: `Use a strong LLM to grade outputs from another model. Two-step pattern:

1. **Generate**: weak/cheap model produces an output.
2. **Judge**: strong/expensive model evaluates against criteria, emits a score + rationale.

Prompt template (simplified):
\`\`\`
You are an evaluator. Score the following voice agent response.

Criterion: [e.g. "Agent verified caller identity by asking for account number and date of birth"]
Conversation transcript: [...]

Output JSON:
{
  "passed": true|false,
  "rationale": "...",
  "evidence_turns": [1, 3]
}
\`\`\`

Good practice:
- **Chain-of-thought first, score last**. Asking for rationale first reduces position-bias.
- **Structured output** (JSON) for programmatic aggregation.
- **Cite evidence** — point at which turns the judgment is based on.
- **Calibrate on a labeled set** — score the judge against human labels; tune the prompt until 90%+ agreement.

Known biases:
- **Position bias** — when comparing two outputs, judges prefer the first one shown.
- **Length bias** — judges prefer longer outputs.
- **Self-preference** — GPT-judges prefer GPT-generated answers; Claude-judges prefer Claude.
- **Refusal bias** — judges over-penalize safety refusals or under-penalize them.

Mitigations:
- Randomize position; run both orders and average.
- Cap output length being judged.
- Use a different family for the judge than for the generator.
- Calibrate; periodically re-validate against human labels.`,
    },
    {
      heading: "The judge itself drifts",
      body: `If your judge is a third-party model (gpt-4o, claude-3.5-sonnet), it changes silently. Two months later your "pass rate" silently shifts because the judge became stricter or laxer.

Mitigations:
- **Frozen judge baseline**: keep a stable judge prompt + model version. Tie SLOs to that version.
- **Periodic recalibration**: every N weeks, run the judge on a stable golden set with known human labels; if disagreement creeps up, re-prompt or upgrade.
- **Inter-judge agreement**: run two different judges; if they disagree more than usual, flag.
- **Human spot checks**: 1–5% of judgments reviewed by humans; if drift detected, escalate.

This is the question to ask Hamming: "How do you keep your judge from drifting?" — Sumanyu has talked about this as a key issue.`,
    },
    {
      heading: "Golden datasets",
      body: `A golden dataset is a curated set of inputs (and sometimes expected outputs) used to evaluate model/system performance over time. Quality and stability are essential.

Construction:
1. **Real production data** — sampled or hand-picked failures and successes.
2. **Synthetic data** — generated to cover edge cases (rare accents, long names, allergy mentions in drive-thru).
3. **Customer-supplied** — the customer says "these 50 calls are the canonical hard cases for us".

Hygiene:
- Versioned. Each version has a release note.
- Stratified — include easy, medium, hard cases in known proportions.
- Refreshed periodically — but the *core* stays stable to track drift.
- Locked from production training. Never let your golden set bleed into LLM training (contamination).

Hamming's wedge: customers don't have to author scenarios from scratch — past production calls are the dataset. "Tesla Shadow Mode for voice."`,
    },
    {
      heading: "Regression vs drift detection",
      body: `**Regression detection**: did *my* change make things worse? Run golden set before and after a deploy; compare pass rates with statistical significance.

- Process: PR opens → CI runs eval suite → results compared to main branch → red if pass rate drops > N% or critical scenarios regress.
- Beta vs Champion: blue/green for prompts. Old prompt is champion; new is challenger. Run both on a sample; promote when challenger wins on metric X with statistical significance.

**Drift detection**: are external dependencies (provider models, vendor STT, voice quality) changing under me?

Hamming's 4 drift types (memorize):
1. **STT drift** — WER ↑, confidence ↓, domain-term accuracy ↓. Canonical example: "HIPAA compliance" → "hip compliance".
2. **LLM drift** — instruction-following degrades, format compliance breaks, persona shifts, response length creeps.
3. **TTS drift** — MOS score, prosody score, spectral consistency on the same reference phrases.
4. **Behavioral drift** — end-to-end metrics: containment, task completion, AHT trending wrong.

Heuristic: baseline + 10% deviation alerts.

The root cause Sumanyu emphasizes: **silent vendor updates**. OpenAI updates GPT silently. Deepgram tweaks Nova. ElevenLabs refines synthesis. Compounded, ~15–20% accuracy loss over 90 days if you're not actively detecting it.`,
    },
    {
      heading: "Audio-native evaluation",
      body: `Most evals operate on transcripts. Hamming's edge: evaluate the audio directly.

Why audio-native matters:
- **Prosody** — agent said "Are you sure?" but with the wrong intonation (sounded condescending). Transcript can't catch this.
- **Pauses** — long awkward silences between turns.
- **Speech-to-speech models** — there is no transcript layer to score. Audio is all you have.
- **Interruption handling** — was the barge-in smooth or did the agent talk over for 500 ms before stopping?
- **Voice quality** — TTS drift detectable only on the audio.

Implementation: a multimodal model (Whisper-like + reasoning) scores audio against criteria. Hamming reports 95–96% agreement with human evaluators.`,
    },
    {
      heading: "Guardrails — what they are vs aren't",
      body: `Guardrails are runtime checks on inputs and outputs.

Common types:
- **PII detection** — Presidio, Hamming's own redaction. Used for compliance.
- **Prompt injection detection** — Rebuff, NeMo Guardrails. Heuristics + classifier.
- **Jailbreak detection** — pattern-match + classifier.
- **Profanity / toxicity** — Perspective API, OpenAI moderation.
- **Topic adherence** — "stay on insurance topics" — small classifier or LLM judge.
- **Tool whitelisting** — agent can only call approved tools.
- **Output structure** — JSON schema validation, type checks.

Pre-call vs in-call vs post-call:
- **Pre-call**: validate config, ensure compliance is enabled.
- **In-call (runtime)**: redact PII before sending to LLM; check responses before sending to TTS.
- **Post-call (evals)**: deeper analysis, store as evidence, train future guardrails.

Important: guardrails *fail open* in voice — if the guardrail is slow, you'd rather degrade than block the call. So they sit on a parallel low-latency path with a fast-fail timeout.`,
    },
  ],
  analogies: [
    {
      title: "LLM-as-judge = AP exam grader",
      analogy: "AP English exams aren't graded by counting words or matching specific phrases. A trained grader reads the essay, applies a rubric, and assigns a score with rationale. LLM-as-judge is the same idea: a strong model is the grader, your rubric is the prompt.",
      technicalMap: "Generate → Judge. Judge gets transcript + criteria, returns score + rationale + evidence. Calibrate against human grades.",
    },
    {
      title: "Position bias = pizza taste test where you always like the first slice",
      analogy: "Blind taste tests notoriously favor the first sample because palate fatigue and anchoring. LLM judges have the same effect: when comparing two outputs, they over-prefer the first. Mitigate by randomizing order and averaging.",
      technicalMap: "Pairwise comparison: run both orders, average the scores. Or use absolute scoring instead of pairwise.",
    },
    {
      title: "Golden dataset = standardized test you take twice a year",
      analogy: "Same test, taken before and after a semester of teaching. If your score goes up, you learned something. If it goes down, something regressed. The test itself must stay stable for the comparison to mean anything.",
      technicalMap: "Versioned, stratified, contamination-free dataset. Run before/after deploys, weekly heartbeats, against vendor changes.",
    },
    {
      title: "Drift detection = your dentist comparing your X-rays year over year",
      analogy: "The dentist isn't looking at this year's X-ray in isolation — they overlay it with last year's. Slow drift only shows when you compare across time. Same for voice agents: weekly snapshots compared against rolling baselines.",
      technicalMap: "Replay golden set on a cadence; compare scores against rolling baseline; alert on z-score > 2 or 10% deviation.",
    },
    {
      title: "Guardrails = bouncer at a club, not the rules of the dance floor",
      analogy: "The bouncer checks IDs at the door, kicks out anyone causing trouble, watches the entrance. They don't decide what music plays. Guardrails are the bouncers of your LLM app — they filter PII, block injection attempts, enforce topic boundaries. They don't replace the model; they wrap it.",
      technicalMap: "Pre/in/post-call checks. PII redaction (Presidio), prompt-injection detectors (Rebuff), structural validators. Fail open in latency-sensitive paths.",
    },
  ],
  examples: [
    {
      title: "LLM-as-judge prompt (single criterion)",
      description: "A concrete prompt template Hamming-style.",
      code: `SYSTEM: You evaluate a voice agent's call against a specific compliance criterion. Be strict. Return JSON only.

CRITERION:
The agent must verify the caller's identity by asking for at least two of: full name, date of birth, account number, last 4 digits of SSN.

CONVERSATION TRANSCRIPT:
{{transcript}}

OUTPUT FORMAT:
{
  "passed": true|false,
  "rationale": "...",
  "evidence_turns": [<integer turn numbers>],
  "confidence": 0.0-1.0
}`,
      language: "text",
    },
    {
      title: "Two-step eval (TypeScript)",
      description: "Generate → Judge pipeline.",
      code: `async function evaluateCall(call: Call): Promise<EvalResult> {
  const criteria = await loadCriteria(call.scenarioId);

  const results = await Promise.all(criteria.map(async c => {
    const prompt = buildJudgePrompt(c, call.transcript);
    const out = await judgeModel.generate(prompt, { json: true });
    const parsed = JSON.parse(out);

    return {
      criterionId: c.id,
      passed: parsed.passed,
      rationale: parsed.rationale,
      evidence: parsed.evidence_turns,
      confidence: parsed.confidence,
    };
  }));

  return {
    callId: call.id,
    passed: results.every(r => r.passed),
    criteria: results,
    score: results.filter(r => r.passed).length / results.length,
  };
}`,
      language: "typescript",
    },
    {
      title: "Golden set replay (cron-style heartbeat)",
      description: "Weekly drift detection on a per-customer golden set.",
      code: `for each customer:
  for each call in customer.golden_set:
    replay call against customer.current_agent_endpoint
    record result
  pass_rate_this_week = mean(result.passed)

  baseline = rolling_avg(pass_rate, last 4 weeks)
  if pass_rate_this_week < baseline - 0.10:
    fire alert("drift detected", customer, dimension="behavioral")`,
      language: "text",
    },
    {
      title: "PII redaction pre-LLM (Presidio sketch)",
      description: "Redact transcript before sending to a model.",
      code: `from presidio_analyzer import AnalyzerEngine
from presidio_anonymizer import AnonymizerEngine

analyzer = AnalyzerEngine()
anonymizer = AnonymizerEngine()

def redact_pii(text: str) -> str:
    results = analyzer.analyze(text=text, language="en")
    anon = anonymizer.anonymize(text=text, analyzer_results=results)
    return anon.text

# Usage: before any LLM call that doesn't strictly need PII
safe_for_judge = redact_pii(transcript)`,
      language: "python",
    },
  ],
  quiz: [
    {
      id: "ev-q1",
      question: "Why does BLEU/ROUGE fail for conversational voice agent evaluation?",
      options: [
        "It's too slow",
        "It compares n-gram overlap with a reference; voice agent goals can complete via many different phrasings and many different turn orders",
        "It can't handle audio",
        "It's only for translation tasks",
      ],
      correctIndex: 1,
      explanation: "Multiple valid paths exist; n-gram comparison penalizes valid paraphrases and rewards fluent-but-wrong answers that share vocabulary with the reference. Use holistic goal-based evaluation.",
      difficulty: "easy",
    },
    {
      id: "ev-q2",
      question: "What is position bias in LLM-as-judge?",
      options: [
        "Judges always prefer outputs from the first chunk of training data",
        "When comparing two outputs A vs B, judges over-prefer whichever was shown first",
        "Judges only read the start of long outputs",
        "Position bias only affects translation",
      ],
      correctIndex: 1,
      explanation: "Empirically, LLM judges have a strong preference for the first shown option. Mitigate by randomizing order and averaging, or by using absolute scoring instead of pairwise.",
      difficulty: "medium",
    },
    {
      id: "ev-q3",
      question: "How does Hamming address judge drift?",
      options: [
        "They retrain the judge every week",
        "Frozen judge prompt + model version, periodic recalibration against human labels, inter-judge agreement, and human spot checks",
        "They don't worry about it",
        "They use only deterministic scorers",
      ],
      correctIndex: 1,
      explanation: "Frozen baselines, periodic recalibration, multi-judge agreement, and human-in-the-loop spot checks. Sumanyu calls this out explicitly — the judge itself can drift.",
      difficulty: "hard",
    },
    {
      id: "ev-q4",
      question: "Which is NOT one of Hamming's 4 drift types?",
      options: ["STT drift", "LLM drift", "TTS drift", "Bandwidth drift"],
      correctIndex: 3,
      explanation: "The four are STT, LLM, TTS, and behavioral drift. Network is captured indirectly via latency metrics but isn't one of the named four.",
      difficulty: "easy",
    },
    {
      id: "ev-q5",
      question: "Why does audio-native evaluation become more valuable under S2S models?",
      options: [
        "S2S models hallucinate less",
        "The transcript layer disappears under S2S, so audio is the only thing to score; prosody, pauses, and voice quality become first-class signals",
        "Audio is cheaper to evaluate",
        "S2S models can't be evaluated otherwise",
      ],
      correctIndex: 1,
      explanation: "Cascaded gives you transcripts. S2S gives you audio in / audio out. Hamming's audio-native eval is on the right side of the architectural shift.",
      difficulty: "hard",
    },
    {
      id: "ev-q6",
      question: "What is contamination of a golden dataset?",
      options: [
        "Adding too many samples",
        "Letting golden-set inputs leak into model training, biasing future evaluations",
        "Mixing audio with transcripts",
        "Not versioning the dataset",
      ],
      correctIndex: 1,
      explanation: "If your eval set bleeds into LLM training (yours or a provider's), eval results become unreliable. Treat golden sets as locked, fingerprinted, never published.",
      difficulty: "medium",
    },
    {
      id: "ev-q7",
      question: "Hamming's quoted audio-native human-agreement rate?",
      options: ["75%", "85%", "95–96%", "Over 99%"],
      correctIndex: 2,
      explanation: "Hamming reports 95–96% agreement with human evaluators on audio-native eval. This is the headline number to memorize.",
      difficulty: "easy",
    },
  ],
  systemDesigns: [
    {
      id: "ev-sd-1",
      title: "Design a regression test gate for a prompt change",
      prompt: "A customer is changing their agent's system prompt. They want a CI gate that runs Hamming's eval suite on every PR and blocks merge if pass rate drops or critical scenarios fail.",
      hints: [
        "Where does CI integrate with Hamming?",
        "What's the latency tolerance?",
        "What's the statistical-significance bar?",
      ],
      scaffold: [
        "Customer GitHub Actions workflow on PR: calls Hamming API with the new prompt + reference to their golden set. Hamming responds with an eval run URL.",
        "Hamming spawns a Temporal `evalRunWorkflow(prompt, goldenSetId)` — fans out across the golden calls (typically 50–200), runs each against the candidate prompt, scores each with LLM-as-judge + deterministic scorers.",
        "Aggregation: per-criterion pass rates, per-scenario pass rates, overall pass rate. Compare against the customer's baseline (last successful main-branch run).",
        "Statistical test: McNemar's or paired-difference test on per-call pass/fail. Block merge if overall pass rate drops by >5% with p<0.05, or if any critical scenario (compliance) regresses at all.",
        "GitHub Status: posted via webhook (signed HMAC). Status = success | failure | pending. Inline annotations on the PR file pointing to the regressed criteria.",
        "Reporting URL: per-call drill-down (audio playback, transcript, span timeline, criterion-by-criterion pass/fail with rationale).",
        "Latency: under 5 minutes for a 50-call set. Parallelism comes from Temporal child workflows; provider rate-limiter governs.",
        "Costs: eval calls counted against the customer's plan; show estimated cost on PR comment.",
      ],
      followups: [
        "How do you handle flaky scenarios (passes 4 of 5 reruns)?",
        "How do you let the customer mark a regression as 'intended'?",
      ],
    },
  ],
  readAloud: [
    "Classical NLP metrics like BLEU and ROUGE fail for conversational voice agents because the same goal can complete via many valid paths and phrasings.",
    "Hamming evaluates holistically and goal-oriented: did the caller's goal get accomplished? Each goal is a checkable criterion.",
    "LLM-as-judge is a two-step pipeline. A weak model generates; a strong model grades with a rubric, returning score, rationale, and evidence.",
    "Known biases of LLM judges include position bias, length bias, self-preference, and refusal bias. Mitigate with order randomization, calibrated prompts, and cross-family judges.",
    "Hamming detects four kinds of drift: STT, LLM, TTS, and behavioral. Alert on baseline plus ten percent deviation. The root cause is silent vendor updates.",
    "Audio-native evaluation analyzes audio directly. Hamming reports ninety-five to ninety-six percent agreement with human evaluators. This becomes more valuable as speech-to-speech models replace cascaded pipelines.",
    "Golden datasets are versioned, stratified, contamination-free, and refreshed periodically. They are the substrate for both regression detection and drift detection.",
  ],
  flashcards: [
    { id: "ev-fc-1", module: "llm-evals", front: "Why do BLEU/ROUGE/BERTScore fail for voice agents?", back: "They compare n-gram or embedding overlap with a reference. Voice agents have multiple valid paths, paraphrases, and turn orders. These metrics penalize valid paraphrases and reward fluent-but-wrong outputs." },
    { id: "ev-fc-2", module: "llm-evals", front: "Two-step LLM-as-judge pattern?", back: "Step 1: weak/cheap model generates output. Step 2: strong/expensive model judges against rubric. Returns score + rationale + evidence. Calibrate against human labels." },
    { id: "ev-fc-3", module: "llm-evals", front: "Four LLM-as-judge biases?", back: "Position (prefer first option), length (prefer longer), self-preference (prefer same-family outputs), refusal (mis-handle safety refusals). Mitigate with order randomization, length caps, cross-family judges." },
    { id: "ev-fc-4", module: "llm-evals", front: "Hamming's 4 drift types and the heuristic?", back: "STT, LLM, TTS, behavioral. Alert on baseline + 10% deviation. Root cause: silent vendor updates; compounds to 15–20% accuracy loss over 90 days." },
    { id: "ev-fc-5", module: "llm-evals", front: "Audio-native eval human-agreement rate (Hamming)?", back: "95–96%. Headline number." },
    { id: "ev-fc-6", module: "llm-evals", front: "Golden dataset hygiene rules?", back: "Versioned, stratified by difficulty, contamination-free (never train on it), refreshed periodically with stable core, customer-canonical hard cases prioritized." },
    { id: "ev-fc-7", module: "llm-evals", front: "Why does S2S make audio-native eval *more* valuable?", back: "Cascaded gives a transcript to evaluate. S2S has no transcript layer; audio in, audio out. Tone, prosody, latency are the only signals — exactly what audio-native scores." },
    { id: "ev-fc-8", module: "llm-evals", front: "How does Hamming guard against judge drift?", back: "Frozen judge prompt + model version, periodic recalibration against human labels, inter-judge agreement checks, 1–5% human spot-checks." },
  ],
};
