# 03 — Technical: Backend / Infra

> Navigation: [00 Overview](./00_OVERVIEW_AND_SCHEDULE.md) · [01 Hamming](./01_HAMMING_DEEP.md) · [02 Voice AI](./02_VOICE_AI_DOMAIN.md) · **03 Backend** · [04 Product](./04_TECHNICAL_PRODUCT_FRONTEND.md) · [05 Evals](./05_LLM_EVALS_AND_OBSERVABILITY.md) · [06 Competitors](./06_COMPETITORS_AND_MARKET.md) · [07 Behavioral](./07_BEHAVIORAL_AND_QUESTIONS.md)

Drill-deep file for the Backend / Infra Engineer role. Co-equally useful for the Product Engineer role because Hamming PEs touch the same stack.

JD highlights to mirror in your answers:
- "Own core services in TypeScript/Node.js and Python that orchestrate LiveKit, Temporal, STT/TTS, and LLM tooling."
- "Scale 1 → N → 100×: 10K parallel calls with 99.99% uptime."
- "Harden pipelines for ingestion, evaluation, and analytics."
- "Level-up observability: deepen OpenTelemetry/SigNoz."
- "Trace-everything culture: make 'what happened?' a 30-second question, not a war room."
- "Closed-loop reliability: turn prod failures into auto-generated tests and blocked deploys."

---

## LiveKit (deep dive)

### What it is

Open-source WebRTC SFU + Agents framework. Provides real-time audio/video infrastructure plus a Python/Node framework for building AI agents that participate in rooms.

- **livekit-server** — the SFU. Written in Go.
- **livekit-agents** — the AI agent framework. Python first-class, Node second.
- **LiveKit Cloud** — hosted version.
- **LiveKit SIP** — bridges the SFU to telephony (SIP trunks).

### Core primitives

- **Room** — the call container. Identified by name. Holds participants.
- **Participant** — anyone in the room (human or agent). Has identity, metadata, attributes.
- **Track** — audio or video stream. Audio is `AudioTrack`. Tracks are subscribed-to by other participants.
- **Publisher / Subscriber** — every participant publishes their tracks; SFU forwards them.
- **Data channel** — bidirectional bytes / strings alongside media. Used for control messages, transcripts, metadata.

### Agents framework architecture

A LiveKit Agent is a long-running Python (or Node) process that:

1. Connects to a LiveKit server as a participant.
2. Subscribes to the human participant's audio track.
3. Pipes audio through STT → LLM → TTS.
4. Publishes the resulting audio as its own track.

Plugins:
- `livekit.plugins.openai` (STT, LLM, TTS, realtime)
- `livekit.plugins.deepgram` (STT)
- `livekit.plugins.elevenlabs` (TTS)
- `livekit.plugins.cartesia` (TTS)
- `livekit.plugins.silero` (VAD)
- `livekit.plugins.turn_detector` (semantic endpointing)

Core class: `VoiceAssistant` (older) / `Agent` + `AgentSession` (newer). Takes `vad=`, `stt=`, `llm=`, `tts=`, plus a `ChatContext` and tools (function-calling).

### Dispatch

Two models:
- **Explicit dispatch** — your backend posts a job; an agent worker picks it up via `JobContext` and joins the assigned room.
- **Automatic dispatch** — agents subscribe to a job queue and any new room triggers a new agent.

### SIP integration

LiveKit SIP is a separate service. You configure SIP inbound (incoming phone calls land in a LiveKit room) and SIP outbound (LiveKit can dial out via a SIP trunk). DTMF is handled via data channel events.

### Why Hamming uses LiveKit

- Customers' agents run on LiveKit → Hamming's test agents need to join the same rooms or call the same SIP numbers.
- WebRTC is the native transport for audio; bypasses telephony when not needed.
- Open-source SFU = no per-minute cost like Twilio.
- Agents framework is the de facto building block.

### Likely interview questions

- "How does WebRTC work end to end?" — see WebRTC primitives in `02`.
- "What's an SFU vs an MCU?"
- "How does a LiveKit Agent receive audio?" — subscribe to participant's audio track, stream into VAD → STT pipeline.
- "How would you scale 10K LiveKit agents?" — pool of worker processes, k8s deployment with HPA, agent dispatch from a queue, per-room CPU budgeting, isolate noisy plugins.
- "How does barge-in work in LiveKit Agents?" — `AgentSession` handles it; on user speech detection, the TTS playback is interrupted, the LLM in-flight is cancelled, new turn begins.

---

