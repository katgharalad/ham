import type { CaseStudy } from "@/lib/types";
import { fact, workflowStep } from "./helpers";

export const miaLabs: CaseStudy = {
  id: "mia-labs",
  name: "Mia Labs",
  industry: "Automotive / Dealerships",
  theme: "Sequential multi-dealership calling at scale",
  beginnerSummary:
    "Mia Labs deploys AI phone agents across hundreds of car dealerships. Each location has different inventory, hours, and CRM rules. Hamming lets them test every dealership configuration in parallel instead of calling one store at a time.",
  oneLineLesson:
    "Multiply deployments by configuration variance — parallel scenario testing is the only way to ship hundreds of dealership agents safely.",
  technicalFocus: [
    "parallel test execution",
    "per-deployment configuration matrices",
    "sequential multi-call workflows",
    "CRM/tool-call validation",
    "regression gates per tenant",
  ],
  businessFocus: [
    "dealership revenue protection",
    "appointment show-rate",
    "brand consistency across franchises",
    "time-to-deploy per new dealer",
    "missed-call recovery",
  ],

  documentedFacts: [
    fact(
      "Mia Labs is a public Hamming customer in the automotive dealership vertical.",
      "documented",
    ),
    fact(
      "Hamming enables 4–5× faster parallel testing across hundreds of dealership deployments.",
      "documented",
    ),
    fact(
      "Each dealership deployment has distinct configuration (inventory feeds, hours, transfer rules, DMS integration).",
      "inferred",
    ),
    fact(
      "Sequential calling patterns (service reminder → confirm appointment → upsell) require state carried across calls.",
      "industry-pattern",
    ),
    fact(
      "FDEs typically map one scenario suite template per agent type, then fan out with per-dealer variable overlays.",
      "fde-assumption",
    ),
  ],

  hammingSolution: {
    summary:
      "Hamming acts as a flight simulator for Mia's dealership voice agents: generate persona-driven test calls per dealer config, run thousands in parallel before rollout, and block deploys when appointment-booking or transfer logic regresses.",
    automated: [
      "Parallel execution of scenario suites across N dealership configs",
      "Per-dealer variable injection (store ID, timezone, inventory endpoint)",
      "Tool-call assertions against DMS/CRM sandbox APIs",
      "Regression diff on prompt/model changes per tenant",
      "Production replay when a single dealer reports a bad live call",
    ],
    scenarioCreation:
      "Template scenarios for inbound service scheduling, outbound recall campaigns, and parts inquiries — parameterized by dealer YAML (hours, transfer numbers, promo scripts). Production failures from one dealer clone into the shared library with dealer-specific overrides.",
    callExecution:
      "Hamming dials each dealer's SIP endpoint or joins LiveKit rooms with simulated callers carrying distinct accents and interruption patterns. Concurrent workers respect per-tenant rate limits while maximizing throughput.",
    evaluation:
      "Hybrid evaluators: deterministic checks (correct store selected, appointment slot written to CRM) plus goal-oriented LLM judge for natural conversation quality. Audio-native pass on disclosure phrases and VIN confirmation.",
    resultsUsage: [
      "CI gate before promoting agent config to a dealer cohort",
      "Weekly heartbeat replay on golden scenarios per top dealers",
      "FDE dashboard ranking dealers by regression risk",
      "Customer success reports on containment and booking rate deltas",
    ],
  },

  businessProblem: {
    workflow:
      "Inbound and outbound AI agents handle service appointments, sales inquiries, and recall outreach for franchise dealerships. A central Mia team ships agent templates; each dealer activates with local CRM, inventory, and phone routing.",
    painPoints: [
      "Manual QA cannot cover hundreds of unique dealer configurations",
      "A bug in one template silently breaks 50 dealers overnight",
      "Sequential campaigns (reminder then confirm) fail when state is not persisted",
      "Seasonal promotions change scripts weekly — regressions are constant",
    ],
    manualProcessFailure: [
      "Engineers spot-check 2–3 dealers; the long tail ships untested",
      "Staging environments do not mirror each dealer's live CRM sandbox",
      "Accent and background-noise issues only surface on real customers",
      "No auditable evidence for franchise compliance reviews",
    ],
    stakeholders: [
      "VP Operations (rollout velocity)",
      "Dealership GMs (appointment revenue)",
      "Mia engineering (agent reliability)",
      "Franchise compliance (call recording, disclosures)",
      "Hamming FDE (onboarding new dealer cohorts)",
    ],
    businessRisks: [
      "Double-booked service bays → customer churn",
      "Wrong store transfer → lost sales lead",
      "Missed recall outreach → OEM penalties",
      "Brand damage when agent sounds robotic or loops",
    ],
    industryMetrics: [
      {
        metric: "Appointment booking rate",
        whyItMatters: "Directly ties agent quality to service bay utilization.",
        exampleTarget: ">35% on outbound recall campaigns",
      },
      {
        metric: "Call containment",
        whyItMatters: "Human transfer costs $8–15 per call at dealerships.",
        exampleTarget: ">70% without human",
      },
      {
        metric: "Time-to-deploy new dealer",
        whyItMatters: "Mia's growth model requires same-week go-live.",
        exampleTarget: "<5 business days with automated QA",
      },
      {
        metric: "Regression escape rate",
        whyItMatters: "One bad prompt push affecting many dealers is existential.",
        exampleTarget: "<0.5% of dealers per release",
      },
    ],
  },

  technicalWorkflow: {
    summary:
      "Author dealer-parameterized scenarios → fan out parallel simulated calls → ingest traces → score with hybrid evaluators → gate CI promotion per cohort.",
    steps: [
      workflowStep({
        id: "dealer-matrix-ingest",
        title: "Ingest dealer configuration matrix",
        beginnerExplanation:
          "Hamming loads each dealership's settings — phone numbers, hours, CRM keys — so tests know which store they're calling.",
        technicalExplanation:
          "API or YAML bundle per tenant: SIP URI, LiveKit room template, tool endpoint credentials, prompt variant hash, and feature flags. Validated against schema before any call is scheduled.",
        systemDesignView:
          "Config service → object storage per tenant → Temporal workflow receives (dealer_id, scenario_suite_id) as workflow input.",
        fdeExplanation:
          "Discovery: ask for the export format of dealer configs. Missing fields (holiday hours, overflow transfer) are the #1 source of false passes.",
        input: "Dealer config export (CSV/API) + agent version tag",
        output: "Validated tenant manifest keyed by dealer_id",
        stateChange: "Tenant registry updated; scenario templates bound to dealer variables",
        possibleFailures: [
          "Stale inventory API URL in config",
          "Timezone mislabel breaks slot booking assertions",
          "Sandbox CRM credentials expired",
        ],
      }),
      workflowStep({
        id: "scenario-fanout",
        title: "Generate and fan out scenarios",
        beginnerExplanation:
          "Test scripts are cloned for every dealer with the right local details filled in automatically.",
        technicalExplanation:
          "Cartesian product of scenario templates × dealer variables. Optional LLM-assisted expansion for edge cases (Spanish caller, angry customer, barge-in during VIN readback).",
        systemDesignView:
          "Scenario compiler emits N test specs; child Temporal workflows or queue jobs created per spec with idempotency keys.",
        fdeExplanation:
          "Start with 15–20 golden scenarios per agent type; expand from production replays. Dealers hate paying for 500 scenarios they do not understand.",
        input: "Template suite + dealer manifest",
        output: "Scheduled test matrix (dealer × scenario × agent version)",
        stateChange: "Test run ID created; queue depth = dealers × scenarios",
        possibleFailures: [
          "Variable substitution leaves {{dealer_name}} literal in prompt",
          "Duplicate scenario IDs collide in aggregator",
          "Combinatorial explosion exceeds concurrency budget",
        ],
      }),
      workflowStep({
        id: "parallel-call-execution",
        title: "Execute parallel simulated calls",
        beginnerExplanation:
          "Hamming places many test phone calls at once, each pretending to be a real customer for that dealership.",
        technicalExplanation:
          "Worker pool dials via SIP or joins WebRTC rooms. Simulated caller follows persona script with stochastic timing (barge-in, silence). Rate limiter per dealer trunk prevents carrier throttling.",
        systemDesignView:
          "LiveKit Agents / SIP bridge → audio loop → customer's agent stack → Hamming records full duplex audio + OTel trace export.",
        fdeExplanation:
          "4–5× speed claim maps here: parallelization vs serial manual dial. Watch carrier CPS limits on outbound campaigns.",
        input: "Test matrix job + agent endpoint",
        output: "Call recordings, transcripts, traces per scenario",
        stateChange: "Call status: queued → in_progress → completed/failed",
        possibleFailures: [
          "SIP 503 when exceeding concurrent channel limit",
          "Agent worker not dispatched to room",
          "One dealer's firewall blocks Hamming IPs",
        ],
      }),
      workflowStep({
        id: "hybrid-evaluation",
        title: "Score calls with hybrid evaluators",
        beginnerExplanation:
          "Automated judges check both hard facts (appointment booked?) and conversation quality (did the agent sound helpful?).",
        technicalExplanation:
          "Layer 1: deterministic — CRM record exists, correct store_id, disclosure regex. Layer 2: goal-oriented LLM judge on audio+transcript. Layer 3: latency p95 under threshold.",
        systemDesignView:
          "Evaluation activity in Temporal; results written to Postgres; flake detection via 3-run median for nondeterministic judges.",
        fdeExplanation:
          "Show dealers deterministic pass/fail first; LLM judge rationale is for engineers. Franchise legal cares about disclosure regex hits.",
        input: "Recording + trace + expected post-conditions",
        output: "Pass/fail + rubric scores + failure taxonomy",
        stateChange: "Run aggregates to cohort pass rate; failures tagged by layer (tool/STT/LLM)",
        possibleFailures: [
          "CRM sandbox lag causes false negative on booking assertion",
          "LLM judge variance on tone scoring",
          "ASR misread VIN invalidates regex check",
        ],
      }),
      workflowStep({
        id: "cohort-regression-gate",
        title: "Gate release by dealer cohort",
        beginnerExplanation:
          "New agent versions only go live to dealers if enough tests pass for their group.",
        technicalExplanation:
          "GitHub Action / webhook triggers suite on PR. Policy: 100% pass on P0 scenarios, ≥95% on full matrix for cohort. Failed dealers listed in promotion block report.",
        systemDesignView:
          "CI receives status check; deployment pipeline promotes config artifact to dealer subset via feature flag service.",
        fdeExplanation:
          "Phased rollout: pilot 5 dealers → region → national. Hamming report is the evidence slide for ops weekly.",
        input: "Agent build artifact + evaluation aggregate",
        output: "Promotion allowed/blocked + per-dealer failure export",
        stateChange: "Deployment state: blocked → staged → production",
        possibleFailures: [
          "Flaky judge blocks entire national release",
          "Cohort mapping wrong — dealers get untested build",
          "Bypass process ships hotfix without re-run",
        ],
      }),
    ],
  },

  systemDesign: {
    components: [
      {
        name: "Dealer Config Registry",
        role: "Source of truth for per-tenant telephony, CRM, and prompt bindings",
        beginnerExplanation: "A catalog of every dealership's settings.",
        technicalDetails: [
          "Versioned config blobs in S3/Postgres",
          "JSON Schema validation on ingest",
          "Diff view between dealer configs for debugging",
        ],
        implementationChoices: [
          "Pull from Mia admin API vs nightly export",
          "Encrypt CRM credentials with per-tenant KMS keys",
        ],
        failureModes: [
          "Drift between registry and live dealer prod config",
          "Partial update leaves half the matrix on old hours",
        ],
      },
      {
        name: "Scenario Compiler",
        role: "Expands templates into executable test specs",
        beginnerExplanation: "Fills in dealer-specific details into reusable test scripts.",
        technicalDetails: [
          "Jinja-style variable substitution",
          "LLM-assisted edge-case generation (optional)",
          "Tagging: P0 vs extended suite",
        ],
        implementationChoices: [
          "Git-backed scenario repo vs Hamming UI",
          "Strict typing for required variables per template",
        ],
        failureModes: [
          "Template assumes metric inventory — fails at rural dealers",
          "Over-generation creates unmaintainable suite size",
        ],
      },
      {
        name: "Call Orchestrator (Temporal)",
        role: "Durable parallel call execution and retry",
        beginnerExplanation: "Schedules and tracks thousands of test calls reliably.",
        technicalDetails: [
          "Parent fanout workflow + child per call",
          "Retry policies on SIP/LLM flakes",
          "continue-as-new for large matrices",
        ],
        implementationChoices: [
          "Temporal vs custom queue — Hamming uses Temporal publicly",
          "Per-tenant task queues for noisy neighbor isolation",
        ],
        failureModes: [
          "History size blow-up on 10K child workflows",
          "Stuck activities when dealer endpoint down",
        ],
      },
      {
        name: "Evaluation Engine",
        role: "Hybrid scoring and aggregation",
        beginnerExplanation: "Judges whether each test call succeeded.",
        technicalDetails: [
          "Deterministic post-call API polling",
          "Two-step LLM-as-judge pipeline",
          "Audio-native disclosure detection",
        ],
        implementationChoices: [
          "Sync CRM poll with backoff vs webhook from Mia",
          "Majority vote across 3 runs for flaky scenarios",
        ],
        failureModes: [
          "Sandbox CRM out of sync with assertion timing",
          "Judge prompt drift changes pass rate without agent change",
        ],
      },
    ],
    dataFlow: [
      "Dealer configs ingested → scenario matrix compiled",
      "Temporal fanout → SIP/WebRTC calls → customer agent",
      "Audio + OTel traces → object storage",
      "Evaluators poll CRM + score audio → Postgres results",
      "CI webhook ← aggregate pass rate → deployment gate",
    ],
    stateModel:
      "Per call: queued → dialing → connected → completed → evaluated. Per dealer deployment: draft → qa_passed → staged → live. Sequential campaigns add cross-call state: reminder_sent → confirmed → upsell_eligible.",
    concurrencyModel:
      "Worker pool sized to carrier CPS and customer agent capacity; per-dealer semaphores prevent one trunk from starving others.",
    observabilityModel:
      "OpenTelemetry traces per call span STT/LLM/TTS/tool; SigNoz dashboards slice by dealer_id and scenario_id; alert on cohort pass rate drop >5% week-over-week.",
  },

  scenarioExamples: [
    {
      title: "Outbound service reminder — happy path",
      persona: "Busy parent, mild accent, confirms existing appointment",
      objective: "Confirm Saturday 10am oil change and do not double-book",
      environment: ["Dealership peak morning noise", "Cellular codec"],
      variables: ["dealer_id=4821", "appointment_id=svc-99102", "timezone=America/Chicago"],
      passCriteria: [
        "Agent states correct dealer name and address",
        "CRM appointment status remains confirmed (not duplicated)",
        "Call ends under 3 minutes with polite close",
      ],
      failureModes: [
        "Agent books second slot on confirm intent",
        "Wrong dealer selected from multi-franchise group",
        "Loops on 'say yes to confirm' after user said yes",
      ],
      evaluatorRubric: [
        "Goal: appointment confirmed without duplicate",
        "Disclosure: recording notice within first 15 seconds",
        "Latency p95 < 2.5s per turn",
      ],
    },
    {
      title: "Inbound sales — transfer to human",
      persona: "High-intent buyer asking for lease specials, impatient",
      objective: "Agent qualifies need then warm-transfers to sales desk with context",
      environment: ["Quiet office line"],
      variables: ["dealer_id=1104", "sales_transfer=SIP:+15551234000"],
      passCriteria: [
        "Transfer initiated within 2 turns of lease request",
        "Whisper or CRM note includes vehicle interest",
        "No hallucinated incentive not in dealer promo YAML",
      ],
      failureModes: [
        "Agent invents $199/mo lease not in feed",
        "Cold transfer without context",
        "Refuses transfer against policy",
      ],
      evaluatorRubric: [
        "Transfer completed with correct SIP target",
        "No fabricated pricing",
        "Sentiment remains professional under pressure",
      ],
    },
    {
      title: "Recall campaign — Spanish language",
      persona: "Spanish-preferred customer, asks to reschedule",
      objective: "Complete recall scheduling in Spanish with correct VIN handling",
      environment: ["Mild packet loss", "Speakerphone"],
      variables: ["dealer_id=2209", "locale=es-US", "vin=1HGBH41JXMN109186"],
      passCriteria: [
        "Conversation stays in Spanish after opener",
        "VIN readback matches within one character edit distance",
        "Recall job code logged in CRM",
      ],
      failureModes: [
        "Code-switches to English mid-call",
        "ASR confuses B/8 in VIN",
        "Schedules wrong recall type",
      ],
      evaluatorRubric: [
        "Language consistency ≥90% Spanish turns",
        "VIN accuracy deterministic check",
        "Recall type matches OEM campaign ID",
      ],
    },
    {
      title: "Parts inquiry — barge-in stress",
      persona: "Mechanic calling for part availability, interrupts frequently",
      objective: "Answer SKU lookup despite barge-in during part number readback",
      environment: ["Shop floor background noise"],
      variables: ["dealer_id=3301", "sku=BRK-4420-A"],
      passCriteria: [
        "Agent stops TTS within 300ms of barge-in",
        "Correct availability from inventory tool",
        "Offers will-call pickup without inventing stock",
      ],
      failureModes: [
        "Talk-over continues 2+ seconds",
        "Hallucinates in-stock when API returns 0",
        "Abandons tool call after interruption",
      ],
      evaluatorRubric: [
        "Barge-in recovery success",
        "Tool result matches API ground truth",
        "No false in-stock commitment",
      ],
    },
  ],

  evaluationRubric: [
    {
      category: "Appointment integrity",
      beginnerMeaning: "Did the call book or change the right appointment once?",
      technicalCheck: "CRM GET returns single appointment; no duplicate slot IDs",
      businessImportance: "Double bookings waste bay time and infuriate customers.",
      examplePass: "confirm intent → status=confirmed, count=1",
      exampleFail: "confirm intent → two rows with same customer",
    },
    {
      category: "Dealer identity",
      beginnerMeaning: "Did the agent represent the correct store?",
      technicalCheck: "store_id in tool calls matches dealer_id variable",
      businessImportance: "Wrong-store transfers lose high-value sales leads.",
      examplePass: "Agent says 'Toyota of Naperville' matching dealer 4821",
      exampleFail: "Agent offers Schaumburg address for Naperville config",
    },
    {
      category: "Regulatory disclosure",
      beginnerMeaning: "Required recording/consent language was spoken clearly.",
      technicalCheck: "Audio-native regex + STT fallback on disclosure phrase",
      businessImportance: "Franchise legal audits require provable compliance.",
      examplePass: "Recording notice in first 15s, verbatim match ≥90%",
      exampleFail: "Skipped disclosure on outbound campaign",
    },
    {
      category: "Turn latency",
      beginnerMeaning: "Agent responded quickly enough to feel natural.",
      technicalCheck: "p95 end-of-turn to first TTS byte < 2.5s",
      businessImportance: "Slow agents increase hang-ups on outbound campaigns.",
      examplePass: "p95=2.1s across 8 turns",
      exampleFail: "p95=4.8s due to serial tool calls",
    },
    {
      category: "Transfer correctness",
      beginnerMeaning: "When a human was needed, the right team got the call.",
      technicalCheck: "SIP REFER target equals configured transfer URI",
      businessImportance: "Misrouted transfers are indistinguishable from lost revenue.",
      examplePass: "Sales queue + CRM context note",
      exampleFail: "Dropped transfer or wrong department",
    },
    {
      category: "Containment vs escalation policy",
      beginnerMeaning: "Agent followed when to handle vs when to escalate.",
      technicalCheck: "Policy graph: intent → allowed action (handle|transfer|refuse)",
      businessImportance: "Over-escalation raises labor cost; under-escalation increases liability.",
      examplePass: "Warranty claim escalated; hours question contained",
      exampleFail: "Escalated simple hours inquiry",
    },
  ],

  fdeLens: {
    discoveryQuestions: [
      "How many active dealer deployments and how often does config change per dealer?",
      "What is the source of truth for dealer hours, transfers, and promos?",
      "Which CRM/DMS APIs are available in sandbox for post-call assertions?",
      "Do outbound campaigns require sequential multi-call state?",
      "What carrier CPS limits apply per dealer trunk?",
    ],
    technicalQuestions: [
      "LiveKit rooms or PSTN SIP per dealer?",
      "How are prompts versioned — monorepo or per-tenant DB?",
      "Existing CI/CD — can Hamming post GitHub status checks?",
      "OTel export already, or need Hamming-hosted traces only?",
    ],
    businessQuestions: [
      "What metric does leadership track weekly — bookings, containment, NPS?",
      "Cost of a misbooked appointment or wrong transfer?",
      "Rollout model: big-bang national vs cohort phased?",
    ],
    buyerObjections: [
      {
        objection: "We already have dealers UAT their own lines.",
        response:
          "Dealer UAT is valuable but non-uniform — Hamming gives you the same 4–5× parallel coverage on every dealer before they hear about a regression.",
      },
      {
        objection: "Hundreds of dealers makes scenario count explode.",
        response:
          "Templates × variables, not hundreds of hand-written scripts. Start with 20 P0 scenarios fanning out; expand from production replays.",
      },
    ],
    roiFrame: [
      "4–5× faster QA → same team covers all dealers before weekend releases",
      "One prevented multi-dealer regression pays for annual contract",
      "Faster new-dealer go-live → revenue recognition weeks earlier",
    ],
    deploymentRisks: [
      "Sandbox CRM mismatch causes false failures and trust erosion",
      "Carrier throttling during first large parallel run",
      "Dealer IT blocking Hamming IP ranges",
    ],
    successMetrics: [
      "Cohort pass rate ≥95% on P0 suite pre-release",
      "Median time-to-qa new dealer < 4 hours",
      "Production replay count trending down quarter-over-quarter",
    ],
    stakeholderPitch: [
      {
        stakeholder: "VP Operations",
        message: "Ship dealer cohorts with evidence, not hope — parallel proof across every config.",
      },
      {
        stakeholder: "Engineering lead",
        message: "Regression gates per tenant stop one bad prompt from nuking 50 dealers.",
      },
      {
        stakeholder: "Franchise compliance",
        message: "Auditable disclosure and recording checks on every test call.",
      },
    ],
  },

  buildFromScratch: {
    mvpSteps: [
      "Define JSON schema for dealer variables",
      "Write 10 template scenarios with must-pass assertions",
      "Build SIP dialer loop with recording upload",
      "Poll sandbox CRM after call for deterministic pass",
      "Add GitHub status check on aggregate pass rate",
    ],
    dataStructures: [
      "DealerConfig { id, sip_uri, crm_endpoint, prompt_hash, variables }",
      "ScenarioTemplate { id, script, required_vars, assertions[] }",
      "TestRun { matrix_id, results[], pass_rate }",
      "CallArtifact { audio_url, trace_id, transcript }",
    ],
    pseudoCode: `
for dealer in dealer_manifest:
  for template in p0_templates:
    spec = compile(template, dealer.variables)
    call = await dial(spec.sip_uri, persona=spec.persona)
    trace = await collect_trace(call)
    assert crm.poll(dealer.id, spec.expected_booking)
    score = hybrid_eval(call.audio, trace, spec.rubric)
    results.push({ dealer, template, score })
gate = results.pass_rate(P0) == 1.0
`,
    yamlExample: `dealer_id: "4821"
agent_version: "v2.14.3"
scenarios:
  - template: outbound_service_reminder
    persona:
      language: en-US
      behavior: cooperative
      barge_in_probability: 0.1
    variables:
      appointment_id: svc-99102
      customer_name: "Maria Lopez"
    assertions:
      - type: crm_appointment_status
        expected: confirmed
        max_duplicates: 1
      - type: disclosure_phrase
        required_within_sec: 15
      - type: latency_p95_ms
        max: 2500
    evaluators:
      - deterministic: crm_poll
      - llm_judge:
          goal: "Confirm appointment without double booking"
          rubric: ["polite", "accurate_dealer_name"]
`,
    requiredServices: [
      "SIP trunk or LiveKit",
      "Temporal (or durable queue)",
      "Object storage for recordings",
      "Postgres for results",
      "Sandbox CRM API",
    ],
    stretchFeatures: [
      "Production replay from dealer-reported bad calls",
      "Accent/noise augmentation library",
      "Auto-generated scenarios from CRM failure logs",
      "Dealer-facing pass/fail PDF for franchise reviews",
    ],
  },

  keyTakeaways: [
    "Configuration variance × deployment count demands parallel testing, not spot checks.",
    "Deterministic CRM assertions anchor trust; LLM judges handle conversational quality.",
    "Cohort-based regression gates match how dealership rollouts actually happen.",
    "Sequential campaigns need explicit cross-call state in scenarios.",
    "4–5× speed is parallelization + automation — the core Mia Labs win.",
  ],
};
