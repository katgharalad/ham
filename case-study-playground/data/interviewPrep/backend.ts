import type { PrepModule } from "@/lib/types";

export const backendModule: PrepModule = {
  id: "backend",
  title: "Backend and Infrastructure",
  description:
    "Backend prep for orchestration, queues, workers, call execution, reliability, idempotency, APIs, Temporal-style workflows, and Hamming-scale load testing.",
  topics: [
    {
      id: "load-runner-architecture",
      title: "10K parallel call load-test runner",
      confidence: "inferred",
      tags: ["system-design", "load"],
      beginner:
        "A load runner starts many simulated calls at once and measures what breaks.",
      technical:
        "A durable run record fans out to scenario call jobs through a queue or workflow engine. Worker pools enforce provider/customer rate limits, write artifacts, emit traces, and aggregate pass/fail results.",
      interviewAnswer:
        "I would design it as API request -> durable run in Postgres -> orchestrator/Temporal workflow -> per-call child jobs -> call workers -> artifact/eval workers -> aggregate report and webhook.",
      fdeAngle:
        "The buyer question is whether the agent survives launch traffic, campaign spikes, or Monday morning support volume.",
      followUps: ["How do you enforce rate limits?", "How do you aggregate partial failures?"],
      relatedPatternIds: ["load-concurrency", "cicd-gates"],
      websiteRef: "1,000+ calls per minute",
    },
    {
      id: "temporal-workflows",
      title: "Temporal-style workflow orchestration",
      confidence: "inferred",
      tags: ["temporal", "orchestration"],
      beginner:
        "Workflows coordinate long-running calls and retries reliably.",
      technical:
        "Parent workflows represent suites; child workflows represent calls. Activities dial, run simulated caller, collect artifacts, evaluate, and persist results with retry policies and heartbeats.",
      interviewAnswer:
        "Temporal is a good mental model because calls are long-running, failure-prone, and need durable state. I would use workflows for suites/calls and activities for provider interactions.",
      fdeAngle:
        "Durability matters when a customer's release gate is waiting on hundreds of call results.",
      followUps: ["What belongs in a workflow vs activity?", "How do you handle worker death?"],
      relatedPatternIds: ["load-concurrency", "production-replay"],
    },
    {
      id: "queue-backpressure",
      title: "Queues, backpressure, and worker pools",
      confidence: "industry-pattern",
      tags: ["queues", "scale"],
      beginner:
        "A queue prevents too many calls or evals from overwhelming the system.",
      technical:
        "Use bounded queues, tenant quotas, retry policies, dead-letter queues, and autoscaling on queue depth. Separate call execution from eval so slow judges do not block transport workers.",
      interviewAnswer:
        "I would split call workers from evaluator workers. Calls are realtime and expensive to drop; eval can often be batch, sampled, or retried later.",
      fdeAngle:
        "This lets you explain cost/performance tradeoffs to enterprise buyers during load tests.",
      followUps: ["What metrics show backpressure?", "How do you avoid retry storms?"],
      relatedPatternIds: ["load-concurrency", "sampled-batch-eval"],
    },
    {
      id: "idempotency",
      title: "Idempotency for call jobs and webhooks",
      confidence: "industry-pattern",
      tags: ["api", "reliability"],
      beginner:
        "If the same request is retried, it should not create duplicate calls or duplicate bookings.",
      technical:
        "Use idempotency keys such as run_id + scenario_id + attempt, unique constraints, request hashes, and exactly-once side effects where possible. Webhooks should be deduped by event_id.",
      interviewAnswer:
        "Idempotency is essential because retries are inevitable. I would design external side effects around stable keys and make webhook processing safe to retry.",
      fdeAngle:
        "Customers trust automation more when duplicate calls, duplicate appointments, and duplicate alerts are impossible by design.",
      followUps: ["Where store idempotency keys?", "How long retain them?"],
      relatedPatternIds: ["rest-api-webhooks", "stateful-multi-call"],
    },
    {
      id: "artifact-storage",
      title: "Artifact storage for audio, transcripts, traces, evals",
      confidence: "industry-pattern",
      tags: ["storage", "artifacts"],
      beginner:
        "Every test call needs evidence so people can debug and sign off.",
      technical:
        "Store metadata in Postgres, large audio artifacts in S3/GCS, trace IDs in observability backend, and evaluator results as structured JSON with versioned rubric IDs.",
      interviewAnswer:
        "I would separate hot metadata from large artifacts: Postgres for runs/results, object storage for audio, and trace backend for span data. The dashboard joins by call_id and trace_id.",
      fdeAngle:
        "Compliance and QA teams care about replayable evidence, not only a pass/fail label.",
      followUps: ["How do you redact PHI?", "What retention policy would you support?"],
      relatedPatternIds: ["detailed-reports", "audit-siem"],
    },
    {
      id: "rate-limits",
      title: "Provider and tenant rate limits",
      confidence: "industry-pattern",
      tags: ["scale", "providers"],
      beginner:
        "External vendors and customer agents can only handle so much traffic.",
      technical:
        "Use token buckets per tenant/provider/model/region, circuit breakers, adaptive concurrency, and cost-aware scheduling.",
      interviewAnswer:
        "The system should protect both Hamming and the customer. I would enforce per-tenant concurrency and provider rate limits before scheduling call jobs.",
      fdeAngle:
        "This creates a clear conversation around what load test is safe and what will be representative.",
      followUps: ["How do you detect a provider outage?", "What happens when limits are hit?"],
      relatedPatternIds: ["load-concurrency"],
    },
    {
      id: "rest-api-design",
      title: "REST API for tests and results",
      confidence: "documented",
      tags: ["api", "developer"],
      beginner:
        "Customers can start tests and fetch results from code.",
      technical:
        "Core endpoints could include create run, get run status, list scenarios, create replay, fetch artifacts, receive webhook events, and CI/CD gate status.",
      interviewAnswer:
        "I would make the API resource-oriented: scenarios, suites, runs, calls, artifacts, eval results, and webhooks. The important property is stable IDs and clear lifecycle states.",
      fdeAngle:
        "API-first enables Basata-style programmatic generation and CI/CD gates for engineering buyers.",
      followUps: ["What status model would you expose?", "How do you handle pagination?"],
      relatedPatternIds: ["rest-api-webhooks", "config-driven-scenarios"],
      websiteRef: "REST APIs for everything",
    },
    {
      id: "webhook-lifecycle",
      title: "Webhook lifecycle",
      confidence: "documented",
      tags: ["api", "ci-cd"],
      beginner:
        "Hamming can notify a customer when a test run finishes or fails.",
      technical:
        "Webhook events should be signed, idempotent, retried with exponential backoff, and inspectable through an event log with delivery attempts.",
      interviewAnswer:
        "For CI/CD, webhooks have to be boring and reliable. I would sign events, include event IDs, retry safely, and expose delivery history.",
      fdeAngle:
        "This is exactly the thing platform engineers care about when they say 'webhooks that actually work'.",
      followUps: ["How do you secure webhooks?", "How do you debug delivery failures?"],
      relatedPatternIds: ["rest-api-webhooks", "cicd-gates"],
      websiteRef: "Webhooks that actually work",
    },
    {
      id: "livekit-pipecat",
      title: "LiveKit and Pipecat integration shape",
      confidence: "documented",
      tags: ["voice-stack", "integration"],
      beginner:
        "LiveKit and Pipecat are common realtime voice-agent frameworks.",
      technical:
        "A test system can join rooms as a participant, dial through SIP, or connect to a transport adapter. It must collect media, transcript, tool, and trace artifacts.",
      interviewAnswer:
        "For LiveKit/Pipecat, I would test through the native realtime path when fidelity matters, and through API/mocks for faster inner-loop tests.",
      fdeAngle:
        "Ask what path the customer's production traffic uses, then choose the highest-fidelity path that still produces value quickly.",
      followUps: ["How would room dispatch work?", "What are worker scaling risks?"],
      relatedPatternIds: ["agent-import", "sip-webrtc-fidelity"],
      websiteRef: "LiveKit / Pipecat - no SIP required",
    },
    {
      id: "cost-controls",
      title: "Cost controls for simulated calls",
      confidence: "industry-pattern",
      tags: ["cost", "scale"],
      beginner:
        "Running thousands of audio calls and evals can get expensive.",
      technical:
        "Use sampled eval under load, batch post-call scoring, shorter smoke suites in CI, quotas, artifact retention tiers, and caching where safe.",
      interviewAnswer:
        "I would separate correctness suites from stress suites. Not every load-test call needs a full expensive judge; sampled evaluation can detect systemic issues while controlling cost.",
      fdeAngle:
        "Cost controls make the business case easier because the customer can test frequently without runaway spend.",
      followUps: ["When is sampling unsafe?", "How do you price per scenario?"],
      relatedPatternIds: ["sampled-batch-eval", "load-concurrency"],
    },
    {
      id: "multi-tenant-isolation",
      title: "Multi-tenant isolation",
      confidence: "industry-pattern",
      tags: ["security", "enterprise"],
      beginner:
        "Different customers' data must never mix.",
      technical:
        "Every query and artifact path includes org_id/tenant_id; RLS, separate buckets/prefixes, encryption keys, audit logs, and optional single-tenant deployments reduce blast radius.",
      interviewAnswer:
        "I would design multi-tenancy with defense in depth: tenant IDs in every table, scoped object paths, strict authz at service boundaries, and audit logs for privileged access.",
      fdeAngle:
        "Healthcare and banking buyers will ask about this before they trust production call data to the platform.",
      followUps: ["How would you test tenant isolation?", "What changes in single-tenant?"],
      relatedPatternIds: ["single-tenant-kms", "rbac-isolation"],
    },
    {
      id: "failure-handling",
      title: "Failure handling taxonomy",
      confidence: "industry-pattern",
      tags: ["reliability", "debugging"],
      beginner:
        "Failures should be grouped so engineers know what to fix.",
      technical:
        "Classify transport, STT, LLM, tool, TTS, evaluator, customer API, and orchestration failures. Attach trace evidence and retryability.",
      interviewAnswer:
        "I would not show a generic 'failed' status. The run should tell you whether the failure is retryable, which layer owned it, and what evidence supports that classification.",
      fdeAngle:
        "Good taxonomy makes customer calls much more credible because you can say 'this was your scheduling API timeout', not 'AI failed'.",
      followUps: ["How do you avoid misclassification?", "What should be customer-visible?"],
      relatedPatternIds: ["observability-first", "trace-linked-evals"],
    },
  ],
};
