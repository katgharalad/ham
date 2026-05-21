import type { ModuleContent } from "@/lib/types";

export const temporal: ModuleContent = {
  slug: "temporal",
  title: "Temporal Workflows",
  emoji: "⏱",
  oneLineWhy: "How Hamming orchestrates 10K parallel calls without losing state when workers die.",
  estimatedMinutes: 35,
  role: "backend",
  theory: [
    {
      heading: "What Temporal actually is",
      body: `Temporal is a durable execution engine. You write orchestration code (in TypeScript, Python, Go, Java) that *looks* like normal sequential code, but Temporal records every step's input and output to a database called the history. If the worker process running your code dies, Temporal replays the history on a new worker and your code resumes from where it left off.

The promise: **write code as if nothing ever fails, and Temporal makes it actually true.**

Think of it as "async/await with infinite retries and crash safety baked in".`,
    },
    {
      heading: "Workflow vs Activity — the central rule",
      body: `Temporal splits your code into two kinds of functions.

**Workflow** — the orchestration. Long-lived (seconds, hours, weeks). Must be deterministic. Replays must produce identical results.

**Forbidden in workflow code**:
- \`Date.now()\` / \`new Date()\` — use \`workflow.now()\`.
- \`Math.random()\` / \`crypto.randomUUID()\` — use \`workflow.random()\` / \`workflow.uuid4()\`.
- \`fetch()\` / DB calls / file I/O — these must go in activities.
- Direct timers — use \`workflow.sleep()\`.
- Non-deterministic library calls.

**Activity** — the actual work. Calls an API, writes to DB, runs an LLM. Non-deterministic. Runs in a separate worker. Has timeouts and retry policies. Can return results to the workflow.

**Mnemonic**: workflows decide, activities do.

Determinism violation = \`NonDeterminismError\` thrown at replay. Your workflow is dead until you fix it. This is the #1 Temporal gotcha and a guaranteed interview question.`,
    },
    {
      heading: "Other primitives you must know",
      body: `- **Worker** — a process that polls a task queue and executes workflow/activity tasks. Stateless; you can have many.
- **Task queue** — named pipeline. Workers subscribe; workflows / activities are dispatched via the queue. Used for routing (e.g. heavy work on GPU workers).
- **Signal** — async message *into* a running workflow. "User hung up", "new event happened". Workflow can wait for signals.
- **Query** — synchronous read of workflow state. "What's the current step?". Read-only.
- **Update** — newer feature: signal + query in one. Caller sends an action and gets a result back.
- **Child workflow** — workflow that spawns another workflow. Used for fanout.
- **Continue-as-new** — restart a workflow with a fresh history when history gets too long (limit ~50K events). Critical for infinite-loop workflows (heartbeats, schedulers).
- **Heartbeat** — long-running activities emit heartbeats; if heartbeat times out, Temporal considers the activity failed and can retry.
- **Saga** — distributed transaction pattern. Each step has a compensating action; on failure, run compensations in reverse.
- **Namespace** — multi-tenant isolation within a Temporal cluster.`,
    },
    {
      heading: "How Temporal makes durability work",
      body: `Mental model: **the history is the source of truth, not the worker's memory.**

When you call \`await activity.callOpenAI()\`:
1. Workflow code reaches the \`await\`.
2. Temporal SDK records "ActivityScheduled(callOpenAI, input)" to history.
3. SDK yields control to Temporal server.
4. Server dispatches an Activity task to a worker via the task queue.
5. Worker executes callOpenAI, returns result.
6. Server records "ActivityCompleted(callOpenAI, result)" to history.
7. Workflow code resumes; \`await\` returns the result.

If the workflow's worker dies at step 5, no problem: the activity completes on another worker, the result is recorded, and **when a new workflow worker picks up the workflow, it replays history events 1..6** to reach the same state, then resumes at step 7.

This is why workflows MUST be deterministic. A different decision on replay would produce a different history → corrupted state.`,
    },
    {
      heading: "Patterns Hamming likely uses",
      body: `**One workflow per call**: orchestrates dial → connect → run agent → record → score → store → notify. Each step is an activity. If anything fails, retries happen automatically per policy.

**Fanout test workflow**: parent workflow accepts a test-suite spec, spawns N child workflows (one per call), awaits all, aggregates results into a TestRun report. The parent can also use \`Promise.all([...])\` over activities for lighter fanout.

**Heartbeats**: long-running workflow that wakes up every few minutes (via \`workflow.sleep\`), runs a golden-set replay, scores results, alerts on drift. Uses \`continueAsNew\` to keep history small.

**Long-poll subscriptions**: workflow blocks on a signal. When a LiveKit room ends, your code sends a signal to the matching call workflow; workflow wakes up and runs the eval activity.

**Retry policies**: per-activity exponential backoff. \`maximumAttempts: 5\`, \`initialInterval: 1s\`, \`backoffCoefficient: 2\`. Mark non-retryable errors (compliance failures, terminal user input) so they don't retry.

**Timeouts**: \`scheduleToCloseTimeout\` (whole activity, including retries), \`startToCloseTimeout\` (single attempt), \`heartbeatTimeout\` (between heartbeats from the activity).`,
    },
    {
      heading: "Why Temporal instead of a queue + DB?",
      body: `You could build this on Redis + workers + Postgres + retry-and-DLQ logic, but you'd reinvent:

- Durable state survival across worker death.
- Deterministic resumption.
- Visibility into running workflows.
- Retries with backoff per step.
- Distributed sagas with compensation.
- Time-based scheduling within a long-running process.
- Exactly-once activity execution semantics.

Temporal gives all of it with code that reads like sequential async/await. The cost: an operational dependency (the Temporal cluster), history size limits, the determinism discipline, and a learning curve.

Hamming's JD explicitly calls out Temporal. You should be able to explain when it earns its keep — and when it doesn't (short, stateless request/response is overkill).`,
    },
  ],
  analogies: [
    {
      title: "Workflow = a recipe; activity = the chef using a stove",
      analogy: "The recipe says 'step 1: chop onions; step 2: sauté; step 3: add tomatoes'. The recipe is deterministic — same recipe twice produces the same dish. The chef using the stove is the activity: actual heat, actual chopping. If a chef dies mid-sauté, a new chef can come in, read the recipe, see step 2 is done, and continue at step 3.",
      technicalMap: "Workflow = recipe (deterministic instructions). Activity = chef-using-stove (real side-effects). History = the checklist of completed steps. Replay = new chef reading the checklist to resume.",
    },
    {
      title: "History = git log of your workflow",
      analogy: "Every step the workflow takes is a commit. If your computer crashes, you can clone the repo on another machine and replay the commits to reach the same state. That's history replay. The workflow code is git; the history is the log; the worker is the machine.",
      technicalMap: "Every Temporal event is recorded. Worker replays events to reconstruct state, then resumes from the last unfinished step.",
    },
    {
      title: "Determinism rule = pure function discipline",
      analogy: "If you wrote a function that uses Date.now() and you call it twice, you get two different answers. Temporal needs functions where 'same input = same output' — like a pure function. That's why time, randomness, and I/O have to be wrapped in activities (which only run once and have their output recorded).",
      technicalMap: "Workflow code must be a pure function over its history. Non-pure operations get hoisted into activities, which run once, with results saved.",
    },
    {
      title: "Continue-as-new = rotating a logfile",
      analogy: "If you log forever to one file, it gets too big. Logrotate moves the old file aside and starts a new one. Continue-as-new does this for workflow history: snapshots the current state as the input to a fresh workflow with empty history.",
      technicalMap: "Use continueAsNew when history size approaches limits (~50K events) or for infinite-loop workflows like heartbeats and schedulers.",
    },
    {
      title: "Signal vs Query = inbox vs window",
      analogy: "A signal is like dropping a letter in someone's mailbox — they may not read it right away, but it's there. A query is looking through their window to see what they're doing right now without disturbing them. Signals change state. Queries observe state.",
      technicalMap: "Signal: async write to workflow. Query: sync read from workflow. Update (newer): both at once.",
    },
  ],
  examples: [
    {
      title: "TypeScript workflow + activity (one voice call)",
      description: "Orchestrate a single voice-call test end to end.",
      code: `// activities.ts
export async function dialAgent(input: { sipNumber: string; persona: string }) {
  // makes the actual SIP call via LiveKit
  return { callId: "..." };
}

export async function runAgent(input: { callId: string }) {
  // joins the room, talks, captures transcript
  return { transcript: "...", audioUri: "s3://..." };
}

export async function evalCall(input: { transcript: string; audioUri: string }) {
  // LLM-as-judge eval
  return { passed: true, score: 0.94, reasons: [] };
}

// workflow.ts
import { proxyActivities } from "@temporalio/workflow";
import type * as activities from "./activities";

const { dialAgent, runAgent, evalCall } = proxyActivities<typeof activities>({
  startToCloseTimeout: "5 minutes",
  retry: { maximumAttempts: 3, initialInterval: "1s", backoffCoefficient: 2 },
});

export async function callTestWorkflow(input: { sipNumber: string; persona: string }) {
  const { callId } = await dialAgent(input);
  const { transcript, audioUri } = await runAgent({ callId });
  const result = await evalCall({ transcript, audioUri });
  return result;
}`,
      language: "typescript",
    },
    {
      title: "Fanout: 10,000 calls in one parent workflow",
      description: "Spawn N child workflows, await all, aggregate.",
      code: `import { executeChild, sleep } from "@temporalio/workflow";
import { callTestWorkflow } from "./workflow";

export async function testRunWorkflow(spec: {
  scenarios: Array<{ sipNumber: string; persona: string }>;
  concurrency: number;
}) {
  const queue: typeof spec.scenarios = [...spec.scenarios];
  const results: any[] = [];

  async function worker() {
    while (queue.length) {
      const next = queue.shift()!;
      // executeChild starts a child workflow and waits
      const r = await executeChild(callTestWorkflow, { args: [next] });
      results.push(r);
    }
  }

  // simple concurrency cap: run N workers in parallel
  await Promise.all(
    Array.from({ length: spec.concurrency }, () => worker()),
  );

  return summarize(results);
}`,
      language: "typescript",
    },
    {
      title: "Determinism violation (broken)",
      description: "Common mistake — direct fetch inside workflow code.",
      code: `// ❌ BROKEN — fetch is non-deterministic, runs on replay differently
export async function badWorkflow() {
  const data = await fetch("https://api.example.com").then(r => r.json());
  return data.value;
}

// ✅ FIXED — wrap the side effect in an activity
const { fetchExternal } = proxyActivities<typeof activities>({
  startToCloseTimeout: "30s",
});

export async function goodWorkflow() {
  const data = await fetchExternal();
  return data.value;
}`,
      language: "typescript",
    },
    {
      title: "Continue-as-new heartbeats pattern",
      description: "An infinite-loop workflow that replays a golden set every 5 minutes without history bloat.",
      code: `import { sleep, continueAsNew } from "@temporalio/workflow";

const HEARTBEAT_INTERVAL = "5 minutes";
const ITERATIONS_PER_GENERATION = 200; // ~17 hours before continueAsNew

export async function heartbeatWorkflow(input: {
  customerId: string;
  iterationStart: number;
}) {
  let i = input.iterationStart;
  while (i < input.iterationStart + ITERATIONS_PER_GENERATION) {
    await replayGoldenSet({ customerId: input.customerId });
    await sleep(HEARTBEAT_INTERVAL);
    i++;
  }
  await continueAsNew<typeof heartbeatWorkflow>({
    customerId: input.customerId,
    iterationStart: i,
  });
}`,
      language: "typescript",
    },
  ],
  quiz: [
    {
      id: "tmp-q1",
      question: "What is forbidden in Temporal workflow code?",
      options: [
        "Calling activities",
        "Using async/await",
        "Date.now(), Math.random(), direct fetch — anything non-deterministic",
        "Throwing exceptions",
      ],
      correctIndex: 2,
      explanation: "Workflows must be deterministic so they replay identically. Time, randomness, and I/O must be hoisted into activities, which run once and have their output recorded.",
      difficulty: "easy",
    },
    {
      id: "tmp-q2",
      question: "What does Temporal record to enable durability?",
      options: [
        "The workflow's source code",
        "The workflow's history of input and output events",
        "Only the final result",
        "A memory dump of the worker",
      ],
      correctIndex: 1,
      explanation: "Every ActivityScheduled, ActivityCompleted, Timer, Signal, etc. is appended to the workflow's history in the Temporal cluster. On worker death, a new worker replays history to reconstruct state.",
      difficulty: "medium",
    },
    {
      id: "tmp-q3",
      question: "When should you use continue-as-new?",
      options: [
        "Whenever you want, it's free",
        "For infinite-loop workflows (heartbeats, schedulers) or when history grows close to limits (~50K events)",
        "Only when migrating between Temporal versions",
        "Never; it's deprecated",
      ],
      correctIndex: 1,
      explanation: "Continue-as-new snapshots state and starts a fresh workflow execution, dropping the old history. Required for long-running loops to avoid history bloat.",
      difficulty: "medium",
    },
    {
      id: "tmp-q4",
      question: "Difference between a signal and a query?",
      options: [
        "There is no difference",
        "Signal is async write into a workflow (changes state). Query is sync read from a workflow (no state change).",
        "Signal is HTTP, query is gRPC",
        "Signal is older API, query is newer",
      ],
      correctIndex: 1,
      explanation: "Signal = async write (delivers an event the workflow can act on). Query = synchronous read of workflow state. Update combines both.",
      difficulty: "easy",
    },
    {
      id: "tmp-q5",
      question: "A long-running activity hasn't reported in 10 minutes. What does Temporal do?",
      options: [
        "Keep waiting forever",
        "If heartbeat timeout is set and exceeded, mark the activity as failed and retry per the retry policy",
        "Crash the workflow",
        "Send an alert; let a human decide",
      ],
      correctIndex: 1,
      explanation: "Activities that may run long should call ctx.heartbeat() periodically. If no heartbeat arrives within heartbeatTimeout, Temporal assumes the activity failed and triggers retries.",
      difficulty: "hard",
    },
    {
      id: "tmp-q6",
      question: "Why use Temporal instead of Redis + worker + DB for orchestration?",
      options: [
        "Temporal is always cheaper",
        "Temporal gives you durable state, retries, distributed sagas, exactly-once activity execution, and crash-safe resumption out of the box — without reinventing them",
        "Redis can't be used with Python",
        "Temporal removes the need for any database",
      ],
      correctIndex: 1,
      explanation: "You'd reinvent all of those features with Redis + workers. Temporal's value is bundling them with code that reads like normal async/await.",
      difficulty: "medium",
    },
    {
      id: "tmp-q7",
      question: "Which is true about activity retries?",
      options: [
        "Activities can be retried any number of times automatically",
        "Activities retry per policy (initialInterval, backoffCoefficient, maximumAttempts), and you can mark errors as non-retryable to stop the cycle",
        "Activities never retry",
        "Workflows retry, not activities",
      ],
      correctIndex: 1,
      explanation: "Per-activity retry policy with backoff. Mark terminal errors (compliance violation, user requested stop) as non-retryable so the workflow can handle them.",
      difficulty: "medium",
    },
  ],
  systemDesigns: [
    {
      id: "tmp-sd-1",
      title: "Design heartbeats / drift detection on Temporal",
      prompt: "Every five minutes, for each of N customers, Hamming replays a golden set of 50 calls against the customer's production agent and alerts on regressions. Design it on Temporal.",
      hints: [
        "Where does the schedule live? Cron-style scheduler workflow, or external trigger?",
        "How do you avoid history bloat from infinite loops?",
        "How do you isolate one customer's failures from another's?",
      ],
      scaffold: [
        "One long-running workflow per customer: `heartbeatWorkflow(customerId)`. Lives forever (logically) via continue-as-new. Sleeps 5 minutes between iterations.",
        "Each iteration: (1) fetch the customer's golden set IDs from Postgres (activity), (2) for each call ID, spawn a child workflow `replayCallWorkflow(callId)` — bounded concurrency, e.g. 10 in parallel, (3) collect results, (4) compute pass rate, (5) compare against rolling 7-day baseline, (6) if z-score > 2 or pass-rate drop > 10%, fire alert activity.",
        "`replayCallWorkflow`: re-runs a saved test scenario against the customer's current agent endpoint. Returns pass/fail + score.",
        "After ~200 iterations (~17 hours), the parent uses `continueAsNew` to start a fresh history. Iteration counter passed as input.",
        "Schedule fan-in: a top-level `tenantManagerWorkflow` starts/stops per-customer workflows based on subscription state. Uses signals to start, pause, resume.",
        "Failure isolation: each `replayCallWorkflow` is in its own child workflow. If 10 of 50 calls fail to dial (e.g., customer's agent is down), the rest still proceed; the workflow records partial results. Alert distinguishes 'agent is down' from 'agent quality regressed'.",
        "Observability: every activity emits OTel spans tagged with `customer_id`, `golden_set_id`, `iteration_number`. SigNoz dashboards show pass-rate per customer over time.",
        "Cost control: golden sets are small (50 calls); per-customer cadence configurable; off-peak scheduling for low-tier plans.",
      ],
      followups: [
        "How do you handle a customer whose agent endpoint is intermittently down?",
        "How do you backfill if Hamming was itself down for 30 minutes — do you skip or catch up?",
        "Where do alert states live to avoid re-firing?",
      ],
    },
    {
      id: "tmp-sd-2",
      title: "Design outbound dialing workflow with TCPA + retry compliance",
      prompt: "Outbound voice agent calls a customer's list of phone numbers. Must respect TCPA time-of-day rules, do-not-call (DNC) lists, retry transient failures, and report aggregate results.",
      hints: [
        "How do retries interact with TCPA?",
        "Where does DNC lookup live?",
        "What's idempotent and what isn't?",
      ],
      scaffold: [
        "Parent workflow `campaignWorkflow(campaignId, calleeList)`. Maintains progress, pause/resume signals, and policy state.",
        "Per callee: child workflow `dialCalleeWorkflow(campaignId, calleeId)`. State machine: PENDING → DNC_CHECK → DIALING → IN_CALL → COMPLETED | RETRY_LATER | FAILED_NON_RETRYABLE.",
        "DNC_CHECK activity: query the DNC service. If on DNC, mark FAILED_NON_RETRYABLE. Idempotent.",
        "TCPA gate: before each attempt, `workflow.sleep` until the next allowed local-time window for the callee's timezone (callee record stores timezone).",
        "Dial activity: idempotent on (campaignId, calleeId, attempt). On transient failure (no answer, busy), retry per policy. On non-retryable (TCPA violation detected, callee number invalid), mark and exit.",
        "Successful dial → spawn `agentCallWorkflow(callId)` which is the call-runner workflow (same as the test runner pattern).",
        "Result aggregation: campaign workflow uses queries to expose live progress (Q: 'how many dialed, succeeded, in retry?'). UI polls.",
        "Audit logs: every dial attempt records to an append-only log via an activity. Required for compliance.",
        "Saga compensation: if a campaign is cancelled mid-flight, send hangup signals to in-progress call workflows; do not re-attempt failed numbers.",
      ],
      followups: [
        "How do you respect a real-time STOP request from a callee?",
        "How do you scale to 100K callees per campaign?",
      ],
    },
  ],
  readAloud: [
    "Temporal is a durable execution engine. You write orchestration code that looks like normal sequential async-await; Temporal records every step to a history and replays it after worker death.",
    "Workflows decide. Activities do. Workflows must be deterministic — no Date.now, no Math.random, no direct fetch — and activities run the actual side-effects.",
    "The history is the source of truth, not the worker's memory. Workers are stateless. The Temporal cluster owns durability.",
    "Continue-as-new is how you avoid history bloat in long-running loops like heartbeats and schedulers. It snapshots state and starts a fresh execution.",
    "Signals are async writes into a running workflow. Queries are synchronous reads. Updates combine both.",
    "Hamming uses Temporal to orchestrate 10K parallel voice calls with deterministic behavior and graceful failure handling.",
    "When asked why Temporal over Redis plus workers: durable state, retries with backoff, distributed sagas, exactly-once activity execution, all out of the box.",
  ],
  flashcards: [
    { id: "tmp-fc-1", module: "temporal", front: "Temporal: what's forbidden in a workflow?", back: "Non-determinism: Date.now, Math.random, fetch, file I/O, timers. Use workflow.now(), workflow.random(), and hoist side-effects into activities." },
    { id: "tmp-fc-2", module: "temporal", front: "Workflow vs Activity — one-line definitions?", back: "Workflow: deterministic orchestration code; long-lived; replayable. Activity: non-deterministic side-effecting work (API call, DB write); short; retried per policy." },
    { id: "tmp-fc-3", module: "temporal", front: "Why does Temporal replay history on worker restart?", back: "Workers are stateless. The history (recorded events) is the source of truth. Replaying events reconstructs workflow state up to the last unfinished step." },
    { id: "tmp-fc-4", module: "temporal", front: "When use continue-as-new?", back: "For infinite-loop workflows (heartbeats, schedulers) or when history approaches limits (~50K events). Snapshots state into a fresh workflow execution." },
    { id: "tmp-fc-5", module: "temporal", front: "Signal vs Query?", back: "Signal: async write into a running workflow (changes state). Query: synchronous read of workflow state (no change). Update: signal + query combined." },
    { id: "tmp-fc-6", module: "temporal", front: "What is a saga and how does Temporal help?", back: "Distributed transaction with compensating actions per step. On failure, run compensations in reverse. Temporal makes sagas easy to express with sequential code + try/catch + activity calls." },
  ],
};
