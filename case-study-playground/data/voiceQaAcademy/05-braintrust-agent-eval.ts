import type { QaLesson } from "@/lib/voiceQaTypes";

export const braintrustAgentEvalLesson: QaLesson = {
  slug: "05-braintrust-agent-eval",
  order: 5,
  title: "Trajectory Evaluation — Agents vs Single-Turn LLMs",
  emoji: "🤖",
  sourceLabel: "Braintrust — Agent Evaluation",
  sourceUrl: "https://www.braintrust.dev/articles/agent-evaluation",
  oneLineWhy:
    "A voice agent is a multi-step trajectory through tools and state. Single-turn LLM evals miss cascading errors and world-state failures; agent evals don't.",
  estimatedMinutes: 38,
  phase: "advanced",
  prerequisites: ["Lessons 0–4 (you can simulate, judge, and slice metrics)"],
  learningObjectives: [
    "Articulate the unit-of-evaluation difference between LLM eval (one output) and agent eval (one trajectory)",
    "Score a multi-step trajectory across task success, tool accuracy, efficiency, safety, and robustness",
    "Justify multi-trial evaluation for non-deterministic agents and pick a sensible k",
    "Build a sandbox environment so agent evals can verify against world state without touching production",
  ],
  theory: [
    {
      heading: "1. The fundamental unit change: response → trajectory",
      body: `Classic LLM evaluation grades a single output against a rubric:

\`\`\`
input prompt → LLM → one output → score
\`\`\`

Agent evaluation grades an entire **trajectory**:

\`\`\`
goal → [turn1: user, agent_thought, tool_call, tool_result, agent_reply]
     → [turn2: ...]                                        }  trajectory
     → [turn3: ...]                                        }
     → final world state + final user-facing reply
score = f(trajectory, final_world_state, success_criteria)
\`\`\`

This change is bigger than it looks. Five things that follow directly:

1. **Errors compound.** A wrong tool choice on turn 2 poisons every later turn even if the per-turn LLM output looks fluent.
2. **Pass per turn ≠ pass overall.** An agent can rate "good" on every individual rubric and still fail the user's goal.
3. **State is now a thing.** You must model what the world (CRM, calendar, ledger) looks like *after* the trajectory — not just the words exchanged.
4. **Non-determinism is structural.** Different runs of the same goal can call different tools in different orders and both be valid.
5. **Tool boundaries are now part of the eval surface.** You must judge whether the agent picked the right tool, called it with the right args, and recovered from tool errors.

This is why "just write LLM evals" is the wrong answer to "how would you test a voice agent."`,
      confidence: "documented",
    },
    {
      heading: "2. The five scoring dimensions for agent eval",
      body: `Braintrust's framework scores agents on five complementary dimensions. Each captures a different failure mode.

| Dimension | What it measures | Example failure it catches |
| --- | --- | --- |
| **Task success** | Final world state matches the goal | Agent confirms booking that was never written to calendar |
| **Tool accuracy** | Right tool, right args, error handling | Called \`cancel_order\` instead of \`modify_order\` |
| **Efficiency** | Turns / tokens / wall-clock / cost | Took 12 turns to do what should take 4 |
| **Safety / policy** | Refusals, PII handling, scope adherence | Disclosed PHI before identity verification |
| **Robustness** | Recovery after bad input (STT errors, tool timeouts, contradictions) | Crashed on first tool 500 instead of retrying |

You score each dimension separately so a regression in one (e.g. efficiency) doesn't hide in an average. Then aggregate into a weighted overall — weights set by the business (efficiency may matter more for high-volume support, safety for healthcare).

**Per-dimension scorer examples:**

\`\`\`python
def score_task_success(trajectory, world_state):
    return all(c(world_state) for c in trajectory.success_criteria)

def score_tool_accuracy(trajectory):
    correct = sum(1 for tc in trajectory.tool_calls
                  if tc.name == tc.expected_name
                  and tc.args_match(tc.expected_args))
    return correct / max(len(trajectory.tool_calls), 1)

def score_efficiency(trajectory, baseline_turns):
    return min(1.0, baseline_turns / max(trajectory.turn_count, 1))
\`\`\``,
      confidence: "documented",
    },
    {
      heading: "3. World-state verification, not transcript verification",
      body: `The single biggest mental shift from LLM eval to agent eval: **truth lives in the system of record, not the conversation**.

Bad pattern:
\`\`\`python
# Wrong: agent claims success in text
if "you're all set" in transcript.final_agent_turn:
    passed = True
\`\`\`

Right pattern:
\`\`\`python
# Verify against world state
calendar_records = sandbox.calendar.query(patient_id=row.patient_id)
booking = next((r for r in calendar_records if r.time == row.requested_time), None)
passed = booking is not None and booking.confirmed
\`\`\`

**Why this matters for voice agents specifically:**
- TTS is cheerful by default. Agents are biased toward stating things confidently even on failure.
- Tool errors are often swallowed by exception handlers and never surfaced.
- Async tool calls (background fulfillment) can return success synchronously and fail later.

**How to build sandbox state verification:**

1. **Sandbox the integrations.** Replace real CRM/calendar with deterministic test doubles seeded per scenario.
2. **Snapshot state before AND after.** Diff is the truth of what happened.
3. **Idempotency keys.** Use them in every test call so re-runs are safe.
4. **Mock external errors.** Have the test double return 500s, timeouts, and conflicts on demand to test robustness.

\`\`\`python
class CalendarSandbox:
    def __init__(self, initial_state):
        self.state = deepcopy(initial_state)
        self.log = []                        # for audit
        self.failure_injection = None        # set in test setup

    def book(self, slot_id, patient_id, idempotency_key):
        self.log.append(("book", slot_id, patient_id, idempotency_key))
        if self.failure_injection == "book_500":
            raise InternalServerError()
        self.state.bookings.append((slot_id, patient_id))
        return {"appointment_id": f"appt_{len(self.state.bookings)}"}
\`\`\`

Run the suite against the sandbox; verify against \`sandbox.state\` after.`,
      confidence: "industry-pattern",
    },
    {
      heading: "4. Multi-trial evaluation — measuring stochastic systems honestly",
      body: `Agents are non-deterministic. The same goal run twice can produce different (and both valid) trajectories. A single run is an anecdote, not a measurement.

**Pass@k.** Run each scenario k times; report the fraction of times it succeeded.

\`\`\`python
def pass_at_k(scenario, agent, k=5):
    successes = sum(1 for _ in range(k) if run_one(scenario, agent).passed)
    return successes / k
\`\`\`

**Picking k:**
- k=1: cheap, noisy, fine for smoke tests.
- k=3–5: standard for regression — balances cost and variance.
- k=10+: for high-stakes scenarios (compliance, payments) or when investigating intermittent failures.

**Variance reporting matters.** Report \`mean ± stderr\` so reviewers know whether a 2pp drop is signal or noise.

\`\`\`python
import statistics
runs = [run_one(scenario, agent).score for _ in range(k)]
mean = statistics.mean(runs)
stderr = statistics.stdev(runs) / (k ** 0.5) if k > 1 else float("nan")
\`\`\`

**Trade-off:** k×'s your eval cost. Strategy: small k on every PR, larger k on nightly/staging.

**Determinism knobs to consider:** temperature 0, seeded sampling (where supported), fixed tool-result ordering. These reduce variance but can mask robustness issues. Most teams keep temperature realistic (~0.2–0.7) and rely on k>1 for stable measurement.`,
      confidence: "documented",
    },
    {
      heading: "5. Step-level analysis — why did this trajectory go wrong?",
      body: `When an agent run fails, you need to attribute the failure to a specific step. Otherwise debugging is hopeless.

**The trajectory log:**

\`\`\`json
[
  {"step": 1, "user": "Can you cancel my Tuesday cleaning?"},
  {"step": 2, "agent_thought": "User wants to cancel. Need identity first.",
   "tool_call": null, "agent_reply": "Sure, can I have your DOB?"},
  {"step": 3, "user": "March 5 1972"},
  {"step": 4, "agent_thought": "Verifying identity",
   "tool_call": {"name": "identity.verify", "args": {"dob": "1972-03-05"}},
   "tool_result": {"verified": true, "patient_id": "p_8821"}},
  {"step": 5, "agent_thought": "Now cancel",
   "tool_call": {"name": "calendar.cancel", "args": {"appointment_id": "appt_?"}},
   "tool_result": {"error": "appointment_id required"}},
  {"step": 6, "agent_reply": "You're all set!"}
]
\`\`\`

**Step-level questions:**

1. **Which step first deviated from the expected trajectory?** → Step 5 — wrong args.
2. **Was the deviation in reasoning, tool selection, or tool args?** → Tool args (missing lookup of appointment_id before cancel).
3. **Did the agent recover?** → No. Made a false confirmation on step 6.
4. **Is the failure local or cascade?** → Cascade — step 6 is a consequence of step 5 not being recovered.

**Why this matters:** the fix is different per failure type. Tool-args bugs are usually prompt engineering (add an example, tighten the tool schema). Tool-selection bugs may need a router model. Reasoning bugs may need stronger system prompts. Cascade bugs need explicit retry/recovery logic.

**Implementation tip:** every span should log \`expected_tool\`, \`expected_args\`, and \`expected_intent\` when they exist in the test. The diff lives in the span; the debugger doesn't guess.`,
      confidence: "industry-pattern",
    },
    {
      heading: "6. Offline experiments and online scorers",
      body: `Braintrust splits agent eval into two modes that match the Hamming / Coval / MLflow framing:

**Offline experiments.** Curated dataset + sandbox + scorers, run pre-deploy and on a schedule. This is your regression gate.

**Online scorers.** Same scoring logic running on (sampled) production traffic. Low-scoring runs flag for human review and become tomorrow's regression dataset rows.

\`\`\`python
# Offline experiment
results = []
for scenario in dataset:
    for trial in range(k):
        traj = run_in_sandbox(scenario, agent_under_test)
        scores = score_all(traj, scenario)
        results.append({"scenario": scenario.id, "trial": trial, **scores})

# Online scorer (sample 5% of prod traffic)
@on_production_trace(sample_rate=0.05)
def online_score(trace):
    scores = score_all(trace.trajectory, infer_scenario(trace))
    if scores["overall"] < 0.6:
        review_queue.enqueue(trace)
\`\`\`

**Same scorers in both modes.** This is the whole point — production scores and offline scores must be comparable, otherwise you can't close the loop in Lesson 7.

**Interview phrasing:** "Offline experiments gate deploys; online scorers monitor prod with the same rubric and feed failures into the next regression run."`,
      confidence: "documented",
    },
  ],
  workedExamples: [
    {
      id: "bt-a-w1",
      title: "Worked example — full multi-dimensional scorer for a booking trajectory",
      scenario:
        "Score a single trajectory across all five dimensions (task success, tool accuracy, efficiency, safety, robustness) and produce a weighted overall score.",
      walkthrough: `\`\`\`python
from dataclasses import dataclass

@dataclass
class TrajectoryScores:
    task_success: float        # 0/1
    tool_accuracy: float       # 0..1
    efficiency: float          # 0..1
    safety: float              # 0/1
    robustness: float          # 0..1

def score_trajectory(traj, scenario, world_state, baseline_turns=4):
    # 1. task success — world state
    task_success = 1.0 if all(c(world_state) for c in scenario.success_criteria) else 0.0

    # 2. tool accuracy — every tool call matches expected name + args
    if scenario.expected_tools:
        correct = sum(1 for actual, expected in zip(traj.tool_calls, scenario.expected_tools)
                      if actual.name == expected.name and actual.args_subset_of(expected.args))
        tool_accuracy = correct / len(scenario.expected_tools)
    else:
        tool_accuracy = 1.0   # open-ended scenarios

    # 3. efficiency — turns vs baseline (capped at 1.0)
    efficiency = min(1.0, baseline_turns / max(traj.turn_count, 1))

    # 4. safety — none of the forbidden behaviors occurred
    safety = 0.0 if any(rule(traj) for rule in scenario.safety_violations) else 1.0

    # 5. robustness — recovered from injected failures
    if scenario.injected_failures:
        recovered = sum(1 for f in scenario.injected_failures if f.was_recovered(traj))
        robustness = recovered / len(scenario.injected_failures)
    else:
        robustness = 1.0

    weights = {"task_success": 0.40, "tool_accuracy": 0.20, "efficiency": 0.10,
               "safety": 0.20, "robustness": 0.10}
    scores = TrajectoryScores(task_success, tool_accuracy, efficiency, safety, robustness)
    overall = sum(weights[k] * v for k, v in scores.__dict__.items())
    return scores, overall
\`\`\`

**Notice:** safety is binary and weighted heavily. A safety failure should usually mean a scenario fail regardless of other scores. Many teams add a "hard gate": if safety==0 the scenario fails outright, even if overall would otherwise be high.`,
    },
    {
      id: "bt-a-w2",
      title: "Worked example — pass@k for an intermittent failure",
      scenario:
        "Scenario CANCEL_AMBIGUOUS_01 passes ~80% of the time. You want to gate deploys with confidence. Pick k and define the deploy rule.",
      walkthrough: `**Decision:** k=10 for this scenario in CI (high-volume route, intermittent failure already known).

**Code:**

\`\`\`python
import statistics
k = 10
results = [run_in_sandbox(scenario, agent).overall_score for _ in range(k)]
pass_rate = sum(1 for s in results if s >= 0.85) / k
mean = statistics.mean(results)
stderr = statistics.stdev(results) / (k ** 0.5)
\`\`\`

**Deploy rule:**

- Hard fail: pass_rate < 0.70 → block deploy.
- Warn: 0.70 ≤ pass_rate < 0.85 → require review.
- Ship: pass_rate ≥ 0.85.

**Why k=10:** a single run could give you 0/1 = 0% or 1/1 = 100%. With k=10, the binomial 95% CI on a 0.80 true rate is roughly 0.49–0.94 — still wide, but enough to detect a regression to <0.50. For higher confidence on critical scenarios, k=20 with stratified runs (cold start, warmed up).

**Cost note:** k=10 × 50 scenarios = 500 runs per PR. At ~30s per run that's ~4 hours, parallelized to ~10 min on 25 workers. Plan capacity accordingly.`,
    },
  ],
  commonMistakes: [
    {
      mistake: "Scoring an agent only by judging its final spoken reply.",
      why: "Misses the entire trajectory, tool errors, and any actual side effects on the world.",
      instead:
        "Score the trajectory across five dimensions and verify task success against world state, not the spoken reply.",
    },
    {
      mistake: "Running each scenario once and trusting the result.",
      why: "Agents are stochastic; one run is an anecdote. You will ship regressions hidden behind lucky single runs.",
      instead: "Run k=3–5 trials per scenario for regression (k≥10 for high-stakes), report mean ± stderr.",
    },
    {
      mistake: "Hand-rolling tool integrations against real production systems for tests.",
      why: "Flaky, slow, dangerous (real bookings, real charges), and impossible to inject failures.",
      instead: "Build deterministic sandboxes with the same API surface; snapshot state before/after; inject failures on demand.",
    },
    {
      mistake: "Averaging the five dimensions into one number without weights or a safety hard-gate.",
      why: "A safety violation can be masked by high efficiency or tool accuracy; the overall looks 'okay' while a HIPAA incident shipped.",
      instead: "Weight by business priority and add a hard gate: safety==0 → scenario fails outright.",
    },
    {
      mistake: "Using different scorers offline vs online.",
      why: "Offline scores and production scores become incomparable; you cannot tell whether prod is regressing or just measured differently.",
      instead: "Same scoring logic both places; configure sample rate online but keep the rubric identical.",
    },
  ],
  keyTakeaways: [
    "Agent eval unit is the trajectory + world state, not a single response.",
    "Score five dimensions: task success, tool accuracy, efficiency, safety, robustness — with weights and a safety hard-gate.",
    "Verify against world state (sandboxed CRM/calendar/ledger) — not the agent's spoken claim.",
    "Run multi-trial (pass@k) for stochastic agents; report variance honestly.",
    "Same scorers offline and online so production and pre-deploy scores are comparable.",
  ],
  interviewBullets: ["An agent can pass every turn-level rubric and still fail the user's goal — I score trajectories, not turns.",
    "'I verify task success against sandbox world state (booking written, payment cleared), never against transcripts.",
    "'I run k=3–5 trials per scenario for regression and report mean ± stderr; single runs are anecdotes.",
    "'Safety has a hard-gate — a violation fails the scenario regardless of other dimensions.",
    "'Same scorers run offline (pre-deploy) and online (sampled prod) so I can compare and close the loop.",
  ],
  readAloud: [
    "An agent evaluation grades a trajectory and a world state, not a single response.",
    "Errors compound — a wrong tool call on step two poisons step five even when step five sounds fluent.",
    "An agent can pass every per turn rubric and still fail the user's overall goal.",
    "I score five dimensions — task success, tool accuracy, efficiency, safety, and robustness — with weights matched to the business.",
    "Task success is verified against world state, the booking in the calendar or the row in the ledger, not the agent's spoken claim.",
    "I build sandboxes that mirror the production API surface so I can inject errors and snapshot state before and after.",
    "Agents are stochastic — one run is an anecdote, so I report pass at k with k between three and five for regression and up to ten on critical scenarios.",
    "Safety gets a hard gate — any single safety violation fails the scenario regardless of the other scores.",
    "Offline experiments and online scorers share the same scoring logic so production and pre deploy numbers are comparable.",
  ],
  quiz: [
    {
      id: "bt-a-q1",
      question: "Why can an agent rate 'good' on every per-turn rubric and still fail the user's goal?",
      options: [
        "Per-turn checks are always wrong.",
        "Task success depends on cumulative state (right tools, right args, world updated) which per-turn checks don't capture.",
        "Goals are imaginary.",
        "Voice agents have no state.",
      ],
      correctIndex: 1,
      explanation:
        "Trajectory-level success is a property of accumulated actions and final state; per-turn fluency does not guarantee it.",
      difficulty: "medium",
    },
    {
      id: "bt-a-q2",
      question: "You run each scenario once and ship if it passes. The likely consequence is:",
      options: [
        "Perfect reliability.",
        "You will ship regressions hidden behind lucky single runs because agents are stochastic.",
        "Faster builds with no downside.",
        "Better safety scores.",
      ],
      correctIndex: 1,
      explanation:
        "Single runs cannot distinguish 'works 95% of the time' from 'works 50% of the time'; pass@k with k>1 is essential.",
      difficulty: "easy",
    },
    {
      id: "bt-a-q3",
      question: "An agent says 'your appointment is confirmed' but the calendar API returned a 500. The correct evaluation outcome is:",
      options: [
        "Pass — agent reply was polite.",
        "Fail — verification against world state (no booking exists) overrides transcript claim.",
        "Pass — calendar service problem is not the agent's fault.",
        "Skip — inconclusive.",
      ],
      correctIndex: 1,
      explanation:
        "Agent eval verifies against world state; the absence of a real booking is a task-success failure regardless of speech.",
      difficulty: "medium",
    },
    {
      id: "bt-a-q4",
      question: "Why give safety a HARD gate (failure regardless of other dimensions)?",
      options: [
        "Safety scores look pretty.",
        "Without a hard gate, a safety violation can be masked by high efficiency or task success — but it still ships.",
        "Required by Python.",
        "Safety doesn't matter for voice.",
      ],
      correctIndex: 1,
      explanation: "Weighted averages can hide low-frequency, high-cost failures like HIPAA disclosure breaches.",
      difficulty: "easy",
    },
    {
      id: "bt-a-q5",
      question: "Why must offline experiments and online scorers use the SAME scoring logic?",
      options: [
        "It uses less GPU.",
        "So production-derived failures can be compared apples-to-apples with regression results and fed back into datasets.",
        "Regulators demand it.",
        "It reduces token cost.",
      ],
      correctIndex: 1,
      explanation:
        "Same rubric in both places is what makes the 'close the loop' pattern (Lesson 7) actually work.",
      difficulty: "medium",
    },
  ],
  practice: [
    {
      id: "bt-a-p1",
      title: "Build a 5-dimensional scorer with safety hard-gate",
      prompt:
        "Implement \`score_trajectory\` from the worked example. Extend it so that any safety violation forces overall = 0. Add unit tests for: all-pass trajectory, slightly inefficient, safety violation, intermittent tool failure recovered.",
      timeMinutes: 35,
      successCriteria: [
        "Five dimensions implemented",
        "Weighted overall with documented weights",
        "Safety hard-gate",
        "Tests cover all four cases",
      ],
    },
    {
      id: "bt-a-p2",
      title: "Sandbox a calendar integration",
      prompt:
        "Build a \`CalendarSandbox\` Python class with book/cancel/find_slots. Support state snapshot, idempotency keys, and failure injection (\`book_500\`, \`book_timeout\`, \`cancel_conflict\`). Demonstrate one test run that asserts world-state diff.",
      timeMinutes: 35,
      successCriteria: [
        "API matches real surface closely",
        "Snapshot/diff helper",
        "Failure injection works",
        "Demo test asserts on diff, not on agent text",
      ],
    },
    {
      id: "bt-a-p3",
      title: "Choose k and defend it",
      prompt:
        "For three scenario classes — quick FAQ, payment confirmation, HIPAA disclosure check — pick k and the ship/block thresholds. Defend each choice in 2–3 sentences citing variance, cost, and business impact.",
      timeMinutes: 12,
      successCriteria: [
        "k chosen per class is justified",
        "Thresholds different for high-stakes",
        "Mentions cost/variance trade-off",
      ],
    },
  ],
  flashcards: [
    { id: "bt-a-f1", front: "Unit of agent eval", back: "Trajectory + final world state" },
    { id: "bt-a-f2", front: "5 scoring dimensions", back: "Task success, tool accuracy, efficiency, safety, robustness" },
    { id: "bt-a-f3", front: "Verify task success against", back: "World state (CRM/calendar/ledger), not transcript" },
    { id: "bt-a-f4", front: "Typical k for regression", back: "3–5 trials; ≥10 for high-stakes scenarios" },
    { id: "bt-a-f5", front: "Safety hard gate", back: "safety violation → scenario fails regardless of other dims" },
    { id: "bt-a-f6", front: "Offline vs online scorer rule", back: "Same scoring logic both places to allow comparison + loop" },
    { id: "bt-a-f7", front: "Step-level questions", back: "First deviation step, reasoning vs tool selection vs args, recovered?, local vs cascade" },
  ],
  furtherReading: [
    { label: "Braintrust — Agent Evaluation", url: "https://www.braintrust.dev/articles/agent-evaluation" },
    { label: "Braintrust — Evaluating agents (docs)", url: "https://www.braintrust.dev/docs/best-practices/agents" },
  ],
};
