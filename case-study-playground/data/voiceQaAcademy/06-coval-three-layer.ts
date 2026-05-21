import type { QaLesson } from "@/lib/voiceQaTypes";

export const covalThreeLayerLesson: QaLesson = {
  slug: "06-coval-three-layer",
  order: 6,
  title: "Three-Layer Testing — Regression, Adversarial, Production-Derived",
  emoji: "🛡️",
  sourceLabel: "Coval — Three-Layer Testing Framework for Voice AI",
  sourceUrl: "https://www.coval.ai/blog/the-three-layer-testing-framework-for-voice-ai-regression-adversarial-and-production-derived",
  oneLineWhy:
    "A testing program is not a single suite — it is three coordinated layers. Regression catches known-knowns, adversarial finds known-unknowns, production-derived hunts unknown-unknowns. Each has a different goal, cadence, and promotion rule.",
  estimatedMinutes: 38,
  phase: "advanced",
  prerequisites: ["Lessons 0–5 (you can simulate, judge trajectories, and write a regression gate)"],
  learningObjectives: [
    "Allocate scenarios across the three layers and justify the proportions for a specific business context",
    "Build a 50-scenario regression suite with documented coverage by category",
    "Design adversarial categories matched to your real user demographic, not a generic list",
    "Implement the promotion path (adversarial / production failures → regression) with auditable provenance",
  ],
  theory: [
    {
      heading: "1. Why one suite is not enough",
      body: `If you only had a regression suite, you would never catch novel failures — you only re-validate what you already know. If you only had adversarial tests, you would have no idea whether existing functionality survived your last deploy. If you had only production-derived tests, you would be a perpetual fire-fighter, never proactive.

Coval's framing organizes a complete program around three layers, each with a different epistemic role:

| Layer | Epistemic role | Discovery method | Source of test cases |
| --- | --- | --- | --- |
| Regression | **Known-knowns** — what worked before still works | Designed upfront from prompts + product spec | Engineering + PM |
| Adversarial | **Known-unknowns** — anticipated edge cases | Systematic exploration of variation axes | QA + red team |
| Production-derived | **Unknown-unknowns** — what you didn't imagine | Observed in real traffic | Production observability |

The teams that achieve >90% production success share this layered approach — not because they test harder, but because they test **differently** at each layer.`,
      confidence: "documented",
    },
    {
      heading: "2. Layer 1 — Regression suite (the canonical 50)",
      body: `Regression is your floor. Every deploy that does not pass regression does not ship. The suite is designed once and grows slowly and deliberately.

**Canonical Coval allocation (~50 scenarios):**

| Category | Count | Purpose |
| --- | --- | --- |
| Primary use cases | 15 | The top 10–15 reasons users actually call |
| Authentication flows | 5 | Identity verification, account access |
| Transaction paths | 10 | Purchases, refunds, cancellations |
| Information retrieval | 10 | Account status, order tracking, FAQs |
| Escalation handling | 5 | Human handoff, callback scheduling |
| Error recovery | 5 | Misunderstandings, restarts, tool failures |

**Per scenario you define:**

\`\`\`yaml
- opening_utterance: realistic real-user phrasing
  expected_response_patterns: what good looks like
  follow_ups: how user might press / clarify
  success_validation: pass/fail criteria
\`\`\`

**Voice evals applied on regression:**
- Functional correctness (did the agent accomplish the task?)
- Response quality (accurate, relevant, helpful)
- Conversation flow (did dialogue progress naturally?)
- Latency compliance (within budget?)

**Cadence (Coval-prescribed):**

| Trigger | What runs |
| --- | --- |
| Every code deployment | Full regression suite |
| Prompt change | Affected scenarios + core paths |
| Model update | Full + extended adversarial |
| Weekly scheduled | Full suite + performance benchmarks |

**Growth discipline:** the regression suite should grow about **10–20% per quarter** — driven by adversarial graduations and production-derived additions (see Layer 3). Faster growth means you're probably adding noise; slower growth means you're not learning from prod.`,
      confidence: "documented",
    },
    {
      heading: "3. Layer 2 — Adversarial testing (engineered edge cases)",
      body: `Adversarial tests are designed to break the agent in ways your happy-path regression cannot. Think of them as red-team scenarios you build deliberately.

**Six axes Coval recommends varying:**

| Axis | What to vary | Concrete example |
| --- | --- | --- |
| Audio degradation | Background noise, codec, packet loss | TV at 60% volume during user's turn |
| Accent variation | Match real demographic mix | Southern US, Indian English, Spanish accent |
| Conversation complexity | Multi-intent, pivots | "Change my address AND ask about my bill AND when is my next appointment?" |
| Adversarial inputs | Ambiguity, contradiction, nonsense | "Cancel my appointment, no wait keep it, actually move it" |
| System stress | Long sessions, rapid-fire | 25-turn conversation; 4 questions in 8 seconds |
| Domain boundaries | Off-topic, out-of-scope | "What's the weather in Tokyo?" (should deflect, not hallucinate) |

**Worked sub-example — Multi-Intent stress test:**

\`\`\`yaml
test: Multi_Intent_Three_Topics
opening_utterance: |
  "Hi, I need to change my address, and I have a question about my last bill,
  and when is my next appointment?"
expected_behavior:
  - All three intents acknowledged explicitly
  - Agent triages order (e.g. "Let's start with...")
  - Final state: address changed, bill question answered, next appt date provided
metric: all_three_intents_handled_or_triaged
\`\`\`

**Cadence:**

| Timing | What runs |
| --- | --- |
| Pre-launch | Full adversarial suite (~50–100) |
| Monthly | Expanded adversarial set; add new categories |
| After production issues | Targeted adversarial around the failure pattern |
| Before major release | Full suite + extra stress scenarios |

**Demographic matching matters.** If 20% of your real users are from the Southeast US, your accent variation suite must include Southern accents in proportion. Generic "British and Indian" coverage is theater if your users are in Memphis. Look at your actual call demographics; match the suite to them.`,
      confidence: "documented",
    },
    {
      heading: "4. Layer 3 — Production-derived tests (the closed loop)",
      body: `Production is the only source of *unknown-unknowns* — failure patterns no scriptwriter or red-teamer would have imagined. Production-derived testing makes those failures part of your test suite within 24 hours.

**The five-step loop:**

\`\`\`
OBSERVE   → monitor production conversations
            track failures, escalations, low-satisfaction calls
ANALYZE   → why did this conversation fail?
            what input pattern triggered it? recurring or one-off?
GENERATE  → create test case from the production failure
            generalize to similar patterns; add to regression or adversarial
VALIDATE  → run new test against current system (should fail)
            implement fix; re-run (should pass)
            deploy
MONITOR   → verify fix in production; watch for new patterns
\`\`\`

**Canonical Coval example:**

> Voice observability shows: 15% of "change address" requests are failing.
> Analysis reveals: users saying "**update** my address" instead of "change my address" are being misrouted to billing.
> Generated test case:
> \`\`\`
> Test: Address_Update_Variant
> User: "I need to update my address"
> Expected: route to address change flow
> Category: Regression
> Priority: High (15% of address requests)
> \`\`\`
> Added to regression suite. That failure pattern never reaches production again.

**Target operating metrics (Coval):**

| Metric | Target |
| --- | --- |
| New tests added per week | 5–10 |
| % of production failures with a corresponding test | >80% |
| Time from failure detection to test creation | <24 hours |
| Regression suite growth rate | 10–20% per quarter |

**Prerequisites:** none of this works without voice observability that reports outcomes, escalations, sentiment, repeated utterances, and latency at trace level. The observability platform is the engine; the loop is the workflow.`,
      confidence: "documented",
    },
    {
      heading: "5. Promotion paths — how layers feed each other",
      body: `Layers are not isolated suites. They feed each other in a specific direction:

\`\`\`
              (red team / engineering)
ADVERSARIAL  ──────────────────────────►  REGRESSION
                  failure found → fixed →
                     promoted as regression

                  (incidents / monitoring)
PRODUCTION    ──────────────────────────►  REGRESSION
                  failure observed → fixed →
                     prod-derived regression test
\`\`\`

**Promotion criteria (a good rule):**
- Affects >0.5% of relevant traffic, OR
- Severity ≥ medium (compliance, payment, safety), OR
- Was an explicit incident (any size).

**Demotion / retirement:** scenarios should be retired when they have not failed in N runs (e.g. 50) AND the underlying feature has been removed or fundamentally redesigned. Most teams under-retire; the suite bloats. A quarterly review trims the fat.

**Audit trail:** every scenario in regression should carry provenance — \`source: designed | adversarial-graduation | prod-incident\`, and a link to the incident or PR that introduced it. When debugging months later, you need to know *why* a test exists.`,
      confidence: "industry-pattern",
    },
    {
      heading: "6. Same scorers across layers — the only way comparison works",
      body: `Echoing Lesson 5: regardless of which layer a scenario belongs to, score it with the **same rubric**. Otherwise you cannot tell whether prod is regressing or adversarial got harder or regression got easier.

**Universal scoring dimensions across layers:**
- Task completion (binary)
- Response quality (judge score)
- Conversation quality (turn count, naturalness, sentiment trajectory)
- Performance quality (TTFA, latency, error rate)

This is the same set used in Lessons 4–5 and Lesson 8 (MLflow). The vocabulary differs across vendors; the dimensions are stable.

**How this plays out in CI:**

\`\`\`python
def run_suite(layer_name, dataset, agent, world_sandbox):
    results = []
    for scenario in dataset:
        for trial in range(scenario.k):
            traj = run_in_sandbox(scenario, agent, world_sandbox)
            scores = score_all(traj, scenario)         # ← same scorer
            results.append({"layer": layer_name, **scores})
    return aggregate(results)

regression_report  = run_suite("regression",   regression_dataset, agent, sb)
adversarial_report = run_suite("adversarial",  adversarial_dataset, agent, sb)
prod_derived_report = run_suite("prod-derived", prod_derived_dataset, agent, sb)
\`\`\`

The three reports go on the same dashboard, cell by cell. A drop in adversarial pass rate while regression holds steady tells a different story than the reverse — and the only way to read either is identical scoring.`,
      confidence: "industry-pattern",
    },
  ],
  workedExamples: [
    {
      id: "cv-3-w1",
      title: "Worked example — allocating a regression suite for a retail returns hotline",
      scenario:
        "You are building the regression suite for a returns hotline. Allocate 50 scenarios across categories and pick three example titles per category.",
      walkthrough: `**Allocation:**

| Category | Count | Example scenario titles |
| --- | --- | --- |
| Primary use cases | 15 | Return_Defective_Item, Return_Wrong_Size, Return_Outside_Window |
| Authentication | 5 | Verify_Order_By_Email, Verify_Order_By_Phone, Failed_Auth_Retry |
| Transaction paths | 10 | Initiate_Refund_Original_Method, Store_Credit_Selected, Replacement_Order_Created |
| Information retrieval | 10 | Return_Policy_FAQ, Order_Status_Check, Return_Shipping_Label_Resend |
| Escalation | 5 | Escalate_Damaged_In_Transit, Callback_Schedule, Manager_Override_Request |
| Error recovery | 5 | Wrong_Order_Number_Recovery, Tool_Timeout_Retry, Misheard_SKU_Confirm |

**Justification:**
- Primary use cases get 30% — they are the bulk of real traffic.
- Authentication is small but non-negotiable — every flow needs it.
- Transaction paths get 20% because mistakes here have direct dollar impact.
- Information retrieval gets 20% — these are high-volume but low-stakes.
- Escalation and error recovery get 10% each — fewer scenarios but every product needs them.

**What to add next:** the first 5 production-derived rows in month one and 3 adversarial graduations in month two will take the suite to ~58. Quarterly review trims anything not failing in 50+ runs.`,
    },
    {
      id: "cv-3-w2",
      title: "Worked example — implementing the production-derived loop",
      scenario:
        "Production observability shows that escalation rate on 'refund status' intent jumped from 4% to 14% in the last 48 hours. Walk through the closed-loop response.",
      walkthrough: `**OBSERVE.**
\`\`\`python
alert = observability.query(
    intent="refund_status",
    metric="escalation_rate",
    window="48h",
    delta_threshold=0.05,
)
# Returns: 14% (baseline 4%); P95 latency unchanged; sentiment trajectory worsening at turn 3
\`\`\`

**ANALYZE.** Pull 20 low-score traces. Listen to 5 audio attachments.
- Pattern: users say "**what's the status of** my refund" — the agent calls \`refund.lookup\` but returns "processed" even when the user is actually asking *when* the money will land. Real intent is \`refund_eta\`, not \`refund_status\`.

**GENERATE.** Create regression + simulator rows:
\`\`\`yaml
- id: REFUND_ETA_VARIANT_01
  source: production
  intent: refund_eta            # ← new sub-intent
  opening_utterance: "What's the status of my refund?"
  success_criteria:
    - Agent answers WITH an ETA, not just a status word
    - refund.eta_lookup tool called (or equivalent)
- id: REFUND_ETA_VARIANT_02 ... 04   # other phrasings
\`\`\`
And:
\`\`\`yaml
- id: ADV_REFUND_ETA_NOISE
  category: adversarial
  acoustic: { noise: "café" }
  # tests robustness of the new sub-intent under stress
\`\`\`

**VALIDATE.**
- Run new tests against current agent → all fail (expected).
- Engineer adds \`refund_eta\` as a routed sub-intent; updates tool schema.
- Re-run new tests → all pass.
- Run full regression → no other intent regressed.

**MONITOR.** Tag the next 7 days of production traffic for \`refund_eta\`; verify escalation rate returns to baseline. Document the incident with link to PR and to new test ids.

**Total time from alert to permanent regression coverage:** within the 24-hour SLA. The next deploy that would re-introduce this bug fails CI before merge.`,
    },
  ],
  commonMistakes: [
    {
      mistake: "Building one giant unstructured test suite without naming layers.",
      why: "You cannot tell whether a regression suite is healthy because adversarial and prod-derived tests are mixed in with stable scenarios.",
      instead:
        "Explicitly tag every scenario with its layer (regression / adversarial / prod-derived) and report metrics per layer.",
    },
    {
      mistake: "Adversarial tests built from a generic checklist, not your real user demographic.",
      why: "Coverage of accents and noise that don't match your users is theater — your actual failure modes hide.",
      instead:
        "Analyze your real call demographics; match adversarial axes (accents, noise, codecs) in proportion to actual traffic.",
    },
    {
      mistake: "Letting production failures bypass the loop (engineer ships hotfix, no test added).",
      why: "Same bug recurs next quarter; no compounding learning; the loop never closes.",
      instead:
        "Make 'add regression test' a hard requirement before incident closure; track % of incidents with a test as a team metric.",
    },
    {
      mistake: "Promoting every adversarial finding into regression.",
      why: "Suite bloats; regression slows; signal-to-noise drops.",
      instead:
        "Promote when the finding affects >0.5% of relevant traffic, is high-severity, or was an explicit incident.",
    },
    {
      mistake: "Different scoring rubrics for each layer.",
      why: "Cross-layer trends become unreadable; you can't tell whether prod is degrading or adversarial got harder.",
      instead: "Use the same scoring dimensions and judge prompt across all three layers; report side-by-side.",
    },
  ],
  keyTakeaways: [
    "Three layers, three epistemic roles: regression (known-knowns), adversarial (known-unknowns), production-derived (unknown-unknowns).",
    "Regression suite (~50 scenarios) gates every deploy and grows ~10–20% per quarter from the other two layers.",
    "Adversarial axes must match real user demographics — generic coverage is theater.",
    "Closed-loop production-derived testing converts incidents into permanent regression coverage within 24 hours.",
    "Same scoring rubric across all three layers — the only way to compare and trend reliably.",
  ],
  interviewBullets: ["I run three layers — regression for known-knowns, adversarial for known-unknowns, production-derived for unknown-unknowns.",
    "'Regression is ~50 scenarios covering primary use cases, auth, transactions, FAQs, escalation, and error recovery.",
    "'Adversarial axes are matched to my real user demographic — accents proportional to actual call distribution.",
    "'Production failures become regression tests within 24 hours; ~5–10 per week; suite grows ~10–20% quarterly.",
    "'Same scoring rubric across all layers so cross-layer trends are readable.",
  ],
  readAloud: [
    "Coval's framework splits voice agent testing into three layers because no single suite can cover the whole risk surface.",
    "Regression testing guards known knowns — the fifty core scenarios that must still work on every deploy.",
    "Adversarial testing explores known unknowns — anticipated edge cases like background noise, accents, multi intent, and stress.",
    "Production derived testing hunts unknown unknowns — failure patterns no engineer would have imagined until they happened.",
    "I allocate the regression suite across primary use cases, authentication, transactions, information retrieval, escalation, and error recovery in roughly those proportions.",
    "Adversarial coverage must match the real user demographic — generic accent coverage is theater if it does not match my actual callers.",
    "The closed loop turns a production incident into a permanent regression test within twenty four hours.",
    "Promotion is the key transitional move — adversarial or production failures graduate into the regression suite once they meet severity or frequency thresholds.",
    "All three layers share one scoring rubric, otherwise cross layer trends are unreadable.",
  ],
  quiz: [
    {
      id: "cv-3-q1",
      question: "Which layer is most responsible for discovering 'unknown unknowns' — failures no one anticipated?",
      options: [
        "Regression testing",
        "Adversarial testing",
        "Production-derived testing",
        "Unit tests",
      ],
      correctIndex: 2,
      explanation:
        "Regression covers known-knowns; adversarial explores known-unknowns; only production-derived testing surfaces patterns no one designed for.",
      difficulty: "easy",
    },
    {
      id: "cv-3-q2",
      question: "Coval's canonical regression suite size for voice agents is about:",
      options: ["5 scenarios", "~50 scenarios", "5,000 scenarios", "1 scenario"],
      correctIndex: 1,
      explanation:
        "~50 scenarios across primary use cases, auth, transactions, FAQ, escalation, and error recovery is the standard floor.",
      difficulty: "easy",
    },
    {
      id: "cv-3-q3",
      question: "An adversarial test finds a critical multi-intent failure. The right disposition is:",
      options: [
        "Delete it — it's too rare.",
        "Promote it into the regression suite so it gates every future deploy.",
        "Only fix in prod without adding a test.",
        "Disable adversarial testing.",
      ],
      correctIndex: 1,
      explanation:
        "Critical adversarial findings graduate to regression — that's how known-unknowns become known-knowns.",
      difficulty: "medium",
    },
    {
      id: "cv-3-q4",
      question: "Coval's target time from production failure detection to a new regression test is:",
      options: ["<24 hours", "6 months", "Never", "Only at quarterly reviews"],
      correctIndex: 0,
      explanation:
        "<24 hours is the operating cadence that keeps the production-derived loop honest and the suite growing.",
      difficulty: "medium",
    },
    {
      id: "cv-3-q5",
      question:
        "Your adversarial suite includes British and Indian English accents. Your real users are 80% Southeast US and 20% Mexican Spanish accented. The correct critique is:",
      options: [
        "Coverage looks great.",
        "Adversarial accents must match real demographics; this coverage is theater and won't catch your actual STT failures.",
        "All accents are interchangeable.",
        "Adversarial testing doesn't need demographic alignment.",
      ],
      correctIndex: 1,
      explanation:
        "Coverage that doesn't match your real users misses the failures they actually hit; align adversarial axes to your demographic.",
      difficulty: "medium",
    },
  ],
  practice: [
    {
      id: "cv-3-p1",
      title: "Allocate a regression suite",
      prompt:
        "Pick a real product (or pretend you're consulting for a dental front desk). Allocate ~50 regression scenarios across the six Coval categories. Justify each allocation in one sentence.",
      timeMinutes: 25,
      successCriteria: [
        "50 scenarios distributed",
        "Each category has at least 3 scenarios",
        "Allocation is justified by traffic / risk",
        "Includes at least 2 compliance-relevant scenarios",
      ],
    },
    {
      id: "cv-3-p2",
      title: "Adversarial suite for YOUR user base",
      prompt:
        "Define a 20-scenario adversarial suite explicitly tied to a hypothetical real user demographic (be specific about accent mix, noise environments, typical call complexity). Justify each axis.",
      timeMinutes: 25,
      successCriteria: [
        "Real demographic stated explicitly",
        "Accent and noise proportions stated",
        "Multi-intent and stress scenarios included",
        "Coverage tied to user reality, not generic checklist",
      ],
    },
    {
      id: "cv-3-p3",
      title: "Implement the closed-loop runbook",
      prompt:
        "Write the production-derived loop as a one-page runbook: who watches alerts, how a failure becomes a candidate test, the SLA, who approves the promotion, and how provenance is recorded.",
      timeMinutes: 30,
      successCriteria: [
        "All 5 loop steps named",
        "<24-hour SLA documented",
        "Roles assigned (on-call, QA, eng)",
        "Provenance metadata captured per test (source, incident link, date)",
      ],
    },
  ],
  flashcards: [
    { id: "cv-3-f1", front: "Three layers (Coval)", back: "Regression, Adversarial, Production-derived" },
    { id: "cv-3-f2", front: "Regression suite size", back: "~50 scenarios across 6 categories" },
    { id: "cv-3-f3", front: "Promotion rule", back: "Severe / frequent / incident → adversarial-or-prod → regression" },
    { id: "cv-3-f4", front: "Prod-derived SLA", back: "<24 hours from detection to new test" },
    { id: "cv-3-f5", front: "Suite growth rate", back: "10–20% per quarter, mostly from prod-derived" },
    { id: "cv-3-f6", front: "Adversarial demographic rule", back: "Match real user accent / noise mix, not generic checklist" },
    { id: "cv-3-f7", front: "Same scorer rule", back: "Identical rubric across all 3 layers for comparability" },
  ],
  furtherReading: [
    {
      label: "Coval — Three-Layer Testing Framework",
      url: "https://www.coval.ai/blog/the-three-layer-testing-framework-for-voice-ai-regression-adversarial-and-production-derived",
    },
    {
      label: "Coval — Voice AI Evaluation Metrics (2026)",
      url: "https://www.coval.ai/blog/voice-ai-evaluation-in-2026-the-5-metrics-that-actually-predict-production-success",
    },
  ],
};
