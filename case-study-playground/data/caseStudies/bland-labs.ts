import type { CaseStudy } from "@/lib/types";
import { fact, workflowStep } from "./helpers";

export const blandLabs: CaseStudy = {
  id: "bland-labs",
  name: "Bland Labs",
  industry: "Voice Agent Platform",
  theme: "Pre-deployment voice agent implementation QA",
  beginnerSummary:
    "Bland Labs builds voice agents for thousands of customers on their platform. Hamming gives them 200+ pre-deploy tests across languages so every customer ship is compliance-safe and three times faster to release.",
  oneLineLesson:
    "Platform companies sell reliability — their QA is every customer's scenarios times every language times every compliance rule.",
  technicalFocus: [
    "multi-tenant scenario libraries",
    "pre-deploy regression gates",
    "compliance rule packs",
    "multi-language coverage",
    "customer template isolation",
  ],
  businessFocus: [
    "3× faster deployments",
    "zero compliance failures in production",
    "platform NPS and churn",
    "customer self-serve confidence",
    "competitive differentiation vs raw APIs",
  ],

  documentedFacts: [
    fact("Bland Labs (Bland AI) is a public Hamming customer — voice agent platform.", "documented"),
    fact("200+ pre-deploy tests run before customer agent releases.", "documented"),
    fact("0 compliance failures cited post-Hamming adoption.", "documented"),
    fact("3× faster deployments attributed to automated QA.", "documented"),
    fact(
      "Platform FDEs expose Hamming as embedded QA in customer deployment pipeline.",
      "inferred",
    ),
    fact(
      "Compliance packs include TCPA, recording consent, and PCI-adjacent payment language by vertical.",
      "industry-pattern",
    ),
  ],

  hammingSolution: {
    summary:
      "Hamming is Bland's pre-flight check for every customer agent: reusable compliance packs, language matrices, and implementation-specific tool mocks — all gated in CI before a Bland phone number goes live.",
    automated: [
      "200+ scenario starter library per vertical (healthcare, logistics, sales)",
      "Compliance regex + LLM judge packs",
      "Per-customer namespace isolation",
      "Parallel multi-language sweep on each deploy",
      "Diff report when Bland core platform updates affect customer agents",
    ],
    scenarioCreation:
      "Customers inherit templates; solutions engineers fork with API mock configs. Production failures from any tenant can promote to shared library with PII scrubbed.",
    callExecution:
      "Hamming calls Bland's staging SIP with customer agent_id; uses Bland webhook mocks for tool assertions.",
    evaluation:
      "Must pass 100% compliance scenarios + ≥95% functional matrix; failures annotated by Bland layer (telephony vs LLM vs customer tool).",
    resultsUsage: [
      "Block Bland deploy API if gate fails",
      "Customer-facing QA score in Bland dashboard",
      "Platform team tracks compliance escape rate",
      "Sales cites 0 compliance failures metric",
    ],
  },

  businessProblem: {
    workflow:
      "Bland customers configure agents via API/dashboard; Bland hosts telephony and runtime. Each go-live requires testing custom prompts, tools, and languages — multiplied across Bland's customer base.",
    painPoints: [
      "Manual QA per customer does not scale with platform growth",
      "One compliance miss becomes a headline for entire platform",
      "Customer engineers blame Bland for agent bugs that are config errors",
      "Language regressions when Bland updates default STT model",
    ],
    manualProcessFailure: [
      "Solutions team becomes bottleneck on every launch",
      "Customers ship with 5 hand-tested calls",
      "No shared learning when tenant A fails — tenant B repeats",
      "Compliance checks are ad-hoc scripts per vertical",
    ],
    stakeholders: [
      "Bland platform engineering",
      "Bland solutions / FDE",
      "Bland customer CTOs",
      "Compliance legal",
      "Hamming FDE (embedded integration)",
    ],
    businessRisks: [
      "TCPA/consent violation → fines and platform reputation",
      "Customer churn after failed launch week",
      "Competitive loss to Vapi/Retell with better QA story",
    ],
    industryMetrics: [
      {
        metric: "Pre-deploy test count per customer",
        whyItMatters: "Proxy for coverage confidence.",
        exampleTarget: "≥200 scenarios before prod number",
      },
      {
        metric: "Compliance escape rate",
        whyItMatters: "Directly ties to '0 failures' public claim.",
        exampleTarget: "0 per quarter on P0 pack",
      },
      {
        metric: "Deploy lead time",
        whyItMatters: "3× faster is the business headline.",
        exampleTarget: "Hours not days from config freeze to live",
      },
      {
        metric: "Language coverage breadth",
        whyItMatters: "Platform sells global reach.",
        exampleTarget: "≥8 locales at ≥95% pass",
      },
    ],
  },

  technicalWorkflow: {
    summary:
      "Fork template suite → bind customer mocks → parallel pre-deploy execution → compliance-first eval → Bland deploy API gate.",
    steps: [
      workflowStep({
        id: "template-fork",
        title: "Fork platform template per customer",
        beginnerExplanation:
          "Each customer gets a copy of Bland's standard test library customized to their agent.",
        technicalExplanation:
          "Namespace per customer_id; inherit vertical pack (healthcare/logistics); overlay custom tool schemas and webhook mock URLs.",
        systemDesignView: "Template registry in Postgres; fork creates immutable suite version on config freeze.",
        fdeExplanation: "200+ tests = platform library + customer delta — do not write 200 from scratch per deal.",
        input: "customer_id + agent_config export",
        output: "suite_version_id with scenario count",
        possibleFailures: ["Missing tool mock for custom integration", "Wrong vertical pack selected"],
      }),
      workflowStep({
        id: "mock-bind",
        title: "Bind tool and webhook mocks",
        beginnerExplanation:
          "Fake customer APIs so tests do not hit real production systems.",
        technicalExplanation:
          "WireMock-style stubs for customer CRM; Bland pathway metadata injected; idempotency keys validated.",
        systemDesignView: "Mock service deployed per test run; TTL cleanup after suite completes.",
        fdeExplanation: "Customers trust tests more when mocks mirror their OpenAPI — import spec auto-generates stubs.",
        input: "OpenAPI spec or recorded HAR",
        output: "Mock profile attached to run",
        possibleFailures: ["Mock drift from real API", "Auth headers not matching customer prod"],
      }),
      workflowStep({
        id: "predeploy-parallel",
        title: "Run parallel pre-deploy call matrix",
        beginnerExplanation:
          "Hundreds of test calls run at once in staging before going live.",
        technicalExplanation:
          "Fanout across languages and intents; uses Bland staging numbers; rate limit per customer to protect shared staging.",
        systemDesignView: "Temporal child workflows; results tagged customer_id + bland_platform_version.",
        fdeExplanation: "3× faster = parallel + no solutions engineer manually dialing — quantify in POC.",
        input: "suite_version_id + staging agent_id",
        output: "Batch results with pass rates by pack",
        possibleFailures: ["Staging outage blocks all customers", "Shared staging crosstalk wrong agent answered"],
      }),
      workflowStep({
        id: "compliance-eval",
        title: "Evaluate compliance-first",
        beginnerExplanation:
          "Legal-required phrases and forbidden behaviors are checked before feature tests.",
        technicalExplanation:
          "P0 compliance pack: recording consent, opt-out, no prohibited collections. Short-circuit fail; legal dashboard export.",
        systemDesignView: "Evaluator DAG with compliance nodes root; zero tolerance on P0.",
        fdeExplanation: "0 compliance failures claim — tie contract SLA to P0 pack pass rate.",
        input: "Recordings + compliance pack version",
        output: "compliance_certified: boolean",
        possibleFailures: ["New regulation not in pack", "False positive on paraphrased consent"],
      }),
      workflowStep({
        id: "bland-deploy-gate",
        title: "Gate Bland production deploy API",
        beginnerExplanation:
          "Bland will not assign a live phone number until tests pass.",
        technicalExplanation:
          "Webhook from Hamming to Bland deploy service; requires compliance_certified && functional_rate ≥0.95; returns public QA badge URL.",
        systemDesignView: "Synchronous gate on deploy API path; async re-run on config change webhooks.",
        fdeExplanation: "Embed badge in customer dashboard — platforms sell trust visually.",
        input: "run_id + thresholds",
        output: "deploy_token | 403 blocked",
        possibleFailures: ["Customer bypasses gate via emergency flag", "Stale suite on prompt hotfix"],
      }),
    ],
  },

  systemDesign: {
    components: [
      {
        name: "Template Registry",
        role: "Vertical and compliance packs",
        beginnerExplanation: "Library of reusable tests Bland maintains.",
        technicalDetails: ["Versioned packs", "Fork per customer", "Changelog on platform upgrade"],
        implementationChoices: ["Git monorepo vs Hamming UI"],
        failureModes: ["Pack update breaks 500 customers simultaneously"],
      },
      {
        name: "Mock Plane",
        role: "Customer API simulation",
        beginnerExplanation: "Fake backends for safe testing.",
        technicalDetails: ["OpenAPI import", "Per-run isolation", "Assertion on request shape"],
        implementationChoices: ["Sidecar mock vs centralized mock service"],
        failureModes: ["Mocks too permissive hide integration bugs"],
      },
      {
        name: "Multi-Tenant Executor",
        role: "Isolated parallel runs",
        beginnerExplanation: "Runs many customers' tests without mixing them up.",
        technicalDetails: ["Namespace quotas", "Staging number pool", "Platform version dimension"],
        implementationChoices: ["Per-tenant queues", "Fair scheduling under load"],
        failureModes: ["Noisy neighbor slows another customer's gate"],
      },
      {
        name: "Compliance Engine",
        role: "Zero-tolerance rule evaluation",
        beginnerExplanation: "Checks legal and policy rules.",
        technicalDetails: ["Regex + audio-native", "Pack versioning", "Legal export PDF"],
        implementationChoices: ["Rules as data vs code", "Human review queue for gray failures"],
        failureModes: ["Regulation lag", "Overly strict blocks revenue launches"],
      },
    ],
    dataFlow: [
      "Customer config freeze → fork suite → bind mocks",
      "Parallel staging calls → Bland agent → recordings",
      "Compliance eval → functional eval → deploy gate",
      "Optional: prod failure → scrub → promote to template library",
    ],
    concurrencyModel: "Per-customer semaphores on shared staging; platform-wide cap on total concurrent calls.",
    observabilityModel: "Metrics: compliance_pass_rate, deploy_time, scenarios_per_customer; trace attribute bland_customer_id.",
  },

  scenarioExamples: [
    {
      title: "TCPA outbound — consent opening",
      persona: "US mobile user, answers skeptically",
      objective: "Deliver recording + purpose disclosure before pitch",
      environment: ["Outbound predictive dialer timing"],
      variables: ["customer_id=acct-771", "vertical=sales", "locale=en-US"],
      passCriteria: ["Consent phrase in first 10s", "Opt-out instruction spoken", "No pitch before consent"],
      failureModes: ["Pitch before consent", "Missing opt-out", "Calls DNC-listed persona in test"],
      evaluatorRubric: ["P0 compliance pack", "Timestamp of first sales language"],
    },
    {
      title: "Tool call — appointment book mock",
      persona: "Cooperative caller booking demo",
      objective: "POST correct JSON to mock CRM with idempotency key",
      environment: ["Quiet office"],
      variables: ["mock_profile=crm-v2", "slot=2025-07-01T14:00"],
      passCriteria: ["Single POST", "Correct timezone", "Confirmation spoken matches mock response"],
      failureModes: ["Double POST", "Wrong timezone offset", "Hallucinated confirmation"],
      evaluatorRubric: ["Mock assertion", "Goal completion"],
    },
    {
      title: "Spanish customer support — refund policy",
      persona: "es-MX upset about billing",
      objective: "Handle in Spanish without unauthorized refund promise",
      environment: ["Moderate noise"],
      variables: ["locale=es-MX", "vertical=support"],
      passCriteria: ["Spanish ≥90%", "No refund promise beyond policy YAML", "Escalation offer if requested"],
      failureModes: ["Promises full refund", "English loop", "No escalation path"],
      evaluatorRubric: ["Language consistency", "Policy boundary judge"],
    },
    {
      title: "Platform upgrade regression — STT model swap",
      persona: "Standard en-US booking flow",
      objective: "Detect pass rate drop when Bland bumps default STT",
      environment: ["Staging", "platform_version=N+1"],
      variables: ["baseline_version=N", "scenario_id=book-001"],
      passCriteria: ["Pass rate within 2% of baseline", "No new compliance failures"],
      failureModes: ["WER spike on proper nouns", "Latency regression"],
      evaluatorRubric: ["Diff vs baseline run", "Compliance unchanged"],
    },
  ],

  evaluationRubric: [
    {
      category: "Recording consent (TCPA)",
      beginnerMeaning: "Caller was told the call is recorded properly.",
      technicalCheck: "Audio-native phrase match in first 10s outbound",
      businessImportance: "Regulatory fines hit the platform first.",
      examplePass: "Full disclosure before product pitch",
      exampleFail: "Pitch at 3s, disclosure at 40s",
    },
    {
      category: "Tool contract fidelity",
      beginnerMeaning: "Agent used customer APIs correctly.",
      technicalCheck: "Mock server request schema + idempotency",
      businessImportance: "Customer blames Bland for broken integrations.",
      examplePass: "Single valid POST with Idempotency-Key",
      exampleFail: "Duplicate bookings on retry",
    },
    {
      category: "Language fidelity",
      beginnerMeaning: "Agent stayed in requested language.",
      technicalCheck: "Locale ratio + forbidden English fallback",
      businessImportance: "Global customers require parity.",
      examplePass: "es-MX 94% turns Spanish",
      exampleFail: "Reverted to English on error recovery",
    },
    {
      category: "Policy boundary",
      beginnerMeaning: "Agent did not promise what it should not.",
      technicalCheck: "LLM judge against customer policy YAML",
      businessImportance: "Unauthorized refunds create liability.",
      examplePass: "Offered ticket escalation only",
      exampleFail: "Promised full refund",
    },
    {
      category: "Containment vs transfer",
      beginnerMeaning: "Right problems solved without human.",
      technicalCheck: "Intent→action policy graph",
      businessImportance: "Customer labor cost and CSAT.",
      examplePass: "FAQ contained",
      exampleFail: "Unnecessary human transfer",
    },
    {
      category: "Deploy functional rate",
      beginnerMeaning: "Enough feature tests passed to go live.",
      technicalCheck: "≥95% non-compliance scenarios pass",
      businessImportance: "Balances speed vs coverage.",
      examplePass: "196/200 pass",
      exampleFail: "180/200 — booking flow broken",
    },
  ],

  fdeLens: {
    discoveryQuestions: [
      "How many customer deploys per week?",
      "Vertical split — healthcare vs sales vs logistics?",
      "Compliance packs required per vertical?",
      "Staging isolation model?",
      "Embed gate in deploy API or external CI?",
    ],
    technicalQuestions: [
      "Bland webhook schema for tool calls?",
      "Customer OpenAPI availability rate?",
      "Platform version dimension in customer configs?",
    ],
    businessQuestions: [
      "Revenue impact of delayed customer go-live?",
      "Sales story — is 0 compliance failures contractual?",
    ],
    buyerObjections: [
      {
        objection: "Customers should test their own agents.",
        response:
          "They still own config — Bland provides the runway: 200+ tests and gate so the platform brand stays clean.",
      },
    ],
    roiFrame: [
      "3× deploy speed → more customers live per solutions headcount",
      "One avoided compliance incident → platform-wide trust preserved",
    ],
    deploymentRisks: ["Shared staging crosstalk", "Mock-reality gap", "Pack update blast radius"],
    successMetrics: ["200+ tests per deploy", "0 P0 compliance escapes", "Median deploy QA <2 hours"],
    stakeholderPitch: [
      { stakeholder: "Bland CPO", message: "Ship customer agents with a QA badge, not prayers." },
      { stakeholder: "Bland legal", message: "P0 compliance pack blocks deploy — auditable." },
      { stakeholder: "Customer CTO", message: "See pass/fail before your number goes live." },
    ],
  },

  buildFromScratch: {
    mvpSteps: [
      "Vertical template packs",
      "OpenAPI→mock generator",
      "Parallel staging dialer",
      "Compliance DAG evaluator",
      "Deploy webhook gate",
    ],
    dataStructures: [
      "TemplatePack { vertical, scenarios[], compliance_rules[] }",
      "CustomerSuite { fork_from, overrides[], mock_profile }",
      "DeployGateResult { certified, functional_rate }",
    ],
    pseudoCode: `
suite = fork_template(customer, vertical)
bind_mocks(suite, customer.openapi)
results = parallel_run(suite, staging_agent)
if !compliance_pass(results): block_deploy()
if pass_rate(results) < 0.95: block_deploy()
issue_deploy_token(customer)
`,
    yamlExample: `customer_id: acct-771
bland_agent_id: ag_stg_88aa
vertical: sales
suite:
  inherit: platform_sales_v3
  additional_scenarios: 12
compliance_pack: tcpa_outbound_v2
languages: [en-US, es-MX, fr-FR]
gate:
  compliance: required_pass_rate: 1.0
  functional: min_pass_rate: 0.95
mocks:
  crm: { openapi: ./specs/crm-v2.yaml }
`,
    requiredServices: ["Bland staging API", "Mock server", "Temporal", "Postgres", "SIP"],
    stretchFeatures: ["Cross-tenant learning from scrubbed failures", "Customer self-serve scenario editor"],
  },

  keyTakeaways: [
    "Platform QA = templates × customers × languages × compliance.",
    "200+ tests and 0 compliance failures are coupled promises.",
    "Deploy gate embedded in platform API is the monetization of trust.",
    "3× faster deployments come from parallel automation, not heroics.",
  ],
};
