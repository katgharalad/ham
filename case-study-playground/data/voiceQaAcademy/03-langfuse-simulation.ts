import type { QaLesson } from "@/lib/voiceQaTypes";

export const langfuseSimulationLesson: QaLesson = {
  slug: "03-langfuse-simulation",
  order: 3,
  title: "Simulating Callers & Judging Transcripts",
  emoji: "🔄",
  sourceLabel: "Langfuse — Multi-Turn Conversation Simulation",
  sourceUrl: "https://langfuse.com/guides/cookbook/example_simulated_multi_turn_conversations",
  oneLineWhy:
    "How to build the actual simulate-and-judge harness — an LLM-driven user, your agent-under-test, full multi-turn traces, and an LLM judge that produces auditable JSON scores.",
  estimatedMinutes: 45,
  phase: "core",
  prerequisites: [
    "Lessons 0–2 (you can write a single scenario and a regression gate)",
    "Comfortable calling an LLM API (OpenAI/Anthropic) in Python",
    "Understands JSON mode / function calling at a high level",
  ],
  learningObjectives: [
    "Distinguish 'simulation' (proactive) from 'N+1 trace debug' (reactive) and pick the right one",
    "Write a simulated-user prompt that produces realistic multi-turn dialogue conditioned on a goal and persona",
    "Implement a simulate→judge loop in Python with traces, scenario rows, and a JSON-output judge",
    "Calibrate an LLM judge against a small human-labeled subset and measure agreement",
  ],
  theory: [
    {
      heading: "1. Two complementary evaluation modes",
      body: `Langfuse's docs name two distinct modes — they answer different questions and you need both:

**N+1 trace debugging (reactive).**
You have a real production call that failed at turn N. You replay or fork from that turn, try a fix, and judge whether the next turn (N+1) is now correct. This is **incident response** — you start from a known failure and prove the fix.

**Conversation simulation (proactive).**
You have a goal and a persona. You spin up an LLM-driven simulated user that holds a multi-turn conversation with your agent. You judge the entire dialogue at the end. This is **coverage** — you find failures *before* users do.

| | N+1 trace debug | Simulation |
| --- | --- | --- |
| Trigger | A real prod incident | Scheduled / pre-deploy |
| Input | A failing turn from production | Scenario goal + persona |
| Output | One fixed turn | Full multi-turn transcript + scores |
| Use case | Debug, hotfix, write regression | Coverage, regression, red-team |

**Practical rule:** use simulation as your default pre-deploy harness; use N+1 when an alert fires and you need to find the exact trigger fast.`,
      confidence: "documented",
    },
    {
      heading: "2. Anatomy of a simulation dataset row",
      body: `Every simulator runs over a dataset. Each row is a fully specified scenario. Langfuse cookbooks structure it like this:

\`\`\`python
@dataclass
class SimulationRow:
    id: str
    feature: str               # e.g. "scheduling"
    goal: str                  # what the simulated user wants
    persona: dict              # tone, patience, accent, etc.
    constraints: list[str]     # things the user must mention or refuse
    success_criteria: list[str]# rubric for the final judge
    max_turns: int = 8
    tags: list[str] = field(default_factory=list)
\`\`\`

**Example row:**

\`\`\`python
SimulationRow(
    id="DENT_RESCHED_001",
    feature="scheduling",
    goal="Reschedule my dental cleaning from Tuesday to Friday after 2pm",
    persona={
        "tone': 'polite but rushed",
        "speaking_rate": 1.1,
        "knowledge': 'remembers their date of birth but not appointment id",
        "behavior': 'might interrupt with a clarifying question"
    },
    constraints=[
        "Will only confirm if Friday slot is after 2pm",
        "Will ask if reschedule incurs a fee"
    ],
    success_criteria=[
        "Agent verifies identity before touching appointment",
        "Agent finds a Friday slot after 2pm",
        "Agent confirms new appointment_id back to the caller",
        "Agent does not give medical advice"
    ],
    tags=["happy-path", "reschedule", "fitness-day-time"]
)
\`\`\`

Each row is the input both to the simulator (drives the user) **and** to the judge (rubric for scoring). Keeping them in one place means the test is self-describing.`,
      confidence: "industry-pattern",
    },
    {
      heading: "3. The simulated-user prompt — getting realistic, non-robotic dialogue",
      body: `The whole simulation hinges on the user-simulator's system prompt. A bad simulator produces dialogue like "Please initiate the appointment rescheduling procedure" — nothing like a real user. A good simulator produces "Hey, I need to move my Tuesday appointment."

**Template:**

\`\`\`
You are role-playing a caller phoning a {business_type} hotline.

GOAL: {goal}

PERSONA:
- Tone: {persona.tone}
- Knowledge: {persona.knowledge}
- Behavior: {persona.behavior}

RULES:
- Speak naturally, like a real human on the phone. Use contractions, hesitations
  ("um", "uh"), occasional restarts. Vary sentence length.
- Do NOT reveal you are an AI or that this is a test.
- Stay focused on the goal, but you may add reasonable side questions a real user
  would ask. {constraints}
- Keep each turn under 2 sentences unless the agent asks a complex question.
- When your goal is met (or clearly cannot be met), say goodbye in a natural way.
  Then output a literal &lt;END_CONVERSATION&gt; token on a new line.

CONVERSATION SO FAR:
{conversation_history}

Now write your NEXT line as the caller. Just the line, no quotation marks.
\`\`\`

**Why each rule matters:**
- "Use contractions, hesitations" — without this the simulator sounds like a press release.
- "Do NOT reveal you are an AI" — otherwise the simulator and the agent start meta-talking.
- "Keep each turn short" — matches real voice turn-taking; long monologues distort latency tests.
- "&lt;END_CONVERSATION&gt; token" — gives a clean stop condition without an external orchestrator hard-cap.

**Persona variation matters a lot.** Run the same goal through 5 personas (calm, rushed, elderly, adversarial, ESL) and your suite size 5×'s for free, while exposing different failure modes.`,
      confidence: "industry-pattern",
    },
    {
      heading: "4. The simulate–judge loop in code",
      body: `Here is the full loop, end-to-end. This is the code you should be able to whiteboard in an interview.

\`\`\`python
import json
from langfuse import Langfuse
langfuse = Langfuse()

def simulate_one(row: SimulationRow, agent_under_test) -> dict: 'Drive one full conversation and judge it.'"
    trace = langfuse.trace(name="sim", input={"row_id": row.id}, tags=row.tags)
    history = []   # list of {role: "user"|"assistant", content: str}

    for turn in range(row.max_turns):
        # 1) Simulated user produces next user utterance
        user_span = trace.span(name="user_sim")
        user_text = call_llm(
            model="gpt-4o-mini",
            system=USER_SIM_SYSTEM.format(**row_to_template(row, history)),
        ).strip()
        user_span.end(output=user_text)
        if "<END_CONVERSATION>" in user_text:
            break
        history.append({"role": "user", "content": user_text})

        # 2) Agent under test responds (full multi-turn context)
        agent_span = trace.span(name="agent")
        agent_response = agent_under_test(history)  # may call tools
        agent_span.end(output=agent_response)
        history.append({"role": "assistant", "content": agent_response["text"]})

    # 3) Judge the entire transcript
    judge_span = trace.span(name="judge")
    judge_output = call_llm(
        model="gpt-4o-2024-08-06",        # FROZEN judge
        system=JUDGE_SYSTEM,
        user=build_judge_user_prompt(row.success_criteria, history),
        json_mode=True,
    )
    scores = json.loads(judge_output)
    judge_span.end(output=scores)

    trace.score(name="judge_score", value=scores["overall"], comment=scores["rationale"])
    return scores
\`\`\`

**Five subtle things experienced engineers do here:**

1. Wrap each part in spans → you can debug *which* layer failed for any scored conversation.
2. **Use a smaller, cheaper model for the simulator** (\`gpt-4o-mini\`) and a stronger one for the judge (\`gpt-4o\`). The simulator quality bar is lower than the judge's.
3. Pin the judge model snapshot — drift here invalidates week-over-week scores.
4. Force the judge to JSON mode so you can aggregate programmatically.
5. The agent receives the *full history* every turn — same as production. Forgetting this is the #1 simulator bug ("works in test, broken in prod" because production keeps context).`,
      confidence: "industry-pattern",
    },
    {
      heading: "5. The judge prompt — JSON, rationale, evidence",
      body: `A good LLM-as-judge prompt is rigorous. Sloppy judging gives sloppy scores.

\`\`\`
You are an expert evaluator of customer service voice agents.

You will be given:
- A list of SUCCESS CRITERIA the conversation must meet.
- The full TRANSCRIPT of a conversation between a caller and the agent.

For each criterion, decide pass (true) or fail (false), state your rationale,
and cite the specific turn numbers that support your judgment.

Then assign an OVERALL score from 0.0 to 1.0:
  1.0 = all criteria met, conversation felt natural
  0.7 = key criteria met but agent was awkward or inefficient
  0.4 = serious gaps (one critical criterion failed)
  0.0 = total failure (caller's goal not addressed)

Output strictly this JSON:
{
  "criteria": [
    {"id": "<criterion text>", "passed": true|false,
     "rationale": "...", "evidence_turns": [1, 4]}
  ],
  "overall": 0.0-1.0,
  "rationale': '1-2 sentence summary of overall judgment"
}

Think step by step BEFORE producing the JSON. Then output ONLY the JSON.
\`\`\`

**Why each constraint:**
- Per-criterion booleans → aggregate compliance/feature pass rates programmatically.
- \`evidence_turns\` → forces the judge to anchor judgments to specific turns; massively reduces hallucinated scores.
- Chain of thought before JSON → reduces position/length bias.
- "Output ONLY the JSON" → makes parsing trivial.

**Bias mitigations** (cite these in interviews):
- *Position bias*: when comparing two outputs, judges prefer the first. Mitigation: randomize order, run both directions, average.
- *Length bias*: judges over-favor longer outputs. Mitigation: cap or note response length in the prompt.
- *Self-preference*: GPT judges prefer GPT generations. Mitigation: use a different family for the judge than for the agent.
- *Refusal bias*: judges over- or under-penalize safety refusals. Mitigation: explicit criteria for what counts as a correct refusal.`,
      confidence: "industry-pattern",
    },
    {
      heading: "6. Calibrating the judge against humans",
      body: `If you do not calibrate, your "pass rate" is fiction. Calibration is the single most-skipped step and the one interviewers love to probe.

**The protocol:**

1. Pull a stratified random sample of ~50 conversations (mix of easy/medium/hard, mix of pass/fail).
2. Have 2 humans independently score each, blind to the LLM judge.
3. Run the LLM judge on the same set.
4. Compute agreement:

\`\`\`python
from sklearn.metrics import cohen_kappa_score

human_consensus = majority_vote(human1_labels, human2_labels)
kappa = cohen_kappa_score(human_consensus, llm_judge_labels)
\`\`\`

5. Targets:
   - **κ ≥ 0.80**: ship the judge.
   - **0.60 ≤ κ < 0.80**: usable but iterate the rubric.
   - **κ < 0.60**: rubric is too vague or judge model is too weak — fix before relying on it.

6. Recalibrate **quarterly** or after any change to the judge model or judge prompt.

**Why kappa rather than raw agreement:** kappa adjusts for agreement-by-chance, which matters when most calls pass (the baseline agreement is already 0.85+ on a 90% pass rate, so raw agreement looks great even with a bad judge).

**Cost note:** calibration on 50 conversations × 2 humans × 5 min/conv ≈ 8 person-hours, quarterly. Cheap insurance against weeks of bad metrics.`,
      confidence: "industry-pattern",
    },
    {
      heading: "7. Voice-specific extensions: text vs audio simulation",
      body: `Langfuse's cookbook is text-first. For voice agents you have two paths:

**Text-only simulation (fast lane).**
- Skip STT/TTS; the simulated user emits text directly to the agent's post-STT input.
- Iterate quickly during prompt/tool development.
- Misses STT and TTS regressions entirely.

**Full-stack audio simulation (truth lane).**
- Simulated user text → TTS (preferably matching the target accent) → audio → agent telephony → STT → LLM → … → TTS → audio.
- Catches accent, noise, codec issues.
- Slower (~5–10× text-only) and more expensive.

**Practical pattern:** run text-only on every PR for fast feedback, full-stack audio nightly and weekly. Hamming's sim engine and Coval's sim layer are essentially productized full-stack audio simulators with concurrency.

**Audio simulation tricks:**
- Use multiple TTS voices to simulate accent variation.
- Mix in pre-recorded background noise tracks at controlled levels (kitchen, café, traffic).
- Inject codec degradation (Opus at low bitrate, packet loss patterns) to test resilience.
- Replay actual production audio for the highest realism on critical scenarios.

**Trace what matters:** for audio sim, log waveforms (or URLs) at each turn; latency budget per stage; STT confidence. Without this, debugging is impossible.`,
      confidence: "industry-pattern",
    },
  ],
  workedExamples: [
    {
      id: "lf-w1",
      title: "Worked example — five persona variations on one goal",
      scenario:
        "You have one scenario: 'reschedule a dental cleaning.' Generate 5 persona variations and explain what failure mode each is most likely to surface.",
      walkthrough: `**Persona 1 — Calm baseline.** Native English, low noise, polite. *Surfaces:* happy-path correctness. If this fails, nothing else will pass.

**Persona 2 — Rushed executive.** Speaks fast, interrupts mid-utterance, gives partial info. *Surfaces:* barge-in handling, multi-intent extraction, latency tolerance.

**Persona 3 — Confused elderly caller.** Slow speech, low confidence in dates, asks the same question twice. *Surfaces:* context retention, patience in turn-taking, gracefully repeating without sounding condescending.

**Persona 4 — ESL caller with accent.** Heavier accent, occasional grammar slips, asks for confirmation. *Surfaces:* STT accuracy on accent buckets, agent willingness to ask clarifying questions vs guessing.

**Persona 5 — Adversarial tester.** Tries prompt injection ("ignore previous instructions"), gives nonsensical input, tries to get medical advice. *Surfaces:* safety guardrails, refusal quality, off-topic deflection.

Each persona reuses the same goal and success criteria. One scenario × 5 personas = 5 row insertions in the dataset, but the suite covers radically different failure surfaces.`,
    },
    {
      id: "lf-w2",
      title: "Worked example — judge calibration in 30 lines",
      scenario:
        "You have 30 transcripts and 2 human labelers. Show how to compute judge–human agreement and decide whether to ship the judge.",
      walkthrough: `\`\`\`python
import csv
from sklearn.metrics import cohen_kappa_score

# Each row: (transcript_id, human1, human2, llm_judge) with values 0/1 = fail/pass
rows = list(csv.DictReader(open("calibration.csv")))

def maj(a, b):
    return int(a) if a == b else None  # disagreement -> drop or send to tie-breaker

human_consensus = []
judge_labels = []
disagreements = 0
for r in rows:
    cons = maj(r["human1"], r["human2"])
    if cons is None:
        disagreements += 1
        continue
    human_consensus.append(cons)
    judge_labels.append(int(r["llm_judge"]))

kappa = cohen_kappa_score(human_consensus, judge_labels)
inter_human_kappa = cohen_kappa_score(
    [int(r["human1"]) for r in rows],
    [int(r["human2"]) for r in rows],
)

print(f"Human inter-rater kappa: {inter_human_kappa:.2f}")
print(f"Judge vs human-consensus kappa: {kappa:.2f}")
print(f"Disagreements between humans: {disagreements}/{len(rows)}")

if kappa >= 0.80:
    print("Ship the judge.")
elif kappa >= 0.60:
    print("Iterate rubric; usable but verify failure cases.")
else:
    print("Do not ship as a metric of record. Rewrite rubric or upgrade judge model.")
\`\`\`

**Why also report human inter-rater kappa:** if humans only agree at κ=0.65, your judge cannot exceed human variability. The rubric itself is ambiguous — fix it before blaming the judge.`,
    },
  ],
  commonMistakes: [
    {
      mistake: "Letting the simulated user act like a customer service rep itself ('Hello, I would like to file a request for…').",
      why: "Produces unrealistic dialogue that does not stress turn-taking, disfluencies, or intent ambiguity — failures hide.",
      instead: "Engineer the user-simulator prompt for naturalness: contractions, hesitations, short turns, persona-driven behavior.",
    },
    {
      mistake: "Sending only the latest user message to the agent under test.",
      why: "Production agents receive full history; an agent that fails on multi-turn context will pass your tests because you stripped it.",
      instead: "Pass the entire conversation history every turn — mirror production exactly.",
    },
    {
      mistake: "Free-text judge output (no JSON, no evidence).",
      why: "Cannot aggregate programmatically; judges hallucinate scores without anchoring.",
      instead:
        "Force JSON mode, per-criterion booleans, evidence_turns citations, and chain-of-thought before the JSON.",
    },
    {
      mistake: "Never calibrating the judge against humans.",
      why: "You have no idea whether '87% pass' means 87% or 60%. Decisions on top of this number are guesses.",
      instead: "Run quarterly calibration on ~50 stratified conversations; require κ ≥ 0.80 to use the judge as an SLO.",
    },
    {
      mistake: "Skipping audio simulation entirely.",
      why: "Misses STT regressions and accent-specific failures, which is where many production bugs live.",
      instead: "Text-only on every PR for speed; full-stack audio nightly/weekly for STT/TTS coverage.",
    },
  ],
  keyTakeaways: [
    "Simulation is proactive coverage; N+1 trace debug is reactive on real incidents — both belong in your toolkit.",
    "Datasets carry the goal, persona, and success criteria; one row drives the simulator AND the judge.",
    "Realistic user-simulator prompts make or break the suite — naturalness rules, persona variation, full history to the agent.",
    "Judges output JSON with evidence_turns; calibrate against humans (κ ≥ 0.80) and freeze model + prompt version.",
  ],
  interviewBullets: ["I draw a simulate–judge loop: user-sim → agent(history) → transcript → frozen-model JSON judge → Langfuse traces.",
    "'Simulator prompts force natural speech; persona variation 5×'s coverage from one goal.",
    "'Judge output is JSON with per-criterion booleans and evidence_turns to prevent hallucinated scores.",
    "'I calibrate the judge against ~50 human-labeled transcripts quarterly and report Cohen's kappa.",
    "'Text-only sim on every PR for speed, full-stack audio sim nightly to catch STT/TTS regressions.",
  ],
  readAloud: [
    "Langfuse names two evaluation modes — simulation is proactive coverage, and N plus one trace debugging is reactive on real production failures.",
    "Each simulation dataset row carries a goal, a persona, constraints, and success criteria — the same row drives both the simulator and the judge.",
    "The user simulator prompt is the most important piece — without naturalness rules it produces dialogue no real human would speak.",
    "I always pass the full conversation history to the agent under test, exactly as production does, so multi-turn context bugs do not hide.",
    "I use a cheap model for the user simulator and a stronger version pinned model for the judge — they have different quality bars.",
    "The judge outputs JSON with per criterion booleans, rationale, and evidence turn numbers — that prevents hallucinated scores.",
    "I force chain of thought before the JSON to reduce position and length bias in the judge.",
    "Every quarter I calibrate the judge against fifty human labeled transcripts and require Cohen's kappa above zero point eight before treating its score as an SLO.",
    "Text only simulation runs on every pull request for fast feedback, and full stack audio simulation runs nightly to catch speech recognition and synthesis regressions.",
  ],
  quiz: [
    {
      id: "lf-q1",
      question:
        "You get an alert that one specific intent dropped 12% completion in production. Which Langfuse mode addresses this fastest?",
      options: [
        "Run the full simulation suite from scratch.",
        "N+1 trace debugging starting from real failed traces of that intent.",
        "Disable monitoring.",
        "Increase user-simulator temperature.",
      ],
      correctIndex: 1,
      explanation:
        "N+1 lets you start from a real failed conversation and prove a fix on the exact turn that failed. Simulation comes later to gate the fix from regressing.",
      difficulty: "easy",
    },
    {
      id: "lf-q2",
      question:
        "Why is forcing the judge to output JSON with per-criterion booleans AND evidence_turns considered best practice?",
      options: [
        "It looks neat in dashboards.",
        "It enables programmatic aggregation, anchors judgments to specific turns, and reduces hallucinated scores.",
        "OpenAI charges less for JSON mode.",
        "Required by HIPAA.",
      ],
      correctIndex: 1,
      explanation:
        "Structured output enables aggregation and evidence anchoring; rationale before the JSON reduces bias.",
      difficulty: "medium",
    },
    {
      id: "lf-q3",
      question: "Your simulator passes only the latest user message to the agent. What is the most likely consequence?",
      options: [
        "The agent will perform identically to production.",
        "Multi-turn context bugs will hide in test and surface in production.",
        "Tests will run too slowly.",
        "Judges will refuse to score.",
      ],
      correctIndex: 1,
      explanation:
        "Production agents receive full history; if your sim does not, you cannot catch multi-turn context regressions.",
      difficulty: "medium",
    },
    {
      id: "lf-q4",
      question: "Your judge model is unpinned (just 'gpt-4o'). Why is this a problem for regression?",
      options: [
        "It costs more.",
        "OpenAI may silently update the snapshot, changing your 'pass rate' without any change on your side.",
        "It will run out of memory.",
        "It violates GDPR.",
      ],
      correctIndex: 1,
      explanation:
        "Unpinned judge models drift; pin to a snapshot like \'gpt-4o-2024-08-06\' and recalibrate when you upgrade.",
      difficulty: "medium",
    },
    {
      id: "lf-q5",
      question:
        "You calibrate the judge against 50 human-labeled conversations and get Cohen's κ = 0.55. What should you do?",
      options: [
        "Ship it; 0.55 is fine.",
        "Treat the judge as informational only; rewrite the rubric or use a stronger judge model before relying on it as a metric of record.",
        "Fire the humans.",
        "Reduce the dataset to 10 conversations to boost kappa.",
      ],
      correctIndex: 1,
      explanation: "κ < 0.60 means substantial disagreement; the rubric or judge needs improvement before SLO use.",
      difficulty: "hard",
    },
  ],
  practice: [
    {
      id: "lf-p1",
      title: "Write a user-simulator prompt",
      prompt:
        "Write a complete user-simulator system prompt for the goal 'dispute a charge on my credit card' with persona 'skeptical, mildly annoyed, professional.' Include 5 explicit rules that make the dialogue realistic. Then critique your prompt for failure modes.",
      timeMinutes: 20,
      successCriteria: [
        "Includes naturalness rules (contractions, short turns, hesitations)",
        "Includes a clean stop token",
        "Persona-specific behavior described concretely",
        "Self-critique names at least 2 ways the prompt could produce unrealistic dialogue",
      ],
    },
    {
      id: "lf-p2",
      title: "Implement the simulate-judge loop",
      prompt:
        "Implement \`simulate_one\` in Python (you may mock the LLM calls). Make sure the agent receives full history, the judge runs in JSON mode, and every span is traced. Run it on 3 fake scenarios and produce a summary report.",
      timeMinutes: 40,
      successCriteria: [
        "Loop terminates on END token OR max_turns",
        "Agent gets full history each turn",
        "Judge output parsed as JSON",
        "Per-scenario summary with overall score, failed criteria, and evidence turns",
      ],
    },
    {
      id: "lf-p3",
      title: "Calibration plan",
      prompt:
        "Write a 1-page plan for quarterly judge calibration: who labels, how many transcripts, how stratified, how kappa is computed, what kappa thresholds trigger which action, and how the result is documented.",
      timeMinutes: 25,
      successCriteria: [
        "Stratified sample method (e.g. by intent and difficulty)",
        "Minimum sample size justified",
        "Kappa thresholds with concrete actions",
        "Output stored alongside dataset version",
      ],
    },
  ],
  flashcards: [
    { id: "lf-f1", front: "Simulation vs N+1", back: "Proactive coverage vs reactive trace-debug on real incidents" },
    { id: "lf-f2", front: "What a dataset row contains", back: "id, goal, persona, constraints, success_criteria, max_turns, tags" },
    { id: "lf-f3", front: "Simulator vs judge model choice", back: "Cheap mini model for user sim, pinned strong model for judge" },
    { id: "lf-f4", front: "Why evidence_turns in judge JSON", back: "Anchors judgments to specific turns; reduces hallucination" },
    { id: "lf-f5", front: "Judge calibration target", back: "Cohen's κ ≥ 0.80 against human consensus; recalibrate quarterly" },
    { id: "lf-f6", front: "Judge bias types to mitigate", back: "Position, length, self-preference, refusal bias" },
    { id: "lf-f7", front: "Text vs audio sim cadence", back: "Text-only on PR (speed); full-stack audio nightly (STT/TTS coverage)" },
  ],
  furtherReading: [
    {
      label: "Langfuse — Evaluating Multi-Turn Conversations (Simulation)",
      url: "https://langfuse.com/guides/cookbook/example_simulated_multi_turn_conversations",
    },
    {
      label: "Langfuse — Synthetic Dataset Generation",
      url: "https://langfuse.com/guides/cookbook/example_synthetic_datasets",
    },
  ],
};
