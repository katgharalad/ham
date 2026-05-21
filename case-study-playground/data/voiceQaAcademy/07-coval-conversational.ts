import type { QaLesson } from "@/lib/voiceQaTypes";

export const covalConversationalLesson: QaLesson = {
  slug: "07-coval-conversational",
  order: 7,
  title: "Closed-Loop Conversational AI Testing — Unit, Integration, E2E, Regression",
  emoji: "🔁",
  sourceLabel: "Coval — Conversational AI Testing",
  sourceUrl: "https://www.coval.ai/blog/conversational-ai-testing",
  oneLineWhy:
    "Four test types form a complete pyramid for dialogue systems. Each catches different bugs, runs at a different cadence, and feeds the closed loop that turns production into the gym.",
  estimatedMinutes: 40,
  phase: "advanced",
  prerequisites: [
    "Lessons 0–6 (you can build a sandbox, write a regression suite, and judge transcripts)",
    "Familiar with the conventional unit/integration/E2E test pyramid for normal software",
  ],
  learningObjectives: [
    "Name the four conversational AI test types and what each catches that the others miss",
    "Distinguish anecdotal (n=5) from statistical (n=500) E2E testing and explain the implication",
    "Articulate the demo-to-production gap and why manual testing collapses at scale",
    "Implement the four-step closed loop (simulate → observe → annotate → test) end-to-end",
  ],
  theory: [
    {
      heading: "1. The demo-to-production gap",
      body: `Every voice agent looks great in the demo. The PM dials in from a quiet office, asks the textbook question, the agent responds smoothly, executives applaud. Then it goes live and the wheels fall off.

Coval's framing: this is not a model problem; it is a **testing infrastructure** problem. The demo's 10-call sample size is mathematically blind to:

- The 18% accent bucket your demo did not include.
- The multi-intent utterance pattern your script never used.
- The midnight call from a noisy kitchen with a toddler.
- The 12 prompt-injection attempts your security team never wrote into the test suite.
- The OpenAI snapshot that silently updated last Thursday and shifted intent routing.

A real conversational AI test program closes this gap with structured testing at every layer of the pyramid — and then keeps the loop turning forever after.`,
      confidence: "documented",
    },
    {
      heading: "2. The four test types (the dialogue pyramid)",
      body: `Borrow the classic test pyramid, but adapt to dialogue. Coval names four layers; each catches a different failure class.

\`\`\`
            ┌───────────────────────────┐
            │   E2E (full conversations) │  slow, statistical
            ├───────────────────────────┤
            │   Integration (handoffs)  │
            ├───────────────────────────┤
            │   Unit (dialogue components)│ fast, deterministic
            └───────────────────────────┘
                  + Regression (on every change)
\`\`\`

**1. Unit testing.** Validate individual pipeline components against labeled data.
- Intent classifier accuracy on a fixed test set.
- Entity extraction (dates, phones) F1.
- Prompt template rendering with dynamic variables.
- Tool argument validation (right type, right shape).
- Safety filter / refusal rules on positive/negative examples.

When: every commit. Cheap and fast.

**2. Integration testing.** Verify component handoffs work.
- STT → LLM: does the transcribed text reach the LLM intact and with normalized whitespace?
- LLM → TTS: does the response render as natural speech (no markdown leftovers)?
- LLM → tool → LLM: does the tool result reach the next turn?
- State persistence: does conversation context survive across turns?
- Graceful degradation: if STT is slow, does the agent wait instead of acting on partial text?

When: before merge to main. Slower than unit but catches the "all components pass alone but not together" class.

**3. End-to-end conversation testing.** Full multi-turn dialogues with a simulated user, judged by quantitative metrics.

When: before every deploy + scheduled (daily/weekly). This is the big one — Lessons 3, 5, and 6 already covered it.

**4. Regression testing.** Validate that today's deploy did not break yesterday's passing tests.

When: every change. Compares to a frozen baseline (Lesson 2).

**Crucial nuance:** every component can pass its unit test and the system can still fail. Latency accumulates across components. Context gets lost in handoffs. Tone shifts subtly. E2E is what catches these. *You need all four layers.*`,
      confidence: "documented",
    },
    {
      heading: "3. Why manual testing collapses at scale",
      body: `Coval is direct: manual testing "works for the first 10 scenarios, collapses at 100." The math is obvious once you write it down:

\`\`\`
12 intents × 50 phrasings × 5 accents × 4 noise conditions × 3 interruption patterns
   = 36,000 unique test points
\`\`\`

A human QA team listening to even 5 minutes per call would need ~3,000 hours per regression run. Per deploy. With your team of 3.

**Specific manual-testing failure modes (verbatim spirit from Coval):**

| Failure mode | What it looks like |
| --- | --- |
| Coverage impossible | Cannot enumerate the matrix |
| Subjectivity | "Sounded fine" doesn't trend |
| Invisible regression | Prompt tweak breaks 3 old flows nobody re-tested |
| Voice issues hidden in transcripts | Latency, tone, barge-in invisible without audio |
| Frequency unsustainable | Manual runs happen before launches, not before every PR |

The result is teams who either invest enormous QA hours into inadequate coverage **or** skip testing entirely and react to production. Both lose.

**The right answer:** automate the four layers above. Reserve human attention for (a) judge calibration (Lesson 3), (b) annotation of low-score conversations in the closed loop (next section), and (c) red-team scenario design.`,
      confidence: "documented",
    },
    {
      heading: "4. The closed loop in detail — Simulate, Observe, Annotate, Test",
      body: `Coval's four-step closed loop is the operational practice that turns production into a learning system. Each step has a concrete artifact.

**SIMULATE.** Run thousands of synthetic conversations at scale before deploy.
- Driver: simulated users (Lesson 3).
- Output: regression report; pre-deploy gate.

**OBSERVE.** Same scorers run on production with sampling.
- Driver: online evaluation (Lesson 5) on (say) 5% of traffic.
- Output: low-score conversations flagged; metrics dashboards; alerting.

**ANNOTATE.** Human review of low-score / ambiguous cases.
- Driver: an annotation queue tool (could be Braintrust, Coval, internal admin UI).
- Output: each conversation labeled as real failure / false alarm / known issue; root-cause tag.

**TEST.** Convert real-failure annotations into new test cases (regression + simulator).
- Driver: production-derived workflow from Lesson 6.
- Output: dataset version bump; new regression scenarios; SLA <24 hours.

**As Python pseudocode the whole loop:**

\`\`\`python
# pre-deploy
sim_results = run_simulation(regression_dataset + adversarial_dataset, agent)
if regression_failed(sim_results): block_deploy()

# online (continuous)
@on_trace(sample_rate=0.05)
def observe(trace):
    scores = score_all(trace.trajectory, infer_scenario(trace))
    if scores["overall"] < ANNOT_THRESHOLD:
        annotation_queue.add(trace, suggested_root_cause=cluster(trace))

# annotation (human, async)
def annotate(trace_in_queue, human_label):
    if human_label.is_real_failure:
        new_test = trace_to_test(trace_in_queue, human_label.root_cause)
        regression_dataset.add(new_test, version_bump="patch")
        notify_owner(human_label.owning_team, new_test)
\`\`\`

**Compounding excellence.** Every closed-loop cycle adds permanent coverage. After a year, your regression suite is a faithful map of every real failure mode your users have encountered — and any future change that re-introduces one is blocked at CI.`,
      confidence: "documented",
    },
    {
      heading: "5. Statistical confidence — 5 vs 500 vs 5,000",
      body: `Coval makes a sharp point: **5 calls is an anecdote; 500 is statistics.** This determines whether you can ship with confidence.

Some intuition. Suppose true completion rate is 88%. What does N runs tell you?

| N | 95% CI on observed rate | What you can claim |
| --- | --- | --- |
| 5 | ±27pp | "Seemed fine" |
| 50 | ±9pp | "Looks healthy" |
| 500 | ±2.8pp | "Holding steady at ~88%" |
| 5,000 | ±0.9pp | Can detect 1pp deltas reliably |

Why this matters operationally:

- **PR/regression gate:** ~50–200 scenarios × k=3 trials = 150–600 runs. Good enough to catch real regressions.
- **A/B / optimization decisions:** want CI narrower than the effect size you care about. To detect a 2pp improvement, you need thousands per variant.
- **Production monitoring:** sample 5% of traffic for online scoring. Even at moderate volume you accumulate large N quickly without paying for full evaluation.

**Cost calculus:** evaluation is the bottleneck for shipping fast. Spend it where ROI is highest:

- Cheap, high-volume runs on every PR (fast feedback).
- Larger runs on staging deploy.
- Quarterly stress runs of 5,000+ for big claims ("v2.0 ships with 91% completion").`,
      confidence: "documented",
    },
    {
      heading: "6. Voice-specific debugging when tests fail",
      body: `When a test or production incident fires, you need a disciplined workflow. Otherwise "the call failed" consumes hours of guessing.

**The debug ritual:**

\`\`\`
1. Read the transcript (cheap).
2. Pull traces for the failing turn(s) — what tool called, what args, what return?
3. Listen to the audio attachment (the part you read may not be what was said).
4. Attribute the failure to a layer:
   • Audio → STT  (mis-transcription)
   • STT  → NLU  (right text, wrong intent)
   • NLU  → tool (right intent, wrong tool / args)
   • tool → response (right tool result, wrong reply)
   • TTS         (right reply, garbled audio)
   • Conversation mgmt (latency, barge-in, turn-taking)
5. Reproduce with a minimal scenario.
6. Fix at the layer; add a regression test that fails before / passes after.
7. Document in incident timeline; link to PR and to new test ids.
\`\`\`

**Each layer has a different fix pattern:**
- STT errors → vocabulary hints, custom model, better audio preprocessing.
- NLU errors → prompt engineering, more examples, stronger intent classifier.
- Tool errors → schema tightening, tool description, function-calling guardrails.
- Conversation management errors → VAD tuning, barge-in policy, turn-budget rebalancing.

**Step 6 is the discipline that separates compounding teams from firefighting teams.** Every fix that does not add a regression test is a future incident.`,
      confidence: "industry-pattern",
    },
  ],
  workedExamples: [
    {
      id: "cv-c-w1",
      title: "Worked example — unit test for entity extraction",
      scenario:
        "Write a unit test for the date-entity extractor that handles 'next Tuesday' vs 'Tuesday next week' vs 'the 14th.",
      walkthrough: `\`\`\`python
from datetime import date

def extract_date(utterance: str, now: date) -> date | None:
    ...  # your implementation

import pytest
TODAY = date(2026, 5, 20)  # a Wednesday

@pytest.mark.parametrize("utt, expected", [
    ("next Tuesday",        date(2026, 5, 26)),
    ("Tuesday next week",   date(2026, 5, 26)),   # same as above intentionally
    ("the 14th",            date(2026, 6, 14)),   # next 14th
    ("tomorrow",            date(2026, 5, 21)),
    ("today",               TODAY),
    ("yesterday",           date(2026, 5, 19)),
    ("this Friday",         date(2026, 5, 22)),
    ("a week from Monday",  date(2026, 6, 1)),
])
def test_extract_date(utt, expected):
    assert extract_date(utt, now=TODAY) == expected
\`\`\`

**Why this is a *unit* test:** purely component-level, no LLM, no agent, no audio. Deterministic, fast, gates every commit.

**What unit tests cannot catch:** the agent may extract "next Tuesday" correctly but use it to book the *previous* week's slot due to a separate timezone bug. That's an integration test.`,
    },
    {
      id: "cv-c-w2",
      title: "Worked example — implementing the annotation queue",
      scenario:
        "Build a minimal annotation queue: a low-score production trace enters, a human labels it, real failures auto-generate a regression test.",
      walkthrough: `\`\`\`python
from dataclasses import dataclass
from typing import Literal

@dataclass
class AnnotationItem:
    trace_id: str
    overall_score: float
    suggested_root_cause: str       # e.g. "stt_misrecognition"
    suggested_layer: str            # e.g. "STT"
    audio_url: str
    transcript: list[dict]

@dataclass
class AnnotationLabel:
    item: AnnotationItem
    verdict: Literal["real_failure", "false_alarm", "known_issue"]
    root_cause: str
    owning_team: str
    new_test_priority: Literal["P0", "P1", "P2"]

class AnnotationQueue:
    def __init__(self, dataset, notifier):
        self.q = []
        self.dataset = dataset
        self.notifier = notifier

    def add(self, trace, suggested_root_cause, suggested_layer):
        item = AnnotationItem(
            trace_id=trace.id,
            overall_score=trace.scores["overall"],
            suggested_root_cause=suggested_root_cause,
            suggested_layer=suggested_layer,
            audio_url=trace.audio_url,
            transcript=trace.transcript,
        )
        self.q.append(item)

    def label(self, idx, label: AnnotationLabel):
        if label.verdict == "real_failure":
            new_test = self._trace_to_test(label.item, label.root_cause)
            self.dataset.add(new_test, version_bump="patch",
                             provenance={"source": "prod-derived",
                                         "incident": label.item.trace_id,
                                         "labeled_by": "annotator"})
            self.notifier.notify(label.owning_team,
                                 f"New regression test added: {new_test['id']}")
        elif label.verdict == "known_issue":
            # link to existing ticket, no new test
            pass
        # false_alarm → drop
        self.q.pop(idx)

    def _trace_to_test(self, item: AnnotationItem, root_cause: str) -> dict:
        return {
            "id': f'PROD_{root_cause.upper()}_{item.trace_id[:8]}",
            "opening_utterance": item.transcript[0]["text"],
            "audio_attachment_url": item.audio_url,
            "category': 'regression",
            "tags": ["prod-derived", root_cause],
            "added_at_iso_week": current_iso_week(),
        }
\`\`\`

**Operational add-ons in a real system:**
- Auto-cluster similar traces so the annotator can label once for many.
- Slack notification to owning team when a P0 test lands.
- Weekly report: \`X new tests added; Y%% of incidents have a corresponding test\`.

These are exactly the metrics from Lesson 6 (5–10 new tests/week, >80% coverage, <24h SLA). The annotation queue is the operational mechanism that makes those numbers true.`,
    },
  ],
  commonMistakes: [
    {
      mistake: "Skipping the unit test layer because 'LLMs aren't testable that way.",
      why: "Many components ARE deterministic — intent classifiers, entity extractors, prompt rendering, tool arg validation. Skipping unit tests forces every PR through expensive E2E loops.",
      instead: "Unit test every deterministic component on every commit; reserve LLM-based eval for what truly needs it.",
    },
    {
      mistake: "Trusting an E2E suite of 5 runs.",
      why: "95% CI on n=5 is huge; you cannot distinguish 60% from 95% pass. Anecdote, not measurement.",
      instead: "Use ≥50–200 runs for regression decisions; ≥500 for shipping or trend claims.",
    },
    {
      mistake: "No production-derived test added after fixing an incident.",
      why: "Same root cause recurs in 6 months because nothing prevents it; loop never closes.",
      instead: "Incident closure requires a new regression test reference; track % of incidents with a test as a team metric.",
    },
    {
      mistake: "Letting annotation queue grow unbounded.",
      why: "Backlog kills the loop; engineers ignore the queue; the 24-hour SLA becomes mythology.",
      instead:
        "Cap queue (e.g. 50 items); auto-escalate at thresholds; weekly clear sessions; clustering to reduce label load.",
    },
    {
      mistake: "Manual QA on every release because 'you trust your ears.",
      why: "Cannot scale to the test matrix; subjective; never reproducible; voice issues hide if you read transcripts not audio.",
      instead: "Automate the four layers; humans do calibration and annotation, not blanket QA.",
    },
  ],
  keyTakeaways: [
    "Four conversational test types: unit (every commit), integration (pre-merge), E2E (pre-deploy & scheduled), regression (every change).",
    "5 calls is an anecdote; ≥50–200 is regression; 500+ is statistical confidence; thousands for A/B claims.",
    "Manual QA cannot cover the combinatorial test matrix — automate and reserve humans for calibration + annotation.",
    "The closed loop is Simulate → Observe → Annotate → Test, with concrete artifacts at each step.",
    "Every incident fix must ship with a regression test, or the same bug returns.",
  ],
  interviewBullets: ["I run all four layers — unit on commit, integration pre-merge, E2E pre-deploy + scheduled, regression on every change.",
    "'A passing component-level test set doesn't imply a passing system; integration and E2E catch handoff and context bugs.",
    "'I size E2E runs to the decision: 50–200 for regression, 500+ for shipping, 5,000+ for headline claims.",
    "'Closed loop: simulate, observe with same rubric, annotate low-score calls, convert to tests within 24 hours.",
    "'Incident closure requires a new test reference — otherwise the bug recurs and the loop never closes.",
  ],
  readAloud: [
    "The demo to production gap is not a model problem — it is a testing infrastructure problem.",
    "Conversational AI testing has four types: unit, integration, end to end, and regression — each catches a different failure class.",
    "Unit tests validate components in isolation, on every commit, with deterministic data.",
    "Integration tests check the handoffs — speech to text to language model, language model to tool, tool to response.",
    "End to end tests use simulated users for full multi turn dialogues and judge with quantitative metrics.",
    "Regression tests compare today's deploy against a frozen baseline on every change.",
    "Five end to end runs is an anecdote, fifty to two hundred is regression, five hundred plus is statistical confidence.",
    "Manual testing cannot scale to the combinatorial test matrix — humans should do judge calibration and annotation, not blanket QA.",
    "The closed loop is simulate, observe with the same rubric, annotate low score calls, and convert into permanent regression tests within twenty four hours.",
    "Every incident fix must ship with a regression test — otherwise the same bug recurs and the loop never closes.",
  ],
  quiz: [
    {
      id: "cv-c-q1",
      question: "Why does Coval insist on integration testing even when unit tests pass?",
      options: [
        "Integration tests are mandatory by law.",
        "Components can pass alone but fail together at handoffs (STT→LLM, LLM→tool, context persistence).",
        "It uses fewer tokens.",
        "Integration tests replace E2E tests.",
      ],
      correctIndex: 1,
      explanation:
        "Coval's example: correct intent + LLM but booking API silently fails — only integration tests catch this.",
      difficulty: "easy",
    },
    {
      id: "cv-c-q2",
      question: "Coval's point about 5 vs 500 E2E runs is that:",
      options: [
        "500 runs is too expensive to ever run.",
        "5 runs is anecdotal; 500 gives statistical confidence in pass-rate measurement.",
        "5 runs is statistically valid.",
        "Both are equivalent.",
      ],
      correctIndex: 1,
      explanation:
        "Sample-size math: at n=5 the CI is roughly ±27pp; at n=500 it's ±2.8pp. Decisions need the larger N.",
      difficulty: "medium",
    },
    {
      id: "cv-c-q3",
      question: "In the closed loop, production failures flow back into:",
      options: [
        "Marketing materials.",
        "New regression and simulation test cases (annotated and version-bumped into the dataset).",
        "Deleted logs.",
        "Disabled monitoring.",
      ],
      correctIndex: 1,
      explanation: "Simulate → Observe → Annotate → Test, with the annotated failure becoming a permanent test.",
      difficulty: "easy",
    },
    {
      id: "cv-c-q4",
      question: "Voice-specific bugs MOST likely hidden by transcript-only QA include:",
      options: [
        "Intent labels.",
        "Latency spikes and barge-in failures.",
        "JSON tool schemas.",
        "Account-number regexes.",
      ],
      correctIndex: 1,
      explanation: "Timing and turn-taking only show up by listening or measuring, not by reading transcripts.",
      difficulty: "medium",
    },
    {
      id: "cv-c-q5",
      question: "Best operational rule to keep the closed loop honest after each incident:",
      options: [
        "Quarterly post-mortems only.",
        "Incident closure requires a new regression test reference, and the SLA is <24h from detection.",
        "Send a Slack message.",
        "Delete the old tests.",
      ],
      correctIndex: 1,
      explanation:
        "The mechanism that turns the loop is the policy that no incident closes without a corresponding test.",
      difficulty: "medium",
    },
  ],
  practice: [
    {
      id: "cv-c-p1",
      title: "Pyramid sizing exercise",
      prompt:
        "For a hypothetical voice agent, estimate counts per layer: unit tests, integration tests, E2E scenarios, regression suite. Justify each count and explain the cadence trade-offs.",
      timeMinutes: 20,
      successCriteria: [
        "Counts plausible (unit > integration > E2E > regression)",
        "Cadence per layer with reasoning",
        "Identifies where cost lives",
        "Cites 5 vs 500 statistical principle",
      ],
    },
    {
      id: "cv-c-p2",
      title: "Build the annotation queue",
      prompt:
        "Implement \`AnnotationQueue\` with \`add\`, \`label\`, and \`_trace_to_test\` methods. Include a unit test that asserts a labeled 'real_failure' adds a new dataset row with provenance.",
      timeMinutes: 35,
      successCriteria: [
        "Three verdicts handled (real / false / known)",
        "Provenance metadata captured",
        "Dataset version bump simulated",
        "Test asserts queue state after labeling",
      ],
    },
    {
      id: "cv-c-p3",
      title: "Incident runbook",
      prompt:
        "Write a one-page runbook the on-call engineer follows when an alert fires: which dashboards to check, how to attribute layer, when to roll back, when to add a regression test, and how to update the incident timeline.",
      timeMinutes: 25,
      successCriteria: [
        "Layer attribution decision tree",
        "Rollback criteria explicit",
        "Regression test addition required at closure",
        "Links to monitoring dashboards (placeholder OK)",
      ],
    },
  ],
  flashcards: [
    { id: "cv-c-f1", front: "Four test types", back: "Unit, Integration, E2E, Regression" },
    { id: "cv-c-f2", front: "Sample-size rule of thumb", back: "5=anecdote, 50–200=regression, 500+=statistical, 5000+=A/B" },
    { id: "cv-c-f3", front: "Closed loop steps", back: "Simulate → Observe → Annotate → Test" },
    { id: "cv-c-f4", front: "Manual QA failure modes", back: "Coverage, subjectivity, invisible regression, voice hidden in transcript, frequency" },
    { id: "cv-c-f5", front: "Incident closure rule", back: "No incident closes without a regression test reference" },
    { id: "cv-c-f6", front: "Production-derived SLA", back: "<24h from detection to new test (per Coval)" },
    { id: "cv-c-f7", front: "Annotation queue cap", back: "Bounded + clustering + auto-escalate to keep loop honest" },
  ],
  furtherReading: [
    { label: "Coval — Conversational AI Testing", url: "https://www.coval.ai/blog/conversational-ai-testing" },
    { label: "Coval — Concepts: Conversations", url: "https://docs.coval.dev/concepts/conversations/overview" },
  ],
};