## Pipecat (and Daily)

### What it is

Open-source Python framework for real-time voice (and multimodal) AI pipelines. From Daily (a WebRTC infra company). Pipeline-of-FrameProcessors model.

### Core abstractions

- **Frame** — a unit of data flowing through the pipeline. `AudioRawFrame`, `TextFrame`, `LLMMessagesFrame`, `TranscriptionFrame`, `TTSAudioRawFrame`, `EndFrame`, custom frames.
- **FrameProcessor** — a node in the pipeline. Receives frames, optionally emits frames downstream. Examples: `OpenAILLMService`, `DeepgramSTTService`, `ElevenLabsTTSService`, `SileroVAD`.
- **Pipeline** — ordered list of processors. Frames flow forward; some processors emit upstream too.
- **PipelineRunner / PipelineTask** — runs the pipeline; manages lifecycle.
- **Transports** — bring audio in/out. `DailyTransport`, `WebsocketTransport`, `LivekitTransport`, `LocalAudioTransport`.
- **Aggregators** — buffer frames into meaningful chunks. E.g. `LLMUserResponseAggregator` collects transcription frames into a user-turn message.

### Comparison: Pipecat vs LiveKit Agents

| Dimension | Pipecat | LiveKit Agents |
|---|---|---|
| Origin | Daily / open-source | LiveKit / open-source |
| Language | Python first | Python + Node |
| Mental model | Frame pipeline (Unix pipes) | Event-driven agent class |
| Transport | Pluggable (Daily, LiveKit, WS) | LiveKit-native |
| When to choose | You want explicit control of every frame | You want batteries-included agent semantics |

### Why Hamming uses both

Hamming integrates with both because **customers use both**. A test platform must speak the same framework the customer's agent runs on, or run end-to-end via SIP / WebRTC if framework is unknown.

---

## Temporal (workflow orchestration)

### What it is

A durable execution engine. Code-as-workflow: you write the orchestration in TypeScript / Python / Go / Java, Temporal records every step's input/output to a history, and if the worker dies it replays the history on a new worker and resumes.

### Core primitives

- **Workflow** — the orchestration code. Long-lived (seconds to years). **Must be deterministic** — no `Date.now()`, no `Math.random()`, no `fetch()`, no file I/O. Use Temporal SDK equivalents (`workflow.now()`, `workflow.random()`).
- **Activity** — the actual work (an HTTP call, DB write, LLM call, etc.). Non-deterministic. Runs in a separate worker. Has timeouts and retry policies.
- **Worker** — a process that polls task queues and executes workflows / activities.
- **Task queue** — named queue that workers subscribe to. Used to route work.
- **Signal** — async message sent into a running workflow ("user hung up", "new event").
- **Query** — synchronous read of workflow state ("what's the current step?").
- **Child workflow** — workflow that spawns another workflow.
- **Continue-as-new** — restart a workflow with a fresh history when history grows too large (important for long-running loops).
- **History replay** — Temporal stores events; on restart it replays to reach the current state.
- **Idempotency** — required because activities can retry. Use idempotency keys in side-effecting activities.
- **Sagas** — distributed transactions via compensating actions. Temporal makes them easy.

### Patterns Hamming likely uses

- **One workflow per call** — orchestrates: dial → connect → run agent → record → score → store → notify.
- **Fanout test workflow** — accept a test-suite spec, spawn N child workflows for N parallel calls, await all, aggregate results.
- **Heartbeat workflows** — periodic golden-set replay; uses `workflow.sleep()` between iterations, `continue-as-new` to avoid history bloat.
- **Long-poll subscriptions to LiveKit jobs** — signal-based.
- **Retry policies with exponential backoff** for flaky third-party providers (Deepgram, OpenAI).
- **Timeouts**: `startToCloseTimeout`, `scheduleToCloseTimeout`, `heartbeatTimeout` (for long-running activities).

### Why Temporal vs a queue?

You could build this on Redis + workers + dead-letter queue, but you'd reinvent: retries with backoff, durable state, visibility into in-flight jobs, exactly-once semantics, deterministic resumption after worker death, distributed sagas. Temporal gives you all of it with code that reads like sequential code.

### Likely interview questions

