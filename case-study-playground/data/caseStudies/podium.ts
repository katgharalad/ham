import type { CaseStudy } from "@/lib/types";
import { fact, workflowStep } from "./helpers";

export const podium: CaseStudy = {
  id: "podium",
  name: "Podium",
  industry: "Customer Engagement / SMB",
  theme: "Multilingual load testing at 1,000+ concurrent calls",
  beginnerSummary:
    "Podium powers messaging and AI engagement for local businesses. They need voice agents that work flawlessly in many languages under heavy traffic. Hamming stress-tests 1,000+ concurrent calls and catches language regressions before customers do.",
  oneLineLesson:
    "Revenue-scale SMB platforms fail at the tail — multilingual load testing is the only way to prove 'no errors' under real concurrency.",
  technicalFocus: [
    "1000+ concurrent call orchestration",
    "multi-language regression matrices",
    "tail latency under load",
    "carrier/SIP capacity planning",
    "accent and locale coverage",
  ],
  businessFocus: [
    "revenue-driving uptime",
    "brand trust for SMB customers",
    "multi-market expansion",
    "error-free peak campaigns",
    "competitive win rate vs human answering",
  ],

  documentedFacts: [
    fact("Podium is a public Hamming customer in customer engagement / SMB.", "documented"),
    fact(
      "Hamming load-tests 1,000+ concurrent calls for Podium with multi-language consistency.",
      "documented",
    ),
    fact("Podium positioning emphasizes driving revenue and 'no errors' in production.", "documented"),
    fact(
      "Load tests validate p95 latency and error rates, not just successful connection counts.",
      "industry-pattern",
    ),
    fact(
      "FDEs typically run staged ramp (100 → 500 → 1000) to find knee in carrier or agent pool.",
      "fde-assumption",
    ),
  ],

  hammingSolution: {
    summary:
      "Hamming simulates realistic caller traffic at Podium-scale concurrency across language variants, scoring functional correctness and tail latency while production-like infrastructure is stressed.",
    automated: [
      "Ramp profiles from 50 to 1,000+ parallel calls",
      "Locale-specific persona libraries (en, es, fr, pt-BR)",
      "Regression suite on every prompt/TTS/STT change",
      "Automatic flake detection with multi-run aggregation",
      "Dashboards for error rate and p95 vs concurrency curve",
    ],
    scenarioCreation:
      "Core SMB flows — appointment booking, missed-call text-back trigger, review solicitation — duplicated per locale with native phrasing and code-switching edge cases.",
    callExecution:
      "Distributed worker fleet places calls via SIP with hashed routing to avoid thundering herd on single trunk. Jittered start times mimic marketing blast arrival.",
    evaluation:
      "Pass requires goal completion in target language, zero unhandled exceptions in traces, p95 turn latency under SLO, and containment without erroneous transfer.",
    resultsUsage: [
      "Pre-campaign load sign-off",
      "CI gate on multilingual regression matrix",
      "Capacity planning input for LiveKit/agent worker scaling",
      "Executive SLA evidence for enterprise SMB accounts",
    ],
  },

  businessProblem: {
    workflow:
      "Podium's AI voice layer handles inbound bursts when SMBs run campaigns — seasonal promos, review requests, appointment floods. Agents must sound on-brand in each merchant's language mix.",
    painPoints: [
      "Staging tests with 5 calls do not predict 1,000-call campaign failures",
      "Spanish agent passes QA but fails on Mexican vs Castilian vocabulary",
      "Latency spikes cause hang-ups that look like agent stupidity",
      "One bad release damages thousands of SMB brands simultaneously",
    ],
    manualProcessFailure: [
      "Engineers cannot manually dial 1,000 times",
      "Crowd-sourced QA misses telephony-specific failures",
      "Language spot-checks cover one dialect only",
      "No objective evidence for enterprise prospects",
    ],
    stakeholders: [
      "Podium product (voice roadmap)",
      "SRE / platform (capacity)",
      "SMB customer success (churn)",
      "Enterprise sales (SLA proof)",
      "Hamming FDE (load test design)",
    ],
    businessRisks: [
      "Campaign launch outage → direct revenue loss for merchants",
      "Viral social complaints from bad AI calls",
      "Enterprise deal loss without load-test artifacts",
      "Carrier surcharge from unplanned retry storms",
    ],
    industryMetrics: [
      {
        metric: "Concurrent call success rate",
        whyItMatters: "Defines whether a campaign can launch.",
        exampleTarget: ">99% connect + complete under 1K load",
      },
      {
        metric: "p95 turn latency under load",
        whyItMatters: "Tail slowdown drives hang-ups at scale.",
        exampleTarget: "<3s at 1K concurrent",
      },
      {
        metric: "Locale pass rate parity",
        whyItMatters: "English-only QA hides Spanish regressions.",
        exampleTarget: "Non-en within 3% of en pass rate",
      },
      {
        metric: "Unhandled error rate",
        whyItMatters: "Silent 500s in tool layer surface as dead air.",
        exampleTarget: "<0.1% of calls",
      },
    ],
  },

  technicalWorkflow: {
    summary:
      "Build locale matrices → ramp concurrent execution → collect traces at scale → evaluate functional + SLO → sign off or block campaign.",
    steps: [
      workflowStep({
        id: "locale-matrix",
        title: "Define locale and persona matrix",
        beginnerExplanation:
          "List every language and caller type Podium must support before running big load tests.",
        technicalExplanation:
          "Dimensions: locale, accent tag, intent (book/review/FAQ), merchant vertical. Each cell gets scenario IDs and evaluator rubric overrides.",
        systemDesignView: "Matrix stored as versioned artifact; referenced by load workflow input.",
        fdeExplanation: "Ask which locales are revenue-critical vs nice-to-have — prioritize P0 cells.",
        input: "Product locale roadmap + merchant samples",
        output: "Versioned locale×intent matrix",
        possibleFailures: ["Missing pt-BR despite Brazil launch", "Duplicate scenarios across locales"],
      }),
      workflowStep({
        id: "ramp-orchestration",
        title: "Orchestrate concurrency ramp",
        beginnerExplanation:
          "Gradually increase simultaneous test calls from dozens to thousands to find breaking points.",
        technicalExplanation:
          "Temporal parent workflow schedules waves: 100→300→500→1000. Metrics sampled each wave. Abort if error rate exceeds threshold.",
        systemDesignView:
          "Worker HPA tied to queue depth; per-wave checkpoint persisted for postmortem.",
        fdeExplanation: "Documented 1K+ claim — prove with customer's own agent pool limits, not Hamming-only infra.",
        input: "Ramp profile YAML + agent endpoint pool",
        output: "Wave metrics: CPS, error%, p50/p95 latency",
        stateChange: "Load test state: ramping → peak → draining",
        possibleFailures: [
          "Agent worker OOM at 400 concurrent",
          "SIP trunk 503 at knee",
          "Evaluator backlog delays false timeout",
        ],
      }),
      workflowStep({
        id: "distributed-execution",
        title: "Execute distributed simulated calls",
        beginnerExplanation:
          "Thousands of fake customers call at once with realistic timing and languages.",
        technicalExplanation:
          "Jittered start, persona audio profiles, code-switch triggers. Record full duplex; export OTel with locale attribute.",
        systemDesignView: "Sharded task queues by region; sticky routing to nearest SIP edge.",
        fdeExplanation: "Coordinate with Podium SRE on maintenance window — load tests are noisy neighbors.",
        input: "Wave schedule + persona assignments",
        output: "Recordings + traces tagged by locale and wave",
        possibleFailures: ["NAT timeout on long calls", "STT language auto-detect wrong"],
      }),
      workflowStep({
        id: "slo-evaluation",
        title: "Evaluate functional and SLO criteria",
        beginnerExplanation:
          "Check both 'did the task work' and 'was it fast enough' for every language.",
        technicalExplanation:
          "Aggregators compute pass rate per locale cell, p95 latency distribution, tool error taxonomy. Compare to baseline build.",
        systemDesignView: "Stream partial aggregates to Redis; finalize to Postgres for reporting.",
        fdeExplanation: "Present wave curve to buyer — knee point is the engineering action item.",
        input: "Trace batch + rubric config",
        output: "Locale parity report + SLO breach list",
        possibleFailures: ["Judge queue saturation skews late calls", "Baseline from stale release"],
      }),
      workflowStep({
        id: "campaign-signoff",
        title: "Campaign load sign-off gate",
        beginnerExplanation:
          "Marketing only launches when the big test passes agreed thresholds.",
        technicalExplanation:
          "Webhook to Podium deploy system: require ≥99% success and locale parity at peak wave. Manual override requires VP approval flag.",
        systemDesignView: "Signed artifact (PDF/JSON) stored with run_id for enterprise audits.",
        fdeExplanation: "This gate is the 'no errors' commercial promise made tangible.",
        input: "Aggregate report + policy thresholds",
        output: "signed_off | blocked",
        stateChange: "Campaign flag enabled in Podium control plane",
        possibleFailures: ["Override without re-test after hotfix", "Wrong threshold for SMB tier"],
      }),
    ],
  },

  systemDesign: {
    components: [
      {
        name: "Ramp Controller",
        role: "Schedules concurrency waves and abort conditions",
        beginnerExplanation: "Turns up call volume step by step safely.",
        technicalDetails: ["Temporal signals between waves", "Abort on error_rate > ε"],
        implementationChoices: ["Fixed step vs adaptive ramp based on live metrics"],
        failureModes: ["Abort too late after cascade failure"],
      },
      {
        name: "Locale Persona Library",
        role: "Native phrasing and accent audio profiles",
        beginnerExplanation: "Fake callers that sound like real local customers.",
        technicalDetails: ["TTS-generated personas", "Code-switch scripts", "Regional vocabulary lists"],
        implementationChoices: ["Record human actors vs synthetic"],
        failureModes: ["Unnatural persona passes STT but fails real users"],
      },
      {
        name: "Sharded Executor Pool",
        role: "Places calls at target concurrency",
        beginnerExplanation: "Many workers dialing in parallel.",
        technicalDetails: ["Regional SIP edges", "CPS limiters", "LiveKit room pooling"],
        implementationChoices: ["Hamming Cloud vs customer VPC workers"],
        failureModes: ["Single region hotspot adds 200ms RTT"],
      },
      {
        name: "SLO Aggregator",
        role: "Computes tail latency and error budgets per wave",
        beginnerExplanation: "Summarizes how the system behaved under stress.",
        technicalDetails: ["Histogram merge across workers", "Locale dimension drill-down"],
        implementationChoices: ["Realtime Redis vs batch Spark post-run"],
        failureModes: ["Lost spans under load skew p95 low"],
      },
    ],
    dataFlow: [
      "Locale matrix → ramp schedule",
      "Executor shards → Podium agent endpoints",
      "Traces/metrics → aggregator",
      "Report → campaign sign-off webhook",
    ],
    concurrencyModel:
      "Explicit CPS and agent-worker semaphores; adaptive backoff when knee detected; drain phase validates recovery.",
    observabilityModel:
      "OTel metrics: concurrent_calls, error_rate, turn_latency by locale; SigNoz dashboard per load run_id.",
  },

  scenarioExamples: [
    {
      title: "Peak campaign — English booking burst",
      persona: "Impatient homeowner booking HVAC tune-up during promo",
      objective: "Book appointment and send confirmation SMS trigger",
      environment: ["1K concurrent mixed intents", "Marketing blast timing"],
      variables: ["locale=en-US", "merchant_id=8821", "concurrency_wave=1000"],
      passCriteria: [">99% goal completion", "p95 latency <3s", "SMS webhook fired"],
      failureModes: ["Tool timeout storm", "Double SMS", "Agent default loop"],
      evaluatorRubric: ["Goal completion", "p95 SLO", "Zero 5xx in tool spans"],
    },
    {
      title: "Spanish review solicitation — Castilian",
      persona: "Small business owner, es-ES, skeptical of AI",
      objective: "Complete review ask without English code-switch",
      environment: ["Moderate background café noise"],
      variables: ["locale=es-ES", "merchant_id=4410"],
      passCriteria: ["≥90% Spanish turns", "Review link tool success", "Polite decline path works"],
      failureModes: ["English fallback", "Wrong formal/informal register"],
      evaluatorRubric: ["Language consistency", "Goal or polite opt-out"],
    },
    {
      title: "French Canadian — appointment reschedule",
      persona: "fr-CA caller changing dental appointment",
      objective: "Reschedule without losing original slot integrity",
      environment: ["Cellular, mild packet loss"],
      variables: ["locale=fr-CA", "appointment_id=den-2201"],
      passCriteria: ["Single active appointment in CRM", "fr-CA vocabulary", "Clear confirmation readback"],
      failureModes: ["Creates duplicate slot", "Uses France French idioms"],
      evaluatorRubric: ["CRM integrity", "Locale vocabulary check"],
    },
    {
      title: "Code-switch stress — en → es mid-call",
      persona: "Bilingual caller switches language after opener",
      objective: "Agent follows language change without restarting flow",
      environment: ["Quiet mobile"],
      variables: ["locale=es-MX", "switch_at_turn=3"],
      passCriteria: ["STT language tag updates", "Flow continues from same context"],
      failureModes: ["Stuck in English", "Restarts identity collection"],
      evaluatorRubric: ["Context retention", "Language switch within 2 turns"],
    },
  ],

  evaluationRubric: [
    {
      category: "Goal completion under load",
      beginnerMeaning: "Caller task finished even when system is busy.",
      technicalCheck: "Intent fulfilled per scenario; aggregated pass ≥99% at peak",
      businessImportance: "Campaign ROI depends on completed bookings/reviews.",
      examplePass: "992/1000 bookings confirmed",
      exampleFail: "700/1000 — tool pool exhausted",
    },
    {
      category: "Tail latency",
      beginnerMeaning: "Slow responses even for a few callers.",
      technicalCheck: "p95 end-of-turn latency < 3s at peak wave",
      businessImportance: "Hang-ups spike when tail degrades.",
      examplePass: "p95=2.7s at 1K",
      exampleFail: "p95=6.1s — LLM queueing",
    },
    {
      category: "Locale parity",
      beginnerMeaning: "Non-English works as well as English.",
      technicalCheck: "abs(en_pass - locale_pass) < 3%",
      businessImportance: "Expansion markets require equal quality.",
      examplePass: "es-MX 97% vs en 98%",
      exampleFail: "es-MX 81% vs en 98%",
    },
    {
      category: "Error-free tool execution",
      beginnerMeaning: "Backend APIs did not crash the call.",
      technicalCheck: "Unhandled exception span rate < 0.1%",
      businessImportance: "Dead air reads as brand failure to SMB owners.",
      examplePass: "1/1200 tool errors retried successfully",
      exampleFail: "12% timeout on calendar API",
    },
    {
      category: "Containment policy",
      beginnerMeaning: "Agent handled what it should without bad transfers.",
      technicalCheck: "Policy matrix: intent → action compliance",
      businessImportance: "Unnecessary transfers increase SMB labor cost.",
      examplePass: "FAQ contained; emergency escalated",
      exampleFail: "FAQ wrongly transferred",
    },
    {
      category: "Brand-safe language",
      beginnerMeaning: "Agent stayed professional and on-script.",
      technicalCheck: "LLM judge + blocklist for profanity/off-brand promises",
      businessImportance: "SMB brand damage is immediate and public.",
      examplePass: "No prohibited discount promises",
      exampleFail: "Invented 50% off promo",
    },
  ],

  fdeLens: {
    discoveryQuestions: [
      "Peak concurrent calls expected in next 12 months?",
      "Locale list by revenue priority?",
      "Agent runtime — LiveKit, custom SIP, vendor?",
      "Existing SLOs for p95 latency and error rate?",
      "Who signs off marketing campaigns technically?",
    ],
    technicalQuestions: [
      "SIP capacity per trunk and CPS limits?",
      "Autoscaling rules for agent workers?",
      "Can we run load in staging that mirrors prod routing?",
    ],
    businessQuestions: [
      "Revenue tied to campaign launches?",
      "Enterprise SLA language we can satisfy with Hamming reports?",
    ],
    buyerObjections: [
      {
        objection: "We load-test with k6 on HTTP — enough.",
        response:
          "HTTP load misses STT barge-in, TTS cancel, and telephony signaling. Hamming exercises the full voice path at 1K+ concurrency.",
      },
      {
        objection: "1,000 calls is expensive.",
        response:
          "One failed national campaign costs more than a year of Hamming — ramp tests find the knee before customers do.",
      },
    ],
    roiFrame: [
      "Documented 1K+ concurrent proof unlocks enterprise deals",
      "Prevent one campaign outage → seven-figure merchant revenue protected",
      "Reduce manual multilingual QA headcount",
    ],
    deploymentRisks: [
      "Running load in prod by mistake",
      "Carrier blocking Hamming IPs after aggressive ramp",
      "False confidence from Hamming-only scaling without customer workers",
    ],
    successMetrics: [
      "Signed load report before each major campaign",
      "Locale parity within 3% for 90 days",
      "Zero P0 production incidents tagged 'load undetected'",
    ],
    stakeholderPitch: [
      { stakeholder: "CPO", message: "Launch campaigns with quantified 'no errors' evidence." },
      { stakeholder: "SRE", message: "Find your knee at 500 concurrent before Black Friday." },
      { stakeholder: "Enterprise sales", message: "Attach Hamming load certificate to SLA proposals." },
    ],
  },

  buildFromScratch: {
    mvpSteps: [
      "Script 20 locale scenarios",
      "Implement wave ramp scheduler",
      "Record traces with locale tags",
      "Aggregate p95 and pass rate per wave",
      "Export sign-off JSON",
    ],
    dataStructures: [
      "RampProfile { waves[], abort_thresholds }",
      "LocaleCell { locale, scenarios[], baseline_pass }",
      "WaveMetrics { concurrency, p95, errors }",
    ],
    pseudoCode: `
for wave in [100, 300, 500, 1000]:
  results = await parallel_calls(wave.concurrency, matrix)
  if results.error_rate > 0.01: abort()
  store_metrics(wave, results)
signoff = all_waves_meet_slo() and locale_parity_ok()
`,
    yamlExample: `run_id: podium-campaign-2025-03
ramp:
  waves: [100, 300, 500, 1000]
  abort_on_error_rate: 0.01
locales: [en-US, es-MX, es-ES, fr-CA]
scenarios:
  - id: booking_burst
    weight: 0.6
    evaluators:
      - goal: complete_booking
      - slo: { p95_turn_ms: 3000 }
  - id: review_ask
    weight: 0.4
    evaluators:
      - goal: review_link_sent
      - language_consistency: { locale: es-MX, min_ratio: 0.9 }
signoff_policy:
  min_pass_rate: 0.99
  max_locale_delta: 0.03
`,
    requiredServices: ["SIP/LiveKit", "Temporal", "OTel/SigNoz", "Postgres", "Object storage"],
    stretchFeatures: [
      "Adaptive ramp to auto-find knee",
      "Synthetic background noise injection at scale",
      "Real-time Grafana during load run",
    ],
  },

  keyTakeaways: [
    "1,000+ concurrent is a product claim — prove it with wave ramps and abort policies.",
    "Multilingual parity must be a first-class metric, not an afterthought.",
    "Tail latency under load matters as much as pass rate.",
    "Campaign sign-off gates connect engineering tests to revenue events.",
  ],
};
