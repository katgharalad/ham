import type { ModuleContent } from "@/lib/types";

export const distributedSystems: ModuleContent = {
  slug: "distributed-systems",
  title: "Distributed Systems @ 10K Calls",
  emoji: "🕸",
  oneLineWhy: "How Hamming hits 99.99% uptime with 10,000 parallel calls — the patterns the BE/Infra JD asks about by name.",
  estimatedMinutes: 40,
  role: "backend",
  theory: [
    {
      heading: "The shape of the problem",
      body: `"Scale 1 → N → 100×: 10K parallel calls with 99.99% uptime" is in Hamming's BE JD verbatim. That phrasing tells you they're past prototype and into production-hardening.

99.99% uptime = ~52 minutes of downtime per year. That's not "no incidents" — it's "incidents that don't cascade".

At 10K parallel calls you stop caring about per-request optimization and start caring about:

- **Backpressure** — what happens when downstream is slower than upstream?
- **Rate limiting** — how do you stay under OpenAI's QPS, your customer's SIP cap, and your own DB connection cap?
- **Idempotency** — what happens when the same request is processed twice?
- **Failure isolation** — how does one bad customer not take down the rest?
- **Graceful degradation** — under load, what do you sacrifice to keep the core path alive?
- **Observability** — when something breaks at 3am, can on-call diagnose it in 30 seconds?

These are the topics. Each gets a deep section below.`,
    },
    {
      heading: "Queues, backpressure, and flow control",
      body: `**Queues** smooth bursts and let producers and consumers run at different rates.

Common queue choices:
- **Redis lists / streams** — fast, simple, in-memory. Good for hot work. Streams add consumer groups and replay.
- **SQS** — managed, FIFO or standard. Standard = at-least-once; FIFO = exactly-once-ish with ordering.
- **Kafka** — partitioned, ordered per partition, replayable. Best for high-throughput event pipelines.
- **RabbitMQ** — older, AMQP, flexible routing.
- **Temporal task queues** — see the Temporal module. Workflows themselves act as the queue/state.

**Backpressure** = consumers signal upstream to slow down when they can't keep up. Without it, queues grow unbounded and the system fails ungracefully.

Patterns:
- **Bounded queues** — if queue is full, producers block or fail fast.
- **Credit-based flow control** — consumers grant N "credits"; producer can send up to N messages, decrements on each send, replenishes as consumer completes work.
- **HTTP 429 + Retry-After** — server's way of telling client "back off N seconds".
- **Token bucket / leaky bucket** — smooth bursts by issuing tokens at a steady rate. Token-bucket allows controlled bursting; leaky-bucket smooths to constant rate.`,
    },
    {
      heading: "Rate limiting — patterns and pitfalls",
      body: `At 10K calls, you hit limits everywhere: OpenAI per-key QPS, Deepgram concurrent streams, Cartesia tokens-per-minute, your own DB connections, your customer's SIP trunk.

Algorithms:

- **Fixed window** — count requests per minute, reset. Simple; suffers from "bursty edge" — 2× the limit in 1 second straddling the reset.
- **Sliding window log** — log every request timestamp, count in last N seconds. Accurate, memory-heavy.
- **Sliding window counter** — approximate sliding window using two adjacent fixed windows. Cheap and good.
- **Token bucket** — bucket holds N tokens; each request consumes one; refilled at rate R. Allows burst up to N, sustained at R. The standard for API rate limits.
- **Leaky bucket** — fixed-rate output regardless of input. Used for traffic shaping.

Where to enforce:

- **At your API gateway** — per-customer plans, prevent abuse.
- **Per upstream provider** — guard your OpenAI key from being saturated.
- **Per resource** — DB pool, Redis ops, file descriptors.

**Token bucket in Redis** is the idiomatic implementation. Use \`INCRBY\` + \`PEXPIRE\` or a Lua script to make it atomic. Keep counters small (<1KB) and let them auto-expire.

**Per-key vs per-customer** — Hamming rotates multiple provider keys across customers to raise the effective ceiling. The rate limiter is keyed by (provider, key) and refilled per provider's actual quota.`,
    },
    {
      heading: "Idempotency",
      body: `In distributed systems, the same request will be processed multiple times eventually. Idempotency makes that safe.

**Idempotency key**: client generates a UUID for a request that has side effects (POST). Server stores key → result. Subsequent requests with the same key return the stored result instead of re-running the side effect.

The model is Stripe's API design — \`Idempotency-Key\` header on all mutating POSTs.

Implementation:
\`\`\`
1. Receive request with Idempotency-Key: abc-123
2. Acquire lock on key in Redis (SETNX with TTL)
3. If lock not acquired: another request is in flight; wait or 409 Conflict
4. If lock acquired:
   a. Check if result for key exists in DB → return cached result
   b. Else: execute the operation, store (key, result, status)
   c. Return result
5. Release lock
\`\`\`

Idempotency interacts with retries. Activity-level retries in Temporal should pass the same idempotency key so retries don't double-bill.

**Common mistake**: assuming a database UPSERT is enough. It isn't — you still need to track that "this exact key was processed" because the natural key may not be available before processing.`,
    },
    {
      heading: "Exactly-once, at-least-once, at-most-once",
      body: `**At-most-once** — fire and forget. May lose messages. Used for non-critical telemetry.

**At-least-once** — broker guarantees delivery, but may deliver more than once. The default for queues. Consumers must be idempotent.

**Exactly-once** — every message processed exactly once, with side effects. The myth. Truly exactly-once is impossible in distributed systems without trade-offs. What you actually get:
- "Effectively once" via at-least-once + idempotent consumer.
- Exactly-once *within a transactional boundary* (Kafka transactions with idempotent producer + transactional consumer).

In voice agent QA: at-least-once is fine if every activity is idempotent. Hamming's pattern: idempotency keys on every side-effecting activity, plus Temporal's natural deduplication of completed work.`,
    },
    {
      heading: "Circuit breakers, bulkheads, retries",
      body: `**Circuit breaker** — wraps calls to a remote service. Three states:
- *Closed*: requests pass through. Failures counted.
- *Open*: after N failures in a window, all requests fail fast (no remote call). Saves the upstream from being hammered and saves your latency.
- *Half-open*: after a cooldown, allow a few probe requests. If they succeed, close. If they fail, open again.

Implementation: \`opossum\` (Node), \`pybreaker\` (Python), or Temporal's retry policies + custom state.

**Bulkheads** — isolate resource pools per dependency. If OpenAI is slow, don't let it eat all your worker threads — give it a bounded pool. Anthropic gets its own pool. Like watertight compartments on a ship.

**Retries** — exponential backoff with jitter (\`delay = base * 2^attempt * (1 + random() * 0.5)\`). Cap with max attempts. Honor \`Retry-After\`. Mark errors as retryable vs not.

**Pitfall**: retries amplify load on a failing upstream — "retry storms". Combine retries with circuit breakers: when breaker is open, don't retry.`,
    },
    {
      heading: "Sharding, hot keys, fanout",
      body: `**Sharding** — distribute data/work across N nodes. Typical: shard by customer_id or call_id.

Strategies:
- **Range partitioning** — id ranges per shard. Risk: imbalanced shards.
- **Hash partitioning** — \`hash(key) mod N\`. Balanced but resharding is painful.
- **Consistent hashing** — hash to a ring; minimal redistribution when nodes added/removed.

**Hot keys** — one shard takes disproportionate load. A "celebrity customer" with 10× the call volume hashes to one shard and saturates it.

Mitigations:
- **Replication** — replicate hot keys across multiple shards.
- **Salting** — append a random suffix to spread load (\`customer:foo:0\`, \`customer:foo:1\`...).
- **Request coalescing** — multiple in-flight requests for the same key get one upstream call; results fanned out to all waiters.
- **Per-customer rate limits** — cap the largest tenant.

**Fanout / scatter-gather** — one request triggers N downstream requests; aggregate the results. Common in test runs (one test request → 10K calls). Use bounded concurrency and "first-N-of-M" patterns when individual failures are acceptable.`,
    },
    {
      heading: "Graceful degradation and load shedding",
      body: `Under overload, you cannot make every request fast. You can either fail the system entirely or selectively fail some requests to keep the rest healthy.

**Load shedding** — at the gateway: when latency / queue depth crosses threshold, reject N% of new requests with 503. Keeps p99 stable for the rest.

**Graceful degradation** patterns:
- **Cheaper fallbacks** — if gpt-4o is rate-limited, fall back to gpt-4o-mini for the next N minutes.
- **Stale-while-revalidate** — serve cached data even if it's slightly stale.
- **Disable non-critical features** — turn off recommendations, keep checkout alive.
- **Read-only mode** — temporarily reject writes to protect the DB.

Hamming's voice flavor: under provider rate-limiting, fall back to a secondary STT provider for non-critical scenarios. Critical (compliance-flagged) calls get priority on the primary provider.`,
    },
    {
      heading: "Deployment safety: blue/green, canary, feature flags",
      body: `**Blue/green** — two parallel environments. Traffic flips from blue to green when green is healthy. Cheap rollback: flip back.

**Canary** — release to 1% → 5% → 25% → 100%. Each step waits for metrics to stay green.

**Feature flags** — toggle code paths at runtime without deploys. LaunchDarkly, Statsig, Unleash, or homegrown.

**Rollbacks** — make them one command. Reversible migrations: prefer additive schema changes (new column, dual-write, backfill, switch reads, drop old column).

**Hamming-flavored**: 4× / day deploy cadence means small, safe deploys. Feature flags for risky behavior (new prompt patterns, new eval models). Canary on Temporal worker pool: 10% of new traffic on new worker image; if pass rates drop, halt rollout.`,
    },
  ],
  analogies: [
    {
      title: "Backpressure = TSA line manager waving you off",
      analogy: "If the security line is too long, the manager at the entrance tells new arrivals 'come back in 30 minutes'. Better than letting the line stretch outside and into traffic. Backpressure is just 'this queue is full, slow down'.",
      technicalMap: "Bounded queue full → reject new producer or 429 Retry-After. Prevents unbounded growth and graceful failure.",
    },
    {
      title: "Token bucket = drinking-water dispenser with a refill timer",
      analogy: "Imagine a bucket with 10 cups of water. You can scoop a cup whenever — even all 10 at once if you're thirsty. But the bucket refills only 1 cup per second. Average rate is 1/sec, but you can burst 10. That's token bucket.",
      technicalMap: "Bucket size = burst capacity. Refill rate = sustained rate. Atomic decrement on each request. Common implementation: Redis Lua script.",
    },
    {
      title: "Circuit breaker = old-school home electrical breaker",
      analogy: "If you plug in 12 hair dryers, the breaker pops to protect the wiring. You don't keep losing more appliances. Once the cause is fixed, you flip it back on. Same idea: when calls to a failing service hit a threshold, stop calling for a cooldown.",
      technicalMap: "Closed (passing through) → Open (fail fast on threshold) → Half-open (probe). Saves both you and the upstream from death spiral.",
    },
    {
      title: "Bulkheads = compartments on a ship",
      analogy: "Old ships had watertight compartments so one hull breach didn't sink the whole ship. Bulkheads in software isolate resource pools per dependency: if OpenAI goes slow, its bounded thread pool stalls, but Anthropic and STT and TTS still have their own threads.",
      technicalMap: "Per-upstream connection pool / thread pool / queue. One failing upstream cannot exhaust shared resources.",
    },
    {
      title: "Idempotency key = movie ticket stub",
      analogy: "You bought a ticket with stub #1234. You walk in, you watch the movie. If you accidentally try to re-enter with the same stub, the usher says 'you already used this' — they don't re-seat you. The stub guarantees you only consume the operation once.",
      technicalMap: "Client-generated UUID on POST. Server stores key → result. Repeat requests return cached result without re-executing side effects.",
    },
    {
      title: "Consistent hashing = round table with numbered chairs",
      analogy: "Imagine a round table with chair numbers 0..360. Each shard sits at a position on the table; each key is hashed to a position and walks clockwise to the next shard. If you add a chair, only the keys between the new chair and the next existing chair move. Minimal disruption.",
      technicalMap: "Hash ring. Adding/removing a node moves only 1/N of keys, vs hash-mod-N which moves nearly all keys.",
    },
  ],
  examples: [
    {
      title: "Token bucket rate limiter in Redis (Lua)",
      description: "Atomic check-and-decrement of tokens; refills lazily based on elapsed time.",
      code: `-- KEYS[1] = bucket key
-- ARGV[1] = bucket capacity
-- ARGV[2] = refill rate per second
-- ARGV[3] = now (ms)
-- returns 1 if allowed, 0 if denied

local capacity   = tonumber(ARGV[1])
local refillRate = tonumber(ARGV[2])
local now        = tonumber(ARGV[3])

local data = redis.call("HMGET", KEYS[1], "tokens", "ts")
local tokens = tonumber(data[1]) or capacity
local ts     = tonumber(data[2]) or now

local elapsed_s = (now - ts) / 1000.0
tokens = math.min(capacity, tokens + elapsed_s * refillRate)

if tokens >= 1 then
  tokens = tokens - 1
  redis.call("HMSET", KEYS[1], "tokens", tokens, "ts", now)
  redis.call("PEXPIRE", KEYS[1], 60000)
  return 1
else
  redis.call("HMSET", KEYS[1], "tokens", tokens, "ts", now)
  redis.call("PEXPIRE", KEYS[1], 60000)
  return 0
end`,
      language: "lua",
    },
    {
      title: "Idempotency middleware sketch (TS)",
      description: "Express-style middleware that wraps a handler with idempotency-key semantics.",
      code: `import crypto from "crypto";

const RESULTS = new Map<string, { status: number; body: any }>();
const LOCKS = new Map<string, Promise<void>>();

export function idempotent(handler: (req: Req) => Promise<Res>) {
  return async (req: Req): Promise<Res> => {
    const key = req.headers["idempotency-key"];
    if (!key) return handler(req);

    // wait if another request is processing this key
    const inflight = LOCKS.get(key);
    if (inflight) await inflight;

    const cached = RESULTS.get(key);
    if (cached) return cached;

    let resolve: () => void;
    LOCKS.set(key, new Promise(r => (resolve = r)));

    try {
      const result = await handler(req);
      RESULTS.set(key, result);
      return result;
    } finally {
      resolve!();
      LOCKS.delete(key);
    }
  };
}`,
      language: "typescript",
    },
    {
      title: "Circuit breaker state machine (pseudocode)",
      description: "Simple breaker with closed/open/half-open transitions.",
      code: `state = CLOSED
failures = 0

function call(fn):
  if state == OPEN:
    if now - openedAt > COOLDOWN_MS:
      state = HALF_OPEN
    else:
      throw CircuitOpenError

  try:
    result = fn()
    if state == HALF_OPEN:
      state = CLOSED
    failures = 0
    return result
  except:
    failures += 1
    if state == HALF_OPEN or failures >= THRESHOLD:
      state = OPEN
      openedAt = now
    throw`,
      language: "text",
    },
    {
      title: "Fanout test runner with bounded concurrency",
      description: "Run 10K calls but only K in flight at a time.",
      code: `async function runAll<T, R>(items: T[], k: number, fn: (t: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;

  async function worker() {
    while (cursor < items.length) {
      const i = cursor++;
      results[i] = await fn(items[i]);
    }
  }

  await Promise.all(Array.from({ length: k }, () => worker()));
  return results;
}

// usage
await runAll(scenarios, 200, scenario => runOneCallWorkflow(scenario));`,
      language: "typescript",
    },
  ],
  quiz: [
    {
      id: "ds-q1",
      question: "Best algorithm for sustained-rate-plus-burst API rate limiting?",
      options: ["Fixed window", "Sliding window log", "Token bucket", "Leaky bucket"],
      correctIndex: 2,
      explanation: "Token bucket allows controlled bursting up to the bucket capacity while enforcing a sustained refill rate. Standard choice for API rate limits.",
      difficulty: "easy",
    },
    {
      id: "ds-q2",
      question: "What does an idempotency key prevent?",
      options: [
        "Race conditions in reads",
        "Duplicate side effects when a request is retried (e.g. double-charging a card)",
        "SQL injection",
        "Memory leaks",
      ],
      correctIndex: 1,
      explanation: "Idempotency keys allow retried POSTs to be safely deduplicated — server stores (key → result) and returns the cached result instead of re-executing.",
      difficulty: "easy",
    },
    {
      id: "ds-q3",
      question: "Three states of a circuit breaker?",
      options: [
        "Open / closed / paused",
        "Connected / disconnected / pending",
        "Closed / open / half-open",
        "Active / inactive / failed",
      ],
      correctIndex: 2,
      explanation: "Closed (requests flow), Open (fail fast after threshold), Half-open (probe a few requests after cooldown). Half-open is the state that lets the system recover.",
      difficulty: "easy",
    },
    {
      id: "ds-q4",
      question: "What is 'true exactly-once delivery' in distributed messaging?",
      options: [
        "A standard delivered by Kafka and SQS out of the box",
        "Achievable with HTTPS",
        "Practically impossible; you typically get 'effectively-once' via at-least-once + idempotent consumer",
        "Possible only with TCP",
      ],
      correctIndex: 2,
      explanation: "Truly exactly-once delivery in a distributed system runs into the Two Generals' Problem. The practical pattern is at-least-once delivery with idempotent consumers.",
      difficulty: "hard",
    },
    {
      id: "ds-q5",
      question: "Why use bulkheads (per-dependency resource pools)?",
      options: [
        "To reduce memory usage",
        "To isolate failure: if one upstream is slow, its bounded pool stalls but other upstreams still have resources",
        "Bulkheads improve cache hit rate",
        "To enforce TLS",
      ],
      correctIndex: 1,
      explanation: "Bulkheads prevent one slow upstream from consuming all your threads / connections / queue capacity, taking the whole system down. Borrowed from ship design.",
      difficulty: "medium",
    },
    {
      id: "ds-q6",
      question: "What's a 'retry storm'?",
      options: [
        "Many users retrying their requests manually",
        "Retries amplify load on a failing upstream when the upstream is most fragile, often making the outage worse",
        "A type of distributed denial-of-service attack",
        "Slow retries with too-long backoffs",
      ],
      correctIndex: 1,
      explanation: "When upstream is already struggling, automatic retries multiply the request rate, making it worse. Mitigate with circuit breakers, exponential backoff with jitter, and capped attempts.",
      difficulty: "medium",
    },
    {
      id: "ds-q7",
      question: "Consistent hashing's main advantage over hash-mod-N?",
      options: [
        "It's deterministic",
        "It minimizes the keys that move when nodes are added/removed (~1/N vs nearly all keys)",
        "It's faster to compute",
        "It uses less memory",
      ],
      correctIndex: 1,
      explanation: "Consistent hashing places nodes on a ring and only re-maps keys between the affected ring segment. Hash-mod-N rehashes nearly everything when N changes.",
      difficulty: "medium",
    },
    {
      id: "ds-q8",
      question: "What is load shedding?",
      options: [
        "Distributing load across servers",
        "Selectively rejecting requests under overload to keep latency stable for the remaining traffic",
        "Caching aggressively",
        "Moving load to a backup region",
      ],
      correctIndex: 1,
      explanation: "Under overload you can't be fast for everyone. Shed (reject with 503) some traffic to preserve p99 for the rest. Better than degrading uniformly.",
      difficulty: "medium",
    },
  ],
  systemDesigns: [
    {
      id: "ds-sd-1",
      title: "Keep 99.99% uptime when OpenAI is in your critical path",
      prompt: "Your voice agent's hot path includes a streaming LLM call to OpenAI. OpenAI has occasional 5-minute regional outages and frequent rate-limit blips. Design for 99.99% uptime.",
      hints: [
        "What's the budget for OpenAI being totally unavailable?",
        "How do you detect a partial vs full failure fast?",
        "What's the user-visible experience during a degradation?",
      ],
      scaffold: [
        "Multi-provider abstraction: a single `LLMService` interface; concrete implementations for OpenAI, Anthropic, and a cheap fallback (gpt-4o-mini or Claude Haiku). Choice per call based on policy.",
        "Per-provider circuit breaker: track 5xx + timeout rate over a 30-second window. On threshold, open the breaker for that provider's region. New calls route to the next provider in priority order.",
        "Per-provider rate limiter (token bucket in Redis) sized to slightly under each provider's published quota across rotated keys. Failed-over calls don't blow the secondary's quota.",
        "Retries: short, capped (1–2 attempts) with jitter inside the activity. If the primary fails, the activity returns a typed error; the workflow's retry policy attempts another provider.",
        "Streaming awareness: if first-token timeout exceeds budget (e.g. 1 s), abort the current attempt and fail over. This avoids stalling the user.",
        "Degradation: if all providers in the primary region fail, route to a different region (us-east-2). If still failing, fall back to a 'concierge' canned response ('I'm having a little trouble — let me transfer you to a person') and escalate.",
        "Health probes: a low-frequency synthetic call every 30 seconds to each provider; if it fails, the breaker opens proactively before user traffic hits it.",
        "Observability: every LLM attempt is an OTel span tagged with `provider`, `model`, `region`, `breaker_state`, `latency_ms`, `error_class`. Dashboards in SigNoz show breaker state per provider.",
        "Budget the SLO: 99.99% = 52 min/year. Two provider regions × multi-provider failover gives you headroom; the failure mode that hurts you is *correlated* failures (a global OpenAI incident affects both regions).",
      ],
      followups: [
        "How do you test that the failover actually works without inducing real outages?",
        "What's the dollar-cost difference between fallback policies?",
      ],
    },
    {
      id: "ds-sd-2",
      title: "Design rate-limiting for 10K parallel calls across many customers",
      prompt: "Hamming runs 10K parallel test calls. Each call uses STT + LLM + TTS. Across all calls, you must stay under each provider's QPS quota, never let one big customer starve another, and produce useful headroom dashboards.",
      hints: [
        "What are the dimensions of the rate limit?",
        "Where in the call path do you enforce?",
        "What's the experience when a customer is over their plan?",
      ],
      scaffold: [
        "Dimensions: per (provider, key) for upstream quota; per customer plan for tenant fairness; per workflow (campaign) for self-protection.",
        "Layered enforcement: at the API gateway (per-customer per-second + per-month), in the workflow (admission control before kicking off the campaign), in the activity (per-provider token bucket immediately before the upstream call).",
        "Provider quota management: maintain a pool of N API keys per provider; the rate limiter picks the key with the most tokens. On failure, that key's bucket is temporarily blacklisted.",
        "Per-customer fair-share: weighted fair queueing in the campaign scheduler. A 'platinum' customer's campaign gets 3 weighted shares; 'standard' gets 1. Across active campaigns, capacity is divided proportionally.",
        "Backpressure: if upstream provider buckets are empty across all keys, slow workflow dispatch via a `workflow.sleep(backoff)` informed by the limiter's signal.",
        "Customer experience: campaigns show an estimated completion time based on current capacity. When over-plan, the UI surfaces 'You've used 80% of your monthly quota' and shows when work will resume.",
        "Headroom dashboard: per-provider QPS used vs cap, per-customer monthly progress, top-N customers by current consumption. Page on red.",
        "Test: chaos-style rate-limit injection — manually shrink a provider's effective quota and verify the system gracefully degrades, not crashes.",
      ],
      followups: [
        "How do you handle a noisy customer that exceeds plan via burst pattern?",
        "How do you bill accurately when retries multiply the apparent usage?",
      ],
    },
  ],
  readAloud: [
    "At 10K parallel calls you stop caring about per-request optimization and start caring about backpressure, rate limiting, idempotency, failure isolation, graceful degradation, and observability.",
    "99.99% uptime is 52 minutes of downtime per year. The goal is not no incidents — it is incidents that don't cascade.",
    "Token bucket: capacity is the burst size; refill rate is the sustained rate. The standard algorithm for API rate limits.",
    "Idempotency keys turn at-least-once delivery into effectively-once processing. Server stores key to result; retries return the cached result.",
    "Circuit breakers have three states: closed, open, half-open. They protect both you and your failing upstream from a death spiral.",
    "Bulkheads isolate resource pools per dependency. One slow upstream stalls its own bounded pool, not the whole system.",
    "Retry storms amplify load on a failing upstream right when it is most fragile. Combine retries with circuit breakers and jitter.",
    "Load shedding selectively rejects new requests under overload to keep p99 stable for everyone else.",
    "Hamming hits 99.99% by multi-provider failover, per-provider circuit breakers, token-bucket rate limiting, and Temporal-orchestrated workflows that resume after worker death.",
  ],
  flashcards: [
    { id: "ds-fc-1", module: "distributed-systems", front: "Token bucket vs leaky bucket?", back: "Token bucket: burst up to capacity, sustained refill rate (burst-friendly). Leaky bucket: fixed output rate regardless of input (smoothing). Token bucket is the standard for API rate limits." },
    { id: "ds-fc-2", module: "distributed-systems", front: "Three circuit-breaker states?", back: "Closed (passing), Open (failing fast for cooldown), Half-open (probing). Half-open enables recovery without flooding a recovering upstream." },
    { id: "ds-fc-3", module: "distributed-systems", front: "Why are bulkheads important?", back: "Per-dependency resource pools prevent a single slow upstream (OpenAI) from exhausting shared resources and bringing the whole system down. Borrowed from ship design." },
    { id: "ds-fc-4", module: "distributed-systems", front: "What does 99.99% uptime mean in real time?", back: "~52 minutes of downtime per year. Achieved via multi-provider failover, circuit breakers, graceful degradation, and incidents that don't cascade." },
    { id: "ds-fc-5", module: "distributed-systems", front: "Idempotency key implementation sketch?", back: "Client UUID in header; server SETNX a lock; check cache for (key → result); if miss, run handler, cache, return; if hit, return cached; release lock." },
    { id: "ds-fc-6", module: "distributed-systems", front: "Why does at-least-once delivery + idempotent consumer ≈ exactly-once?", back: "True exactly-once is the Two Generals' Problem. At-least-once gives delivery guarantee; idempotent consumer guarantees side effects happen once. Net: 'effectively once'." },
    { id: "ds-fc-7", module: "distributed-systems", front: "Retry storm mitigation?", back: "Exponential backoff with jitter, max attempts cap, circuit breakers, honor Retry-After, mark errors as non-retryable when terminal." },
    { id: "ds-fc-8", module: "distributed-systems", front: "Hot key strategies?", back: "Replicate across shards, salt keys, request coalescing, per-tenant rate caps. Consistent hashing helps balance but doesn't solve celebrity-key problems." },
  ],
};