- "Why is Temporal good for long-running call orchestration?" — durable, deterministic, retry built in, can pause/wait days, history is auditable.
- "What's a determinism violation?" — using a non-Temporal time/random/IO inside a workflow. The replay diverges from history and Temporal throws `NonDeterminismError`.
- "How do you handle a 30-min call where the worker might die?" — Temporal restarts the workflow on another worker and replays the history; the activity in flight either succeeded (recorded) or is retried.
- "How would you orchestrate 10K parallel test calls?" — parent workflow with child workflows or a fanout list of activities; per-call workflows for full isolation; task queue partitioning by load.
- "What's continue-as-new and when?" — history of a workflow has size limits (~50K events); use continue-as-new for infinite loops (heartbeats).

---

## Distributed systems patterns for 10K parallel calls

This is **the** scaling question. The JD specifically calls out "10,000 parallel calls with deterministic behavior and graceful degradation".

### Concurrency primitives

- **Queues**: Redis lists / streams, SQS (FIFO + standard), Kafka (partitioned, ordered, replayable), RabbitMQ.
- **Worker pools** — N processes pulling from queue. Scale via HPA.
- **Backpressure** — slow consumers signal upstream to slow down. Implemented via bounded queues, credit-based flow control, or `429 Retry-After`.
- **Rate limiting** — token bucket (smooth burst), leaky bucket (constant rate), fixed window, sliding window. Per-customer, per-provider (OpenAI quota), per-endpoint.
- **Circuit breakers** — open → half-open → closed states. After N failures, stop calling the broken dependency for a cooldown.
- **Bulkheads** — isolate resource pools per dependency so one bad provider can't take down others.

### Idempotency and correctness

- **Idempotency keys** — pass a client-generated key with the request. Server stores key → result so retries don't double-charge / double-call.
- **Exactly-once vs at-least-once** — in distributed systems "exactly-once" is a delivery+effect property. Cheap path: at-least-once + idempotent receiver.
- **Outbox pattern** — write event to DB in same txn as state change; separate poller publishes events.

### Sharding and hot keys

- **Sharding by customer/tenant** — predictable. Watch hot tenants.
- **Consistent hashing** — minimizes redistribution when nodes added/removed.
- **Hot key mitigation** — replicate hot data, salt the key, request coalescing.

### Fanout / scatter-gather

- Parent issues N concurrent calls, awaits all (or first-N-of-M).
- Useful for running a test suite of N calls and aggregating.

### Graceful degradation

- Disable expensive features under load (e.g. fallback to cheaper LLM model when quota exhausted).
- Serve stale data from cache when DB is down.
- **Load shedding** — reject N% of incoming requests when overloaded to keep p99 stable.

### Deployment safety

- **Blue/green** — run two prod envs; switch traffic.
- **Canary** — route 1% / 5% / 25% to new version.
- **Feature flags** — LaunchDarkly, Statsig, Unleash, or homegrown. Hamming's "block bad prompts at PR time" implies they have a feature-flag-shaped gate for agent prompts/configs.
- **Rollbacks** — make rollback a single command. Reversible migrations.

### Likely interview questions

- "Design a system that runs 10K voice calls in parallel and produces a pass/fail score per call." — see system-design prompts in `07`.
- "How do you keep p99 latency stable under 10× load?" — bounded queues + backpressure + horizontal scaling + load shedding + cached responses for non-critical paths.
- "What happens when the LLM provider rate-limits you?" — token bucket per provider; queue requests; circuit-break after N consecutive 429s; failover to secondary provider.
- "How do you make sure a test call isn't retried twice?" — idempotency keys generated at workflow start; Temporal activities check the key before doing the external side effect.

---

## PostgreSQL at scale

### Connection management

- **PgBouncer** — connection pooler. Three modes: session, transaction, statement. Transaction-pooling is the standard for serverless/Node workloads but breaks prepared statements and some features.
- **Connection limits** — Postgres ~100 default; pooler multiplies effective concurrency.

### Indexes

- **B-tree** — default. Range and equality.
- **Hash** — equality only. Rarely used.
- **GIN (Generalized Inverted Index)** — for JSONB, arrays, full-text. `to_tsvector` + `tsquery`.
- **GiST** — for geo, exclusion constraints, fuzzy search.
- **BRIN** — for very large append-only tables (time-series).
- **Partial indexes** — `WHERE status = 'failed'` saves space.
- **Expression indexes** — `LOWER(email)`.

### JSONB

- Binary JSON, indexable with GIN.
- `->`, `->>`, `@>` (contains), `?` (key exists).
- Used heavily in eval platforms for storing flexible metric blobs.

### Partitioning

- Range (by date), List (by tenant_id), Hash.
- Common for `calls`, `events`, `traces` tables that grow forever.
- Partition pruning at query time is the value prop.

