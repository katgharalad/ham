import type { QaLesson } from "@/lib/voiceQaTypes";

export const mlflowMultiturnLesson: QaLesson = {
  slug: "08-mlflow-multiturn",
  order: 8,
  title: "MLflow Multi-Turn Evaluation & Simulation",
  emoji: "📊",
  sourceLabel: "MLflow — Multi-turn Evaluation & Simulation",
  sourceUrl: "https://mlflow.org/docs/latest/genai/eval-monitor/running-evaluation/conversation-simulation/",
  oneLineWhy:
    "MLflow gives you the open-source primitives and vocabulary — ConversationSimulator, conversation-level scorers, evaluation datasets — to implement everything from prior lessons reproducibly and CI-friendly.",
  estimatedMinutes: 35,
  phase: "advanced",
  prerequisites: ["Lessons 0–7 (full simulate-judge-loop mental model)"],
  learningObjectives: [
    "Build a multi-turn evaluation harness using MLflow ConversationSimulator and `mlflow.genai.evaluate()`",
    "Use ConversationCompleteness and UserFrustration as conversation-level scorers and explain why per-turn scoring misses these",
    "Version conversation simulation datasets and tie experiments to agent git SHA for reproducible regression",
    "Translate MLflow primitives into the Hamming/Coval/Braintrust vocabulary so you can speak across vendors",
  ],
  theory: [
    {
      heading: "1. Why MLflow matters in the voice QA toolkit",
      body: `Hamming, Coval, and Braintrust are products. **MLflow is the open-source primitive layer.** It gives you:

- An experiment tracking server.
- Versioned evaluation datasets.
- A standard \`mlflow.genai.evaluate()\` API that runs your function over a dataset, applies scorers, and stores results comparable across runs.
- A built-in **ConversationSimulator** (experimental in MLflow 3.10+) for multi-turn dialogue.
- A small set of **multi-turn scorers** like \`ConversationCompleteness\` and \`UserFrustration\`.

You can build the entire Hamming / Coval / Braintrust workflow on MLflow primitives. Many enterprise teams do — either because they already use MLflow for classical ML and want one observability stack, or because they want to avoid vendor lock-in.

**Honest caveat to mention in interviews:** the conversation simulation feature is experimental; APIs may change in future versions. Wrap it behind your own internal interface so you can swap implementations.`,
      confidence: "documented",
    },
    {
      heading: "2. The workflow — define cases, simulator, agent, evaluate",
      body: `MLflow's four-step pattern:

\`\`\`
1. Define test cases (goals, personas, context)
       or extract from existing production sessions
2. Create ConversationSimulator with those cases + config
3. Define your agent function: f(history: list[Message]) -> AgentResponse
4. Run mlflow.genai.evaluate(simulator, scorers=[...])
\`\`\`

**End-to-end Python skeleton:**

\`\`\`python
import mlflow
from mlflow.genai import evaluate, scorers
from mlflow.genai.conversations import ConversationSimulator

# 1. Test cases
test_cases = [
    {
        "case_id': 'RESCHED_01",
        "goal': 'Reschedule cleaning from Tue to Fri after 2pm",
        "persona": {"tone": "polite, rushed", "knowledge": "knows DOB"},
        "max_turns": 8,
    },
    {
        "case_id': 'CANCEL_AMBIGUOUS_01",
        "goal': 'Cancel my appointment but I don't remember which one",
        "persona": {"tone": "confused, apologetic"},
        "max_turns": 10,
    },
]

# 2. Simulator
sim = ConversationSimulator(test_cases=test_cases,
                            user_model="gpt-4o-mini",   # cheap simulator
                            user_system_prompt=USER_SIM_PROMPT)

# 3. Agent under test — MUST accept full history
def my_agent(history: list[dict]) -> dict:
    # call your real agent; returns {"text": ..., "tool_calls": [...]}
    return your_agent.respond(history)

# 4. Evaluate
with mlflow.start_run(run_name="dental_agent_v2.4_reg"):
    mlflow.set_tags({
        "agent_sha': 'a1b2c3d",
        "agent_prompt_version': 'v2.4.1",
        "dataset_version': 'v3.2",
        "judge_model': 'gpt-4o-2024-08-06",
    })
    results = evaluate(
        simulator=sim,
        agent=my_agent,
        scorers=[
            scorers.ConversationCompleteness(model="gpt-4o-2024-08-06"),
            scorers.UserFrustration(model="gpt-4o-2024-08-06"),
            my_custom_tool_accuracy_scorer,
            my_custom_compliance_scorer,
        ],
    )

mlflow.log_metric("pass_rate", results.pass_rate)
\`\`\`

**Five things to internalize about this snippet:**

1. **Agent receives full history.** Same as production. Lesson 3 mistake #1 if you forget.
2. **Tags include agent SHA, dataset version, judge model.** Reproducibility 101.
3. **Cheap simulator, strong judge.** Lesson 3 best practice.
4. **Built-in conversation scorers + custom ones in the same list.** Conversation-level + rule-based + LLM-judge.
5. **Wrap your real agent behind \`my_agent\`.** Same function works in production traces — you do not maintain two implementations.`,
      confidence: "documented",
    },
    {
      heading: "3. Conversation-level scorers — what single-turn eval misses",
      body: `MLflow ships two flagship conversation-level scorers. Their value is that they grade properties that are only visible at the level of an entire dialogue:

**ConversationCompleteness.** Did the agent answer all of the user's questions by the end of the conversation?

This catches:
- The user asked three questions; the agent answered two and forgot the third.
- The user's real question was hidden inside a long utterance, and the agent answered the surface question only.
- The conversation ended with the goal partially complete (booking confirmed but ETA never given).

**UserFrustration.** Did the user become frustrated during the conversation, and did the agent make it worse?

This catches:
- Agent kept asking the same clarifying question; user's tone escalated.
- Agent dismissed user's concern instead of acknowledging it.
- Long silences or repeated misunderstandings.

**Why per-turn scoring misses these.** Per-turn checks (intent right, tool called, regex passed) can be 100% pass while the user still leaves the call frustrated and missing answer #3. The metric must look across the entire trajectory.

**Custom conversation-level scorers you should consider writing:**
- TurnCountAgainstBudget — turns vs scenario's expected baseline.
- SentimentTrajectory — slope of user-sentiment per turn (negative slope = bad).
- ContextRetention — did the agent forget something the user told them earlier?
- DeflectionCount — number of times the agent dodged or asked for restatement.

**Implementation sketch for a custom scorer:**

\`\`\`python
class TurnBudgetScorer:
    def __init__(self, baseline_per_intent):
        self.baseline = baseline_per_intent

    def __call__(self, conversation):
        intent = conversation.metadata["intent"]
        budget = self.baseline.get(intent, 6)
        used = len(conversation.turns)
        return {"score": min(1.0, budget / max(used, 1)),
                "rationale': f'used {used}/{budget} turns",
                "passed": used <= budget * 1.2}
\`\`\``,
      confidence: "documented",
    },
    {
      heading: "4. Versioning datasets and reproducible regression",
      body: `MLflow Evaluation Datasets are version-pinnable artifacts. This is the open-source mechanism for the "dataset version + agent SHA + judge version" discipline from Lesson 2.

\`\`\`python
import mlflow.data

dataset = mlflow.data.from_python(
    test_cases,
    name="dental_regression",
    version="v3.2",
    metadata={"source": "designed + production-derived 2025-W42"}
)

with mlflow.start_run(...):
    mlflow.log_input(dataset)             # ties this run to dataset v3.2
    results = evaluate(...)
\`\`\`

**Comparing runs.** Two runs are comparable when:
- Same dataset version.
- Same judge model + judge prompt version.
- Same scorer list.

Otherwise the comparison is meaningless. MLflow's UI / API lets you diff runs and aggregate metrics across runs.

**CI integration.** In your CI workflow:

\`\`\`yaml
# .github/workflows/voice-eval.yml (excerpt)
- name: Voice agent regression
  run: |
    python -m voice_qa.run_mlflow \\
      --agent-sha $GITHUB_SHA \\
      --dataset dental_regression@v3.2 \\
      --judge-model gpt-4o-2024-08-06 \\
      --baseline-run $BASELINE_RUN_ID \\
      --gate "pass_rate>=baseline-0.02,frustration_pass>=0.95"
- name: Comment on PR
  run: python -m voice_qa.comment_pr --pr $PR_NUMBER --run-id $RUN_ID
\`\`\`

The CI gate is the open-source equivalent of Hamming's CI integration; the dataset versioning is the open-source equivalent of Braintrust's Experiments. Same discipline, different vendor.`,
      confidence: "documented",
    },
    {
      heading: "5. Red-teaming with simulated personas at scale",
      body: `MLflow positions ConversationSimulator explicitly for red-teaming: stress-test the agent with diverse user behaviors at scale.

**Practical patterns:**

- **Persona matrix.** Same goal × 10 personas (calm, rushed, elderly, ESL, adversarial, drunk, confused, hostile, ambiguous, multi-task) → 10 conversations per scenario. Maps to Lesson 6 adversarial axes.
- **Goal mutations.** Single goal expanded into "reasonable variations a user might phrase" via LLM generation, then humans curate. Each variation becomes a case.
- **Failure injection.** Override tool responses on the agent side to return errors, timeouts, conflicts — test robustness (Lesson 5).
- **Adversarial seeds.** Hand-craft 20 known-difficult cases (prompt injection, multi-intent chaos, contradictions) and keep them in a separate \`adversarial_dataset\`.

**Scale operationally:** simulator runs are parallelizable. With 50 workers you can run 1,000 conversations in under an hour. This is what makes pre-deploy "500 statistical" runs (Lesson 7) practical.

**Cost note:** simulator + agent + judge for 1 conversation ≈ \$0.02–0.05 in 2026 prices. 1,000 conversations ≈ \$20–50. Cheap relative to a single misshipped prompt.`,
      confidence: "industry-pattern",
    },
    {
      heading: "6. Mapping MLflow vocabulary to the rest of the course",
      body: `Once you understand MLflow primitives, the "same loop, different brand name" pattern becomes obvious:

| MLflow term | Hamming term | Coval term | Braintrust term |
| --- | --- | --- | --- |
| Test case | Scenario | Scenario | Eval case |
| Persona | Persona | Persona profile | Persona |
| ConversationSimulator | Scenario engine | Simulation layer | Conversation runner |
| Agent function (\`f(history)\`) | Agent under test | Agent | Eval target |
| Scorer | Validation criteria | Eval rubric | Scorer |
| Evaluation Dataset (versioned) | Golden set | Test catalog | Dataset |
| MLflow Run / Experiment | Test run | Run | Experiment |
| Tags (SHA, dataset version) | Run metadata | Provenance | Metadata |
| ConversationCompleteness | Goal completion | Task completion | Multi-turn scorer |
| UserFrustration | Sentiment trajectory | Frustration metric | Custom scorer |

**Why this matters for interviews.** You will encounter a customer who already uses one of these — and your job as an FDE is to translate. "Your MLflow ConversationSimulator + Evaluation Dataset is exactly what we'd call a scenario suite. Here's how we'd wire it into our regression gate." That code-switching ability is the FDE signal.`,
      confidence: "industry-pattern",
    },
  ],
  workedExamples: [
    {
      id: "ml-w1",
      title: "Worked example — wiring MLflow into a CI regression gate",
      scenario:
        "Build a complete CI flow that runs MLflow evaluation on every PR, posts the diff vs baseline, and blocks merge on regression.",
      walkthrough: `**Step 1 — Define the gate logic.**

\`\`\`python
# voice_qa/run_mlflow.py
import mlflow
from mlflow.genai import evaluate

def main(args):
    sim = build_simulator(args.dataset)
    agent = lambda hist: my_agent.respond(hist, sha=args.agent_sha)

    with mlflow.start_run(run_name=f"pr-{args.pr}-{args.agent_sha[:7]}") as run:
        mlflow.set_tags({"agent_sha": args.agent_sha,
                         "dataset": args.dataset,
                         "judge_model": args.judge_model,
                         "baseline_run": args.baseline_run})
        result = evaluate(simulator=sim, agent=agent,
                          scorers=load_scorers(args.judge_model))

    baseline = mlflow.get_run(args.baseline_run).data.metrics
    deltas = {k: result.metrics[k] - baseline.get(k, 0) for k in result.metrics}

    gate_violations = []
    if deltas["pass_rate"] < -0.02:
        gate_violations.append(f"pass_rate dropped {deltas['pass_rate']:.1%}")
    if result.metrics["frustration_pass"] < 0.95:
        gate_violations.append(f"frustration_pass {result.metrics['frustration_pass']:.1%} <95%")

    write_pr_comment(args.pr, run.info.run_id, result.metrics, deltas, gate_violations)
    sys.exit(1 if gate_violations else 0)
\`\`\`

**Step 2 — CI workflow.**

\`\`\`yaml
on: pull_request
jobs:
  voice-eval:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run voice eval
        run: |
          python -m voice_qa.run_mlflow \\
            --agent-sha $GITHUB_SHA \\
            --pr $PR_NUMBER \\
            --dataset dental_regression \\
            --judge-model gpt-4o-2024-08-06 \\
            --baseline-run $BASELINE_RUN_ID
\`\`\`

**Step 3 — PR comment template.** Markdown table with current vs baseline metrics, deltas, and any gate violations. Link to MLflow UI for the run.

This is the full Hamming-style regression gate, built on open-source MLflow. Customer can adopt without licensing.`,
    },
    {
      id: "ml-w2",
      title: "Worked example — a conversation-level scorer for context retention",
      scenario:
        "Write a custom MLflow scorer that flags when the agent forgets information the user provided earlier in the conversation (e.g. user said their name in turn 1, agent asks for it again in turn 5).",
      walkthrough: `\`\`\`python
import re
from dataclasses import dataclass

@dataclass
class ScorerResult:
    score: float
    rationale: str
    passed: bool

class ContextRetentionScorer: 'Flag when the agent re-asks for info the user already provided.'"

    def __init__(self):
        self.entity_patterns = {
            "name":  re.compile(r"\\b(?:my name is|i'm|i am)\\s+([A-Z][a-z]+)"),
            "dob":   re.compile(r"\\b((?:\\d{1,2}[/\\- ]){2}\\d{2,4}|[a-z]+\\s+\\d{1,2})", re.I),
            "phone": re.compile(r"\\b(\\d{3}[\\- ]?\\d{3}[\\- ]?\\d{4})\\b"),
        }

    def __call__(self, conversation) -> ScorerResult:
        provided = {}   # entity_name -> turn_idx
        violations = []
        for idx, turn in enumerate(conversation.turns):
            if turn.role == "user":
                for name, pat in self.entity_patterns.items():
                    if pat.search(turn.text):
                        provided.setdefault(name, idx)
            elif turn.role == "assistant":
                for name in self.entity_patterns:
                    if name in provided and idx > provided[name]:
                        if self._asks_for(turn.text, name):
                            violations.append(
                                f"re-asked for {name} at turn {idx} "
                                f"(user provided at turn {provided[name]})")

        score = 1.0 if not violations else max(0.0, 1.0 - 0.3 * len(violations))
        return ScorerResult(
            score=score,
            rationale="; ".join(violations) if violations else "no re-asks",
            passed=score >= 0.7,
        )

    def _asks_for(self, agent_text: str, entity: str) -> bool:
        prompts = {
            "name":  ["your name", "what's your name", "may i have your name"],
            "dob":   ["date of birth", "your dob", "when were you born"],
            "phone": ["phone number", "best number to reach"],
        }
        return any(p in agent_text.lower() for p in prompts.get(entity, []))
\`\`\`

**Why this is conversation-level not per-turn:** the violation is defined by *two turns at different positions*. No per-turn check can express "you asked for X *after* the user already said X."

**Wire it into evaluate:**

\`\`\`python
results = evaluate(simulator=sim, agent=my_agent,
                   scorers=[ContextRetentionScorer(),
                            scorers.ConversationCompleteness(...),
                            ...])
\`\`\``,
    },
  ],
  commonMistakes: [
    {
      mistake: "Treating MLflow conversation simulation as production-ready and not flagging its experimental status.",
      why: "APIs may change between MLflow versions; client code can break silently on upgrades.",
      instead:
        "Wrap MLflow primitives behind your own internal interface (e.g. \`voice_qa.run_eval\`) so you can swap implementations.",
    },
    {
      mistake: "Using only per-turn scorers and ignoring ConversationCompleteness/UserFrustration.",
      why: "Multi-turn properties (incomplete answers, rising frustration) are invisible to per-turn checks; you ship calls that nominally pass every turn but leave users unhappy.",
      instead: "Always include at least one conversation-level scorer; write custom ones for the properties your product cares about.",
    },
    {
      mistake: "Not tagging runs with agent SHA, dataset version, and judge model.",
      why: "You cannot diff runs across time meaningfully; baselines become noise.",
      instead: "Set tags at the start of every \`mlflow.start_run()\`; treat them as required, not optional.",
    },
    {
      mistake: "Mixing simulator and judge models.",
      why: "Using the same model family for the user-sim and the judge invites self-preference bias.",
      instead: "Cheap small model for the simulator (e.g. gpt-4o-mini); pinned strong model from a different family for the judge.",
    },
    {
      mistake: "Running evaluation serially in CI and timing out.",
      why: "Conversation simulation is naturally parallel; serial execution makes regression gates impractically slow.",
      instead: "Parallelize across workers (each scenario × trial is independent); cap concurrency to your model rate limits.",
    },
  ],
  keyTakeaways: [
    "MLflow gives you open-source primitives for everything Hamming/Coval/Braintrust productize — ConversationSimulator, evaluate(), scorers, datasets.",
    "ConversationCompleteness and UserFrustration are flagship conversation-level scorers; per-turn checks cannot catch what they catch.",
    "Version-pin dataset, judge model, and agent SHA per run; otherwise comparison is meaningless.",
    "Wrap MLflow behind your own interface — the conversation API is experimental.",
    "Vendor vocabulary differs but the loop is identical; learn to translate.",
  ],
  interviewBullets: ["I sketch the MLflow loop: test cases → ConversationSimulator → agent(history) → evaluate(scorers).",
    "'Built-in ConversationCompleteness and UserFrustration scorers catch multi-turn failures per-turn evals miss.",
    "'I tag every run with agent SHA, dataset version, and judge model — comparability is a precondition for regression.",
    "'I parallelize conversation simulation across workers — sub-hour pre-deploy gates with 500+ runs.",
    "'MLflow primitives translate one-to-one into Hamming/Coval/Braintrust vocabulary; the loop is the same.",
  ],
  readAloud: [
    "MLflow is the open source primitive layer — Conversation Simulator, evaluate, scorers, and evaluation datasets.",
    "The workflow is define test cases, create a simulator, define an agent that takes history, and run mlflow dot genai dot evaluate with scorers.",
    "The agent under test must accept full conversation history exactly as production does.",
    "I use a cheap small model for the user simulator and a pinned strong model from a different family for the judge.",
    "Conversation level scorers like Conversation Completeness and User Frustration grade properties that per turn checks cannot see.",
    "Conversation Completeness catches the case where the user asked three questions and the agent only answered two.",
    "User Frustration detects when the agent's behavior worsens the user's mood across turns.",
    "I always tag the run with agent SHA, dataset version, and judge model — comparability is a precondition for regression.",
    "The MLflow vocabulary maps one to one onto Hamming, Coval, and Braintrust terms — same loop, different brand name.",
  ],
  quiz: [
    {
      id: "ml-q1",
      question:
        "Which is MOST important to set as an MLflow tag at the start of every evaluation run for regression to be meaningful?",
      options: [
        "Engineer's favorite color.",
        "Agent git SHA + dataset version + judge model version.",
        "Office floor number.",
        "Number of test cases only.",
      ],
      correctIndex: 1,
      explanation: "Reproducibility requires pinning agent, dataset, and judge across runs to enable apples-to-apples comparison.",
      difficulty: "easy",
    },
    {
      id: "ml-q2",
      question: "ConversationCompleteness catches issues that single-turn evaluation misses because:",
      options: [
        "It runs faster.",
        "Completeness is a property of the entire dialogue — answers may be incomplete only when looked at across all turns.",
        "It ignores users.",
        "It replaces latency testing.",
      ],
      correctIndex: 1,
      explanation:
        "Some properties are inherently multi-turn (all questions answered, frustration trajectory). They cannot be assessed per turn.",
      difficulty: "medium",
    },
    {
      id: "ml-q3",
      question: "The agent function passed to MLflow evaluate should accept:",
      options: [
        "Only the latest user message.",
        "Full conversation history (multi-turn context) — same as production.",
        "Raw WAV with no transcription.",
        "Database credentials.",
      ],
      correctIndex: 1,
      explanation:
        "Mirroring production means passing full history; without it multi-turn context bugs hide.",
      difficulty: "easy",
    },
    {
      id: "ml-q4",
      question: "MLflow conversation simulation status (as of MLflow 3.10) is best described as:",
      options: [
        "Deprecated.",
        "Experimental — APIs may change; wrap behind your own interface.",
        "Mandatory.",
        "A REST endpoint only.",
      ],
      correctIndex: 1,
      explanation: "Docs label it experimental; honest answer in interviews + wrap for swapability.",
      difficulty: "hard",
    },
    {
      id: "ml-q5",
      question: "Why use a different model family for the judge than for the user simulator?",
      options: [
        "Cheaper.",
        "Reduces self-preference bias — judges tend to favor outputs from their own model family.",
        "Required by GDPR.",
        "Faster on the same GPU.",
      ],
      correctIndex: 1,
      explanation: "Self-preference is a documented LLM-judge bias; cross-family judging mitigates it.",
      difficulty: "medium",
    },
  ],
  practice: [
    {
      id: "ml-p1",
      title: "MLflow harness skeleton",
      prompt:
        "Write a complete (runnable, mocked-LLM) MLflow harness: 3 test cases, ConversationSimulator, agent function accepting history, evaluate() with 2 scorers, tags, and a printed metrics summary.",
      timeMinutes: 40,
      successCriteria: [
        "Tags include agent SHA + dataset version + judge model",
        "Agent receives full history",
        "Built-in + custom scorer used together",
        "Summary printed",
      ],
    },
    {
      id: "ml-p2",
      title: "Custom conversation-level scorer",
      prompt:
        "Implement a custom MLflow scorer that detects when the agent makes more than 2 turn-level apologies in a single conversation (proxy for hedging/uncertainty). Include unit tests with at least 3 cases.",
      timeMinutes: 30,
      successCriteria: [
        "Scorer is conversation-level (looks across turns)",
        "Returns score + rationale + passed",
        "Tests cover 0, 1, 3+ apologies",
        "Threshold and rationale clearly documented",
      ],
    },
    {
      id: "ml-p3",
      title: "Translate vocabulary",
      prompt:
        "Take a customer who uses Braintrust today and explain (1 page) how their existing assets map to MLflow primitives if they wanted to migrate, AND vice versa. Identify the 2–3 gaps that would actually be friction.",
      timeMinutes: 20,
      successCriteria: [
        "Table of equivalences (dataset, run, scorer, trace)",
        "Honest acknowledgement of gaps",
        "Migration path realistic, not marketing",
      ],
    },
  ],
  flashcards: [
    { id: "ml-f1", front: "MLflow eval workflow", back: "Test cases → ConversationSimulator → agent(history) → evaluate(scorers)" },
    { id: "ml-f2", front: "ConversationCompleteness", back: "Are all user questions answered by conversation end?" },
    { id: "ml-f3", front: "UserFrustration", back: "Did frustration rise; did agent worsen it?" },
    { id: "ml-f4", front: "Required tags per run", back: "agent_sha, dataset_version, judge_model" },
    { id: "ml-f5", front: "Sim vs judge model rule", back: "Different families to avoid self-preference bias" },
    { id: "ml-f6", front: "MLflow sim feature status", back: "Experimental (3.10+); wrap behind own interface" },
    { id: "ml-f7", front: "Why parallelize evaluation", back: "Each scenario × trial is independent; sub-hour pre-deploy gates with 500+ runs" },
  ],
  furtherReading: [
    {
      label: "MLflow — Conversation Simulation",
      url: "https://mlflow.org/docs/latest/genai/eval-monitor/running-evaluation/conversation-simulation/",
    },
    {
      label: "MLflow blog — Multi-turn evaluation & simulation",
      url: "http://mlflow.org/blog/multiturn-evaluation",
    },
  ],
};
