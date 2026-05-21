import type { ModuleContent } from "@/lib/types";

export const otel: ModuleContent = {
  slug: "opentelemetry",
  title: "OpenTelemetry + SigNoz",
  emoji: "🔭",
  oneLineWhy: "The observability spine of the platform. Hamming's BE JD literally says 'trace everything in 30 seconds'.",
  estimatedMinutes: 25,
  role: "backend",
  theory: [
    {
      heading: "What OpenTelemetry actually is",
      body: `OpenTelemetry (OTel) is a CNCF-graduated vendor-neutral standard for emitting telemetry data: traces, metrics, and logs. It defines:

1. **APIs** — how application code emits telemetry. Stable.
2. **SDKs** — language-specific runtime that buffers, samples, and exports.
3. **Semantic conventions** — agreed-upon attribute names (\`http.method\`, \`db.system\`, \`gen_ai.system\`) so dashboards can render data from any source consistently.
4. **OTLP** — the wire protocol. gRPC or HTTP/JSON. Vendor-neutral.
5. **Collector** — separate process (DaemonSet on k8s, sidecar, or gateway) that receives OTLP, processes (filter, batch, tail-sample), and exports to backends (SigNoz, Datadog, Honeycomb, Jaeger, Tempo, etc.).

The promise: instrument once, send anywhere.`,
    },
    {
      heading: "Spans, traces, attributes",
      body: `**Span** — a single unit of work: an HTTP request, a DB query, an LLM call, a function. Has:

- \`name\` — short label like "llm.generate" or "stt.transcribe".
- \`start_time\` / \`end_time\`.
- \`trace_id\` — 128-bit ID for the whole trace.
- \`span_id\` — 64-bit ID for this span.
- \`parent_span_id\` — parent in the trace tree (root spans have none).
- \`attributes\` — key-value pairs. Use semantic conventions.
- \`events\` — timestamped log entries within the span.
- \`status\` — Ok / Error.
- \`links\` — references to other spans (cross-trace).

**Trace** = a directed tree of spans sharing a trace_id. Root span is the entry point (HTTP request, queued job).

**Attribute discipline**: use OTel semantic conventions. For LLM calls, use the **GenAI conventions**: \`gen_ai.system\`, \`gen_ai.request.model\`, \`gen_ai.usage.input_tokens\`, \`gen_ai.usage.output_tokens\`, \`gen_ai.response.finish_reason\`. These are still stabilizing, but they're the standard Hamming would adopt.`,
    },
    {
      heading: "Context propagation",
      body: `For a trace to span multiple services, the trace_id and parent_span_id must travel across process boundaries. Standard: W3C Trace Context.

- HTTP: \`traceparent: 00-{trace_id}-{span_id}-{flags}\` header.
- gRPC: same header in metadata.
- Async / queues: serialize trace context into the message envelope; deserialize on the consumer side and start a child span linked to the parent.

In Pipecat / livekit-agents, you instrument the framework's processors to extract/inject context. In Temporal, every activity invocation gets the parent workflow's trace context automatically (with the OTel interceptor enabled).`,
    },
    {
      heading: "Sampling — head, tail, parent-based",
      body: `At 10K calls/min you can't trace everything. Sampling decides what to keep.

- **Head sampling** (decide at root span creation): cheap; you commit to a fixed % rate up front. Problem: errors and slow traces are no more likely to be sampled than fast successes.
- **Tail sampling** (decide at trace completion): expensive but smart. Collector buffers all spans of a trace; when the trace ends, decides based on rules (always keep errors, always keep p95+ latency, sample 1% of success traces). Standard pattern for Hamming-shape workloads.
- **Parent-based**: child spans inherit sampling decision from parent. Default. Combined with one of the above at the root.

Real-world recipe at Hamming-style scale:
- 100% traces for errors and high-latency calls.
- 10% for successful calls.
- 0.1% for high-volume internal background jobs.`,
    },
    {
      heading: "Metrics and logs",
      body: `**Metrics**: counters, gauges, histograms. Aggregated per dimension (model, customer, region). OTel supports cumulative and delta temporality.

For voice agents, the key histograms:
- \`voice.turn.ttfw_ms\` — time-to-first-word histogram.
- \`voice.turn.duration_ms\`.
- \`llm.latency_ms{provider, model}\`.
- \`stt.latency_ms{provider}\`.
- \`tts.ttfb_ms{provider}\`.

Use **histograms not averages**. The point is p50/p95/p99 — averages hide the long tail.

**Logs**: structured logs with trace_id correlation. With OTel, every log line carries the active trace_id, so you can pivot from a slow span to its logs in one click.`,
    },
    {
      heading: "The OTel Collector",
      body: `The collector is a separate process — usually a DaemonSet on k8s or a sidecar. Three stages:

1. **Receivers** — accept telemetry (OTLP-gRPC, OTLP-HTTP, Prometheus, etc.).
2. **Processors** — batch, filter, redact, tail-sample, attach resource attributes.
3. **Exporters** — send to a backend (SigNoz, Datadog, Tempo, Loki, Prometheus).

Why a collector? Decouples your app from the backend; centralizes sensitive-data redaction (HIPAA-relevant for voice transcripts); does tail sampling; spreads cost of TLS / batching / retry across many apps.

Hamming's stack: app → OTel SDK → OTLP → collector DaemonSet → SigNoz (ClickHouse-backed).`,
    },
    {
      heading: "Why SigNoz",
      body: `SigNoz is open-source observability — traces, metrics, logs in one product. Backed by ClickHouse (columnar OLAP) for high-cardinality query performance.

Why a startup picks SigNoz over Datadog:

- **Cost**: Datadog at voice-AI cardinality (call_id per span, customer_id per span, model per span) bills astronomically. ClickHouse handles 10–100M spans/day on commodity infra cheap.
- **High-cardinality attributes**: Datadog used to charge per host and aggressively rate-limit on tags. SigNoz/ClickHouse handles per-call dimensions natively.
- **Open-source**: self-hostable; no vendor lock-in; modify it if you must.
- **OTLP-native**: SigNoz consumes OTLP directly; no proprietary agent. Same OTel SDK in app code regardless of backend.

Trade-off vs Datadog: more ops burden, fewer integrations out of the box. For a backend infra team at Hamming, that's an acceptable trade.`,
    },
    {
      heading: "GenAI semantic conventions (memorize)",
      body: `OTel has draft conventions for LLM/agent telemetry. Key attributes on LLM spans:

- \`gen_ai.system\` — "openai", "anthropic", "azure_openai".
- \`gen_ai.request.model\` — "gpt-4o-mini".
- \`gen_ai.request.temperature\`, \`...max_tokens\`, \`...top_p\`.
- \`gen_ai.response.model\` — actual model that served (often same as request, sometimes different).
- \`gen_ai.response.finish_reason\` — "stop", "length", "tool_calls".
- \`gen_ai.usage.input_tokens\`, \`gen_ai.usage.output_tokens\`.
- Events on the span: \`gen_ai.content.prompt\` (with role) and \`gen_ai.content.completion\`. Often redacted for PII.

For voice-specific spans, you'd add custom attributes: \`voice.call_id\`, \`voice.customer_id\`, \`voice.turn_id\`, \`voice.persona\`, plus latency breakdown attributes.`,
    },
  ],
  analogies: [
    {
      title: "Trace = X-ray of a request through your system",
      analogy: "An X-ray shows you what's happening inside a body — every bone, every organ. A trace shows you what's happening inside one request — every span, every service hop, every DB call. Without it, you're guessing.",
      technicalMap: "Trace = directed tree of spans sharing one trace_id. Spans = work units. Together they reveal the path and timing of a request through your system.",
    },
    {
      title: "Context propagation = passing a baton in a relay race",
      analogy: "Runner 1 sprints, hands the baton to runner 2; the baton carries the team identity. In distributed tracing, the trace context is the baton — it's passed across service boundaries via headers so the same trace_id continues even though the work hops machines.",
      technicalMap: "W3C Trace Context: `traceparent` header carries trace_id + parent_span_id across HTTP/gRPC/queue boundaries. Child spans link back to parents.",
    },
    {
      title: "Tail sampling = TSA bag check after the flight, not before",
      analogy: "Head sampling picks bags for inspection at check-in — totally random, you miss the suspicious ones. Tail sampling waits until the flight lands, looks at outcomes (did the bag explode? did anything go wrong?), and decides what to keep. Smarter, expensive.",
      technicalMap: "Tail sampler buffers trace spans at the collector; on trace completion, applies rules (always keep errors, always keep slow traces, sample 1% of success). Catches the traces that actually matter.",
    },
    {
      title: "OTel Collector = mail sorting facility",
      analogy: "Letters arrive from many neighborhoods. The facility sorts them, batches them, sometimes redacts addresses, and sends them on to final destinations. Same for telemetry: collector receives, batches, filters, exports.",
      technicalMap: "Receivers → processors → exporters. Single collector deployment per node/cluster; apps push OTLP; backends pull from a uniform shape.",
    },
  ],
  examples: [
    {
      title: "Instrumenting an LLM call (TypeScript, OpenAI Node SDK)",
      description: "Wrap a streaming chat completion with an OTel span tagged with GenAI conventions.",
      code: `import { trace, SpanStatusCode } from "@opentelemetry/api";
import OpenAI from "openai";

const tracer = trace.getTracer("hamming.llm");
const openai = new OpenAI();

export async function generate(prompt: string) {
  return tracer.startActiveSpan("llm.generate", {
    attributes: {
      "gen_ai.system": "openai",
      "gen_ai.request.model": "gpt-4o-mini",
      "gen_ai.request.temperature": 0.2,
    },
  }, async span => {
    try {
      const start = performance.now();
      const stream = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        stream: true,
      });

      let firstTokenTime: number | null = null;
      let output = "";
      for await (const chunk of stream) {
        if (firstTokenTime === null) firstTokenTime = performance.now() - start;
        output += chunk.choices[0]?.delta?.content ?? "";
      }
      span.setAttribute("llm.time_to_first_token_ms", firstTokenTime ?? -1);
      span.setAttribute("gen_ai.usage.output_tokens", estimateTokens(output));
      return output;
    } catch (err) {
      span.recordException(err as Error);
      span.setStatus({ code: SpanStatusCode.ERROR });
      throw err;
    } finally {
      span.end();
    }
  });
}`,
      language: "typescript",
    },
    {
      title: "OTel Collector config (otel-collector-config.yaml)",
      description: "A realistic collector pipeline with tail sampling and SigNoz export.",
      code: `receivers:
  otlp:
    protocols:
      grpc: { endpoint: 0.0.0.0:4317 }
      http: { endpoint: 0.0.0.0:4318 }

processors:
  batch: {}
  attributes/redact:
    actions:
      - key: gen_ai.content.prompt
        action: hash
      - key: voice.transcript
        action: delete
  tail_sampling:
    decision_wait: 30s
    policies:
      - { name: errors, type: status_code, status_code: { status_codes: [ERROR] } }
      - { name: slow,   type: latency,     latency: { threshold_ms: 1500 } }
      - { name: sample, type: probabilistic, probabilistic: { sampling_percentage: 10 } }

exporters:
  otlp/signoz:
    endpoint: signoz-otel-collector:4317
    tls: { insecure: true }

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [attributes/redact, tail_sampling, batch]
      exporters: [otlp/signoz]`,
      language: "yaml",
    },
    {
      title: "Querying SigNoz / ClickHouse for slow voice turns",
      description: "Sample ClickHouse-flavored query on the trace table.",
      code: `SELECT
  trace_id,
  service_name,
  attributes['voice.call_id'] AS call_id,
  attributes['voice.customer_id'] AS customer_id,
  duration_ms,
  attributes['llm.time_to_first_token_ms'] AS ttft_ms,
  attributes['tts.time_to_first_byte_ms']  AS ttfb_ms
FROM signoz_traces
WHERE service_name = 'voice-agent'
  AND name = 'voice.turn'
  AND timestamp > now() - INTERVAL 1 HOUR
  AND duration_ms > 1500
ORDER BY duration_ms DESC
LIMIT 50;`,
      language: "sql",
    },
  ],
  quiz: [
    {
      id: "otel-q1",
      question: "Trace context propagation across services standardly travels via:",
      options: [
        "The `User-Agent` HTTP header",
        "The `traceparent` HTTP header (W3C Trace Context)",
        "TLS session resumption",
        "Cookies",
      ],
      correctIndex: 1,
      explanation: "W3C Trace Context defines `traceparent` (and `tracestate`) for cross-service trace propagation. OTel SDKs inject and extract these automatically when instrumented HTTP/gRPC clients are used.",
      difficulty: "easy",
    },
    {
      id: "otel-q2",
      question: "Why is tail sampling preferred for voice-AI workloads?",
      options: [
        "It's free",
        "It can apply policies based on trace outcome (errors, latency), so you keep the traces that matter and discard the bulk of successful low-latency traces",
        "Tail sampling needs no buffering",
        "It's the only kind OTel supports",
      ],
      correctIndex: 1,
      explanation: "Head sampling commits to a percentage up front and may discard the very errors you care about. Tail sampling decides at trace completion and lets you keep all errors and slow traces while discarding noise.",
      difficulty: "medium",
    },
    {
      id: "otel-q3",
      question: "Why might Hamming use SigNoz over Datadog?",
      options: [
        "Datadog doesn't support OTel",
        "ClickHouse-backed SigNoz handles high-cardinality attributes (per-call-id, per-customer-id, per-model spans) at much lower cost than Datadog's pricing model",
        "SigNoz is closed-source and supported by IBM",
        "Datadog cannot ingest LLM spans",
      ],
      correctIndex: 1,
      explanation: "Voice telemetry has per-call cardinality. ClickHouse handles that natively; Datadog's pricing penalizes high-cardinality dimensions. Open-source + self-hostable is a bonus.",
      difficulty: "medium",
    },
    {
      id: "otel-q4",
      question: "Which is the canonical GenAI semantic-convention attribute for the LLM provider?",
      options: [
        "`llm.vendor`",
        "`ai.provider`",
        "`gen_ai.system`",
        "`telemetry.sdk.name`",
      ],
      correctIndex: 2,
      explanation: "OTel's GenAI semantic conventions use the `gen_ai.*` namespace. `gen_ai.system` identifies provider (openai, anthropic, azure_openai, ...).",
      difficulty: "hard",
    },
    {
      id: "otel-q5",
      question: "Why use histograms (not averages) for latency metrics?",
      options: [
        "Averages take more storage",
        "Averages hide the long tail; p95 and p99 are the actual user experience that matters",
        "Histograms compute faster",
        "Averages are not OTLP-compatible",
      ],
      correctIndex: 1,
      explanation: "The whole point at scale is the tail. Hamming explicitly markets p95/p99 thinking. Always use histograms (or exemplars) to recover percentiles.",
      difficulty: "easy",
    },
    {
      id: "otel-q6",
      question: "What is the OTel Collector's role?",
      options: [
        "It's a UI dashboard for traces",
        "An optional intermediary that receives, processes (batch/filter/redact/tail-sample), and exports telemetry — decoupling app code from backend",
        "A drop-in replacement for Prometheus",
        "A code generator for OTel SDKs",
      ],
      correctIndex: 1,
      explanation: "Collector = receivers → processors → exporters. Decouples app from backend, centralizes redaction (HIPAA, PCI), and is where tail sampling lives.",
      difficulty: "medium",
    },
  ],
  systemDesigns: [
    {
      id: "otel-sd-1",
      title: "Make a single voice call diagnosable in 30 seconds",
      prompt: "An on-call engineer gets paged: 'Customer X's call C7QZ at 11:42 was bad'. From the moment they open the dashboard, how do you let them root-cause in under 30 seconds?",
      hints: [
        "What URL do they land on?",
        "What's the layout of the call page?",
        "Which OTel attributes do you need to make this work?",
      ],
      scaffold: [
        "Deep link: every call has a UUID, and every URL in the system embeds it. Dashboard URL: `/calls/C7QZ`. Pagerduty alert includes the link.",
        "Page header: customer, persona, call duration, pass/fail score, audio playback, transcript.",
        "Below: a Gantt chart of OTel spans. Lanes per service (agent, LLM, STT, TTS). Slowest spans visually obvious.",
        "Inline events: tool calls, interruptions, VAD transitions, retries — overlaid on the audio waveform.",
        "Right rail: span detail when one is selected — full attribute table, errors, GenAI prompt/completion (PII-redacted), child spans.",
        "Required attributes on every span: `voice.call_id`, `voice.customer_id`, `voice.turn_id`, plus standard GenAI conventions for LLM/STT/TTS spans.",
        "Backend: ClickHouse query on `signoz_traces` filtered by call_id. Pre-aggregate per-call summaries to a `voice_call_summary` table to avoid querying raw spans on the hot path.",
        "Goal: the on-call's mental loop is open → see Gantt → click slow span → root cause. Two clicks to a hypothesis.",
      ],
      followups: [
        "How do you correlate audio bytes to spans in time? (sampled timestamps in waveform metadata)",
        "How do you handle calls that span multiple Temporal workflows?",
      ],
    },
  ],
  readAloud: [
    "OpenTelemetry is a vendor-neutral standard for emitting traces, metrics, and logs. APIs, SDKs, semantic conventions, the OTLP wire protocol, and a Collector.",
    "A trace is a tree of spans sharing one trace_id. Each span is a unit of work with attributes, events, and a status.",
    "Context propagation crosses service boundaries via W3C Trace Context, the traceparent header. For async work, you serialize context into the message envelope.",
    "Tail sampling buffers spans at the collector until a trace ends, then applies rules. Keep all errors and slow traces; sample successes at 10 percent.",
    "Use histograms for latency, not averages. The point at scale is p95 and p99.",
    "Hamming uses SigNoz because ClickHouse-backed observability handles high-cardinality call-id and customer-id attributes at a fraction of Datadog cost.",
    "On the hot path, every LLM span should carry the OTel GenAI conventions: gen_ai.system, gen_ai.request.model, gen_ai.usage.input_tokens, output_tokens.",
  ],
  flashcards: [
    { id: "otel-fc-1", module: "opentelemetry", front: "OTel: API, SDK, OTLP, semantic conventions, Collector — what does each do?", back: "API = how code emits telemetry. SDK = runtime that buffers/samples/exports. OTLP = wire protocol (gRPC/HTTP). Semantic conventions = agreed attribute names. Collector = receiver/processor/exporter intermediary." },
    { id: "otel-fc-2", module: "opentelemetry", front: "Trace context propagation standard?", back: "W3C Trace Context. `traceparent` HTTP header (`00-{trace_id}-{span_id}-{flags}`). For async/queues, serialize into the message envelope and re-extract on the consumer side." },
    { id: "otel-fc-3", module: "opentelemetry", front: "Tail vs head sampling?", back: "Head: decide at span start (cheap, may discard valuable traces). Tail: collector buffers trace until end, then decides (smart, expensive — keeps errors and slow traces)." },
    { id: "otel-fc-4", module: "opentelemetry", front: "Why use histograms over averages?", back: "p95/p99 are the user experience that matters; averages hide the long tail. Hamming explicitly thinks in percentiles." },
    { id: "otel-fc-5", module: "opentelemetry", front: "GenAI semantic convention attributes on an LLM span?", back: "gen_ai.system, gen_ai.request.model, gen_ai.request.temperature, gen_ai.response.finish_reason, gen_ai.usage.input_tokens / output_tokens. Plus span events for prompt/completion (often PII-redacted)." },
    { id: "otel-fc-6", module: "opentelemetry", front: "Why SigNoz over Datadog at voice-AI scale?", back: "ClickHouse handles high-cardinality (per-call, per-customer, per-model) attributes at far lower cost. OSS, OTLP-native, self-hostable. Trade-off: more ops burden, fewer integrations." },
  ],
};