### Replication

- **Streaming replication** — WAL shipping to replicas. Hot standby for reads.
- **Logical replication** — publish/subscribe per-table. Used for migrations, change data capture.

### Other concepts to know

- **MVCC (Multi-Version Concurrency Control)** — each transaction sees a snapshot. Writes create new versions; vacuum cleans dead tuples.
- **Vacuum / autovacuum** — reclaim dead-tuple space, update visibility map.
- **Bloat** — when vacuum can't keep up; table grows beyond live data size.
- **`EXPLAIN ANALYZE`** — execution plan + actual times. Look for seq scans where indexes should help, bad row estimates, expensive sorts.
- **RLS (Row-Level Security)** — per-row policy. Useful for multi-tenant SaaS.
- **pgvector** — extension for vector similarity (cosine, L2, inner product). HNSW or IVF index. Relevant for embedding search.

### Likely interview questions

- "How would you store millions of voice-call transcripts efficiently?" — partition `calls` by month, JSONB for tool events, full-text GIN index, S3 for raw audio with a pointer in Postgres.
- "What's wrong with this query plan?" — practice reading EXPLAIN output.
- "How do you handle a hot tenant?" — partition by tenant; per-tenant rate limits; consider per-tenant DB.

---

## Redis

- **Data structures**: strings, lists, hashes, sets, sorted sets (ZSET), streams, HyperLogLog, bitmaps, geo.
- **Pub/sub** — fire-and-forget broadcast.
- **Streams** — like Kafka-lite. Consumer groups, replays.
- **Sorted sets** — for leaderboards, time-based queues (score = timestamp).
- **Eviction policies**: `noeviction`, `allkeys-lru`, `allkeys-lfu`, `volatile-ttl`, etc.
- **Persistence**: RDB snapshots + AOF (append-only file).
- **Cluster mode** — sharded across N nodes; cluster slot hashing.
- **Lua scripts** — atomic multi-step ops.
- **Redlock** — distributed lock pattern across N redis nodes (with caveats; not bulletproof).

### Hamming use cases

- Job queues for test-call workers.
- Rate-limit counters per customer / provider.
- Caching expensive LLM-judge calls during eval loops.
- Pub/sub for live dashboard updates as test runs progress.

---

## AWS + Kubernetes + Terraform

### AWS services to know cold

- **EKS** — managed Kubernetes. Hamming likely runs services here.
- **EC2** — bare VMs; underlies EKS.
- **S3** — object storage. Where the audio files live. Versioning, lifecycle, encryption (SSE-S3, SSE-KMS).
- **RDS (Postgres)** — managed Postgres. Multi-AZ for HA; read replicas; automated backups.
- **ElastiCache (Redis)** — managed Redis.
- **MSK / SQS / SNS** — Kafka, queue, pub/sub.
- **ALB / NLB** — application vs network load balancer. ALB for HTTP, NLB for raw TCP/UDP (WebRTC, SIP).
- **CloudFront** — CDN.
- **Route 53** — DNS.
- **IAM** — identity. Roles + policies + least privilege.
- **KMS** — managed keys. Customer-managed keys for compliance.
- **VPC** — private network. Subnets, NAT, peering, transit gateway.
- **CloudWatch** — logs and metrics (or just routing to SigNoz).
- **Secrets Manager / SSM Parameter Store** — secrets.

### Kubernetes primitives

- **Pod** — smallest unit. One or more containers sharing a network namespace.
- **Deployment** — declarative pod spec + replica count + rolling updates.
- **StatefulSet** — stable identities, ordered rollouts, persistent volumes. For DBs / stateful workloads.
- **DaemonSet** — one pod per node (log collectors, OTel collectors).
- **Service** — stable virtual IP + DNS for a set of pods. ClusterIP, NodePort, LoadBalancer.
- **Ingress** — HTTP routing to services. Often via nginx-ingress, ALB controller.
- **ConfigMap / Secret** — config injection.
- **HPA (Horizontal Pod Autoscaler)** — scale by CPU, mem, custom metrics.
- **VPA (Vertical)** — adjust pod resource requests.
- **PVC / PV** — persistent storage.
- **Namespaces** — soft tenant boundaries.
- **NetworkPolicy** — pod-to-pod firewall rules.

### Terraform

- **Resources** — declarative cloud objects.
- **Modules** — reusable bundles.
- **State** — `terraform.tfstate`, stored in S3 with DynamoDB lock typically.
- **Plan / apply / destroy** workflow.
- **Workspaces** — env separation (dev / staging / prod).
- **Drift** — when manual changes make real state diverge from terraform state.

