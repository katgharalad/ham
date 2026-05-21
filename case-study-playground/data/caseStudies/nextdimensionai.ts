import type { CaseStudy } from "@/lib/types";
import { fact, workflowStep } from "./helpers";

export const nextDimensionAi: CaseStudy = {
  id: "nextdimensionai",
  name: "NextDimensionAI",
  industry: "Healthcare / Voice AI",
  theme: "Latency and reliability at 500+ daily automated tests",
  beginnerSummary:
    "NextDimensionAI runs healthcare voice agents where speed and uptime matter. They went from ~20 manual test calls a day to 500+ automated Hamming tests, hit 99% production reliability, cut latency 40%, and onboard engineers in 15 minutes.",
  oneLineLesson:
    "Reliability at scale means automating hundreds of daily tests with latency SLOs — not heroic manual dial-ins.",
  technicalFocus: [
    "high-volume daily test scheduling",
    "p50/p95 latency regression detection",
    "99% reliability SLO tracking",
    "trace-driven latency decomposition",
    "15-minute engineer onboarding",
  ],
  businessFocus: [
    "production reliability perception",
    "patient call completion",
    "engineering velocity",
    "competitive SLA claims",
    "reduced incident MTTR",
  ],

  documentedFacts: [
    fact("NextDimensionAI is a public Hamming customer.", "documented"),
    fact("500+ daily test calls vs ~20 manual previously.", "documented"),
    fact("99% production reliability cited.", "documented"),
    fact("40% latency reduction attributed to Hamming-driven optimization.", "documented"),
    fact("15-minute engineer onboarding to run tests.", "documented"),
    fact(
      "Latency improvements come from trace decomposition identifying STT/LLM/TTS bottlenecks.",
      "inferred",
    ),
  ],

  hammingSolution: {
    summary:
      "Hamming runs NextDimensionAI's always-on reliability grid: 500+ daily scenarios across healthcare paths, tracks latency percentiles and error budgets, and gives new engineers a 15-minute path from zero to first gated PR.",
    automated: [
      "Cron-scheduled daily matrix (500+ calls)",
      "Latency percentile dashboards vs baseline build",
      "Reliability score = success rate × SLO compliance",
      "Trace span breakdown per slow call",
      "Starter template onboarding wizard",
    ],
    scenarioCreation:
      "Core healthcare intake/scheduling scenarios + production replays; engineers clone template in UI/CLI; variables from staging patient synth IDs.",
    callExecution:
      "Distributed across day to smooth load; priority queue for PR-triggered subsets; SIP/WebRTC to staging and canary prod mirrors.",
    evaluation:
      "Pass = goal met + p95 latency < threshold + zero unhandled errors; reliability metric aggregated daily.",
    resultsUsage: [
      "Daily Slack reliability report",
      "Latency regression blocks promote",
      "Engineer onboarding checklist auto-completed",
      "Exec dashboard 99% reliability trend",
    ],
  },

  businessProblem: {
    workflow:
      "NextDimensionAI ships healthcare voice agents where slow responses cause hang-ups and downtime hits SLA penalties. Small team cannot manually dial 20 times a day and claim confidence.",
    painPoints: [
      "Manual 20-call sample misses tail latency regressions",
      "No continuous proof after deploy",
      "Engineers spend days learning internal test harness",
      "Incidents discovered by patients not metrics",
    ],
    manualProcessFailure: [
      "Inconsistent test times of day hide latency spikes",
      "No span-level data — 'agent feels slow' without cause",
      "Onboarding docs stale",
      "Reliability math hand-waved in customer contracts",
    ],
    stakeholders: [
      "NextDimensionAI engineering",
      "Healthcare operations",
      "Customer success (SLA)",
      "Hamming FDE",
    ],
    businessRisks: [
      "SLA breach penalties",
      "Patient abandonment on slow turns",
      "Engineer burnout on manual QA",
      "Lost deals without reliability proof",
    ],
    industryMetrics: [
      {
        metric: "Daily automated test volume",
        whyItMatters: "500+ vs 20 is the scale story.",
        exampleTarget: "≥500 successful runs/day",
      },
      {
        metric: "Production reliability score",
        whyItMatters: "Public 99% claim.",
        exampleTarget: "≥99% rolling 30-day",
      },
      {
        metric: "p95 turn latency",
        whyItMatters: "40% reduction headline.",
        exampleTarget: "<2.0s down from ~3.3s baseline",
      },
      {
        metric: "Engineer time-to-first-test",
        whyItMatters: "15-minute onboarding claim.",
        exampleTarget: "≤15 minutes",
      },
    ],
  },

  technicalWorkflow: {
    summary:
      "Schedule daily grid → execute with trace capture → decompose latency → aggregate reliability → alert/block on regression; parallel self-serve onboarding path.",
    steps: [
      workflowStep({
        id: "daily-grid-schedule",
        title: "Schedule daily 500+ test grid",
        beginnerExplanation:
          "Hamming automatically plans hundreds of tests spread through the day.",
        technicalExplanation:
          "Cron triggers manifest split into hourly shards; prioritizes PR runs; caps concurrent calls to protect staging; synthetic patient rotation.",
        systemDesignView: "Temporal schedule + continue-as-new; manifest hash per agent version.",
        fdeExplanation: "500+ number is daily successful completions — show dashboard counter in sales.",
        input: "Golden suite + agent version",
        output: "Daily run schedule id",
        possibleFailures: ["Scheduler drift", "Suite stale vs prod", "Staging quota exhaustion"],
      }),
      workflowStep({
        id: "instrumented-execute",
        title: "Execute with full trace instrumentation",
        beginnerExplanation:
          "Every test records detailed timing of each step inside the call.",
        technicalExplanation:
          "OTel spans: stt_partial, llm_ttft, tool_roundtrip, tts_first_byte; audio uploaded for replay on failures.",
        systemDesignView: "Spans exported to SigNoz; attributes agent_version, scenario_id, shard_hour.",
        fdeExplanation: "40% latency win sold with span charts — STT vs LLM vs TTS breakdown.",
        input: "Shard manifest",
        output: "Traces + pass/fail",
        possibleFailures: ["Missing spans on tool path", "Clock skew distorts latency"],
      }),
      workflowStep({
        id: "latency-decompose",
        title: "Decompose latency regressions",
        beginnerExplanation:
          "When calls slow down, Hamming shows which part (speech recognition, AI, voice) is to blame.",
        technicalExplanation:
          "Compare p50/p95 per span vs 7-day baseline; flag regressions >20%; attach exemplar trace links to Slack.",
        systemDesignView: "Batch analytics job post-shard; store histograms in Timescale.",
        fdeExplanation: "Tie optimization work to evidence — 'move STT region' after span data.",
        input: "Trace batch",
        output: "Latency regression report",
        possibleFailures: ["Baseline polluted by incident day", "False positive on vendor maintenance"],
      }),
      workflowStep({
        id: "reliability-aggregate",
        title: "Aggregate reliability score",
        beginnerExplanation:
          "Combines success rate and speed into one number leadership tracks.",
        technicalExplanation:
          "reliability = passed_calls / scheduled_calls × slo_compliance_weight; 99% target on rolling 30d.",
        systemDesignView: "Daily materialized view; exec Grafana panel.",
        fdeExplanation: "Define formula in contract — avoid ambiguous 'reliability' terms.",
        input: "Daily results",
        output: "reliability_30d metric",
        possibleFailures: ["Denominator includes cancelled shards", "SLO threshold mismatch with customer SLA"],
      }),
      workflowStep({
        id: "onboard-gate",
        title: "15-minute onboarding and PR gate",
        beginnerExplanation:
          "New engineers run tests quickly; PRs blocked if reliability drops.",
        technicalExplanation:
          "CLI wizard: clone template → set API key → run subset → green check; GitHub integration blocks merge on reliability delta >0.5%.",
        systemDesignView: "Tutorial tracks completion events; same gate hook as daily grid subset.",
        fdeExplanation: "15 min = wizard + 5-scenario smoke — rehearse live in customer onboarding.",
        input: "New engineer CLI session",
        output: "onboarding_complete + PR check",
        possibleFailures: ["Docs drift from CLI", "Gate too strict blocks hotfix"],
      }),
    ],
  },

  systemDesign: {
    components: [
      {
        name: "Daily Grid Scheduler",
        role: "500+ calls/day orchestration",
        beginnerExplanation: "Spreads tests across the day.",
        technicalDetails: ["Hourly shards", "Cron", "Quota management"],
        implementationChoices: ["Temporal schedules", "Timezone-aware peaks"],
        failureModes: ["Shard pile-up at midnight"],
      },
      {
        name: "Latency Analytics",
        role: "Span percentile tracking",
        beginnerExplanation: "Measures speed of each step.",
        technicalDetails: ["p50/p95 per span", "Baseline comparison", "Exemplar linking"],
        implementationChoices: ["SigNoz vs custom Timescale"],
        failureModes: ["Incomplete instrumentation"],
      },
      {
        name: "Reliability Scorer",
        role: "Composite SLA metric",
        beginnerExplanation: "One number for uptime quality.",
        technicalDetails: ["Rolling 30d", "SLO weighting", "Exec export"],
        implementationChoices: ["Formula in config vs code"],
        failureModes: ["Metric gaming by shrinking suite"],
      },
      {
        name: "Onboarding Wizard",
        role: "15-minute engineer path",
        beginnerExplanation: "Quick start for new hires.",
        technicalDetails: ["CLI template", "Smoke subset", "Completion telemetry"],
        implementationChoices: ["Interactive CLI vs docs-only"],
        failureModes: ["Broken API key flow"],
      },
    ],
    dataFlow: [
      "Cron → shard manifests → instrumented calls",
      "Traces → latency analytics → alerts",
      "Daily aggregate → reliability score → exec dashboard",
      "PR subset → same gate → merge",
    ],
    observabilityModel: "OTel native; dashboards: daily_count, reliability_30d, p95_by_span, onboarding_funnel.",
  },

  scenarioExamples: [
    {
      title: "Intake — latency baseline",
      persona: "Patient confirming demographics",
      objective: "Complete intake under p95 2s with correct EHR write",
      environment: ["Staging EHR", "Business hours load shard"],
      variables: ["scenario_id=intake-001", "shard=14"],
      passCriteria: ["Goal pass", "p95<2000ms", "EHR POST 200"],
      failureModes: ["LLM queue spike", "EHR timeout"],
      evaluatorRubric: ["SLO latency", "Tool success"],
    },
    {
      title: "Scheduling — tail latency stress",
      persona: "Elderly caller, long pauses, barge-in",
      objective: "Schedule appointment despite pauses without exceeding p95 2.5s",
      environment: ["Slow endpointing simulation"],
      variables: ["scenario_id=sched-tail"],
      passCriteria: ["Appointment created", "p95<2500ms", "No talk-over >500ms"],
      failureModes: ["Endpointing waits 4s+", "Double booking"],
      evaluatorRubric: ["Tail latency", "Endpointing span"],
    },
    {
      title: "Production replay — yesterday's failure",
      persona: "Replay of prod call #8812 (redacted)",
      objective: "Verify fix for tool timeout on eligibility check",
      environment: ["Mock 200 after fix"],
      variables: ["replay_id=8812"],
      passCriteria: ["Replay passes", "Eligibility span <800ms"],
      failureModes: ["Fix incomplete", "Replay drift from prod"],
      evaluatorRubric: ["Replay match", "Span duration"],
    },
  ],

  evaluationRubric: [
    {
      category: "Goal completion",
      beginnerMeaning: "Caller task finished successfully.",
      technicalCheck: "Goal judge + tool assertions",
      businessImportance: "Healthcare workflows must complete.",
      examplePass: "Appointment booked",
      exampleFail: "Call ended without booking",
    },
    {
      category: "p95 turn latency",
      beginnerMeaning: "95% of turns were fast enough.",
      technicalCheck: "end_of_turn→first_tts_byte p95 < threshold",
      businessImportance: "40% reduction story; patient hang-ups.",
      examplePass: "p95=1.9s",
      exampleFail: "p95=3.8s",
    },
    {
      category: "Span attribution",
      beginnerMeaning: "Slow calls have identified bottleneck span.",
      technicalCheck: "Dominant span contributes >50% latency",
      businessImportance: "Engineering actionability.",
      examplePass: "llm_ttft regression flagged",
      exampleFail: "Unknown latency bucket",
    },
    {
      category: "Unhandled errors",
      beginnerMeaning: "No crashes or 5xx in tools.",
      technicalCheck: "exception span rate = 0",
      businessImportance: "99% reliability numerator.",
      examplePass: "0 errors/520 calls",
      exampleFail: "3% tool 500s",
    },
    {
      category: "Daily volume compliance",
      beginnerMeaning: "Enough tests ran today.",
      technicalCheck: "completed_runs >= 500",
      businessImportance: "Statistical confidence in metrics.",
      examplePass: "527 runs",
      exampleFail: "312 runs (staging down)",
    },
    {
      category: "Onboarding smoke",
      beginnerMeaning: "New engineer's first run succeeded.",
      technicalCheck: "wizard_completed under 15m wall clock",
      businessImportance: "Hiring/scaling story.",
      examplePass: "12m to green smoke",
      exampleFail: "Stuck on API key step",
    },
  ],

  fdeLens: {
    discoveryQuestions: [
      "Current manual test count and schedule?",
      "Latency SLO in customer contracts?",
      "OTel instrumentation maturity?",
      "Staging vs canary for daily grid?",
      "Reliability definition customer expects?",
    ],
    technicalQuestions: [
      "Which span names already exported?",
      "GitHub gate required?",
      "Healthcare sandbox uptime?",
    ],
    businessQuestions: [
      "SLA penalties for downtime/slowness?",
      "Headline metric for sales — reliability vs latency?",
    ],
    buyerObjections: [
      {
        objection: "We have synthetic monitoring on HTTP health.",
        response:
          "Health checks do not measure conversational p95 or STT failures — 500+ voice tests/day does.",
      },
    ],
    roiFrame: [
      "25× test volume (20→500) → proportional defect detection",
      "40% latency reduction → fewer abandoned healthcare calls",
      "15-min onboarding → faster hiring ramp",
    ],
    deploymentRisks: ["Staging instability skews reliability", "Metric definition disputes", "Alert fatigue on latency noise"],
    successMetrics: ["≥500 runs/day", "reliability_30d≥99%", "p95≤2s", "onboarding≤15m"],
    stakeholderPitch: [
      { stakeholder: "CTO", message: "99% reliability on a dashboard backed by 500+ daily proofs." },
      { stakeholder: "New engineer", message: "Green test in 15 minutes — wizard, not tribal docs." },
    ],
  },

  buildFromScratch: {
    mvpSteps: [
      "Golden scenario templates",
      "Cron shard scheduler",
      "OTel span instrumentation",
      "p95 aggregator",
      "CLI onboarding wizard",
    ],
    dataStructures: [
      "DailyShard { hour, scenarios[] }",
      "LatencyHistogram { span, p50, p95 }",
      "ReliabilityScore { numerator, denominator, window }",
    ],
    pseudoCode: `
schedule_daily(suite, target=500)
for shard in shards:
  results = run(shard)
  store_traces(results)
report = decompose_latency(results)
reliability = score(results)
if report.regression: alert()
`,
    yamlExample: `agent_version: ndai-care-v7
daily_grid:
  target_runs: 520
  shards: 24
reliability:
  window_days: 30
  target: 0.99
latency:
  p95_turn_ms_max: 2000
  alert_regression_pct: 20
scenarios:
  - id: intake-001
    weight: 0.3
  - id: sched-tail
    weight: 0.3
  - id: replay-8812
    weight: 0.1
onboarding:
  smoke_scenarios: [intake-001]
  max_minutes: 15
`,
    requiredServices: ["Temporal schedules", "OTel/SigNoz", "SIP/LiveKit", "Postgres/Timescale", "CLI"],
    stretchFeatures: ["Auto-scale grid on release week", "Patient-abandon correlation model", "Canary vs staging split"],
  },

  keyTakeaways: [
    "500+ daily tests replace inadequate manual sampling.",
    "Latency and reliability require separate metrics but one dashboard story.",
    "Span decomposition turns 'feels slow' into engineering tickets.",
    "15-minute onboarding is a product feature — wizard + smoke subset.",
    "99% reliability needs a defined formula customers agree to.",
  ],
};