---

## OpenTelemetry + SigNoz (observability deep)

### OpenTelemetry primitives

- **Trace** — a tree of spans representing one request.
- **Span** — one unit of work. Has start/end, attributes, events, status.
- **Span attributes** — key/value tags (`http.method`, `db.statement`, `gen_ai.model`).
- **Context propagation** — pass `traceparent` header through HTTP/gRPC so spans link across services. W3C Trace Context standard.
- **Baggage** — user-defined key/values propagated alongside context.
- **Resource** — describes the entity producing telemetry (service name, version, host).
- **Instrumentation** — automatic (drop-in libs for express, axios, postgres, etc.) and manual (`tracer.startActiveSpan(...)`).
- **Exporters** — push telemetry to a backend (OTLP, Jaeger, Zipkin formats).
- **Sampling** — head sampling (decide at trace start), tail sampling (decide after full trace). Trade-off cost vs full visibility.
- **OTLP** — the wire protocol (gRPC or HTTP). OpenTelemetry's lingua franca.
- **Collector** — separate process that receives, processes (batching, filtering, sampling), exports telemetry. Run as DaemonSet or sidecar.
- **Logs / metrics / traces** — OTel's three pillars. All converging on OTLP.

### GenAI semantic conventions (newer)

OTel has emerging semantic conventions for LLM telemetry:
- `gen_ai.system` (e.g. "openai")
- `gen_ai.request.model`
- `gen_ai.response.model`
- `gen_ai.usage.prompt_tokens`
- `gen_ai.usage.completion_tokens`
- `gen_ai.request.temperature`
- Plus prompt/response events.

This is exactly how Hamming would instrument LLM calls in their own runtime and ingest customer traces.

### SigNoz

- **Open-source observability** — APM, logs, metrics, traces in one app.
- **OTLP-native** — first-class OpenTelemetry receiver.
- **Storage**: ClickHouse (very fast for time-series and traces).
- **Comparison vs Datadog**: open-source, self-host, much cheaper at scale, less polished, fewer integrations. Hamming's choice signals cost-discipline and OTel-purist values.

### Likely interview questions

- "Walk me through tracing one voice call end-to-end." — top span at agent entry; child spans for SIP setup, VAD chunks, STT batches, LLM call (with token counts), TTS, audio send. Each STT/LLM/TTS attempt is its own span; retries are events on the parent.
- "How do you handle 100M traces / day?" — head sampling at high traffic, tail sampling for errors, collector pre-processing, store sample-rate decisions on the trace.
- "How would you debug a p99 latency spike?" — query traces filtered by `latency > p99`, group by service / model / provider / region. Look for slow STT/LLM/TTS spans, then drill.
- "How does context propagation work across async / queue boundaries?" — inject `traceparent` into message metadata, extract on consumer side, attach to new span.

---

## TypeScript / Node.js depth

You will be asked. Have these crisp.

- **Event loop**: macrotasks (timers, IO callbacks) vs microtasks (`Promise.then`, `queueMicrotask`). Microtasks drain before next macrotask.
- **Promises and async/await**: every `await` yields back to the event loop. `Promise.all` vs `Promise.allSettled` vs `Promise.race` vs `Promise.any`.
- **Streams**: Readable, Writable, Duplex, Transform. Backpressure via `pause()`/`resume()` or piping.
- **`AbortController`** — cancel in-flight `fetch` / setTimeout / async work.
- **Workers**: `worker_threads` for CPU-bound; `cluster` for forking; child_process for subprocesses.
- **Memory leaks**: closures retaining big buffers, unbounded caches, event listeners not removed.
- **Native modules**: WebAssembly for audio DSP, `node-gyp` builds.

### TypeScript

- **Generics**: `<T extends U>`, `<T = Default>`.
- **Conditional types**: `T extends U ? X : Y`.
- **Mapped types**: `{ [K in keyof T]: ... }`.
- **Utility types**: `Partial<T>`, `Required<T>`, `Pick<T, K>`, `Omit<T, K>`, `Record<K, V>`, `ReturnType<F>`, `Awaited<T>`.
- **Discriminated unions**: `type Result = { ok: true; data: T } | { ok: false; err: E }`.
- **`as const`** — narrows literal types.
- **`satisfies`** — type-check without widening.
- **Type narrowing**: `typeof`, `instanceof`, `in`, custom predicates (`x is Foo`).
- **Declaration merging**: extending third-party module types.

---

## Python (for the BE / Infra role's Python services)

- **asyncio** — event loop, `async def`, `await`, `asyncio.gather`, `asyncio.create_task`, `asyncio.Queue`, `aiohttp`.
- **GIL** — single thread runs Python bytecode at a time. CPU-bound? Use `multiprocessing`, native extensions, or move to Rust.
- **typing**: `TypedDict`, `Protocol`, `Literal`, generics with `T = TypeVar('T')`.
- **Pydantic** for data validation; v2 is fast.
- **uv / poetry** for dependency management.
- **Common voice libs**: `numpy`, `librosa`, `soundfile`, `webrtcvad`, `silero-vad`, `livekit-agents`, `pipecat-ai`.

---

## API design (REST + webhooks)

JD: "REST APIs for everything. Webhooks that actually work."

- **REST**: resources, nouns over verbs, status codes (200, 201, 202, 204, 400, 401, 403, 404, 409, 422, 429, 500, 503).
- **Pagination**: cursor-based for stable order; offset for simple cases (bad with frequent inserts).
- **Filtering**: query params with consistent grammar.
- **Versioning**: URL (`/v1`), header (`Accept: application/vnd.hamming.v2+json`), or query.
- **Idempotency**: `Idempotency-Key` header for POSTs that side-effect (modeled on Stripe).
- **Error contracts**: stable error codes + machine-readable shape.
- **OpenAPI** — generate clients from a single spec.
- **Webhooks**: signed payloads (HMAC), versioned events, dedup via event ID, retry with backoff, signed timestamp to prevent replay.
- **RBAC**: roles, permissions, scopes. JWT or session-based.

---

## CI/CD and incident response

- **GitHub Actions** — workflows, jobs, steps, matrix, reusable workflows, secrets.
- **Branching strategy** — trunk-based with feature flags is the modern default (matches "4x/day deploy").
- **Test gates** — unit, integration, e2e (against Hamming itself for voice agents!).
- **Migrations** — forward-only, reversible where possible, expand-contract pattern.
- **Runbooks** — per-component, what to check, who to page.
- **On-call rotation** — primary + secondary, escalation, PagerDuty.
- **Blameless postmortems** — what happened, impact, root cause, timeline, action items.
- **SLO / SLI / SLA** — objective / indicator / agreement. Error budget = how much of SLO you can burn.

---

## "What would I build if I started here?" — answer skeleton

This question gets asked. Have a thoughtful default.

> "First two weeks, I'd embed in on-call. I want to feel where 'what happened?' takes longer than 30 seconds and instrument those gaps. Second, I'd find the one bottleneck on 10K parallel calls — likely an external provider rate-limit or a queue contention point — and harden it with bulkheads + circuit breakers. Third, I'd look at the closed-loop feedback: how fast does a production failure become a regression test? If that's slower than a day, I'd shorten it. Across all three, I'd push for trace-everything OTel coverage so future fires are 30-second diagnoses."

Hits the JD bullets verbatim. Customize after you talk to them.

---

## Key questions an interviewer might ask (backend / infra)

1. **How would you design Hamming's load-test runner for 10K parallel calls?** → System-design answer in `07`.
2. **What's Temporal and why is it good here?** → Durable workflows, deterministic, retries, history replay.
3. **Walk me through a LiveKit Agent's life cycle.** → Connect, subscribe to audio, VAD → STT → LLM → TTS pipeline, publish audio, handle barge-in.
4. **How does OpenTelemetry context propagation work?** → `traceparent` header, baggage, W3C Trace Context, injectors/extractors.
5. **How do you handle 99.99% uptime when OpenAI is in your critical path?** → Multi-provider failover, circuit breaker, queue with retry, graceful degradation (cheaper fallback model).
6. **Why Postgres over [NoSQL]?** — strong consistency, ACID, mature, JSONB covers the schemaless-need, range/list partitioning handles scale.
7. **How would you detect drift in production?** → Heartbeats with golden-set replay, statistical tests on metric distributions (KL divergence on TTFW, WER trends), alerts on threshold breach.
8. **What's the hardest part of a 30-minute voice call from a backend perspective?** → State + memory + handing off if worker dies + jitter buffer + provider failover mid-call.
9. **What's your favorite debugging technique?** → Trace-driven debugging: start at the bad outcome, walk the trace, find the span that started the cascade.
10. **Where would you push back on Temporal?** → Cost; history size for very long workflows; ecosystem still rough for Node; testing workflows needs replayability discipline.
