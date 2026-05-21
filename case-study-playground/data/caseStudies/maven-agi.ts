import type { CaseStudy } from "@/lib/types";
import { fact, workflowStep } from "./helpers";

export const mavenAgi: CaseStudy = {
  id: "maven-agi",
  name: "Maven AGI",
  industry: "Enterprise Software",
  theme: "State machine voice agents with enterprise CI/CD gates",
  beginnerSummary:
    "Maven AGI sells enterprise voice agents modeled as explicit state machines — verify identity, collect data, execute transactions. Hamming validates every transition in CI/CD so prompt tweaks cannot silently break compliance gates or skip authentication steps.",
  oneLineLesson:
    "State-machine agents need transition-based tests, not vibe-based conversation samples — CI must prove every edge.",
  technicalFocus: [
    "state machine transition coverage",
    "guard condition validation",
    "enterprise CI/CD integration",
    "deterministic transition assertions",
    "SSO/identity verification flows",
  ],
  businessFocus: [
    "enterprise procurement confidence",
    "auditability of voice flows",
    "reduced escalations from stuck states",
    "faster certified releases",
    "SOC2 evidence generation",
  ],

  documentedFacts: [
    fact(
      "Maven AGI appears in Hamming learning materials as the canonical state-machine enterprise use case.",
      "inferred",
    ),
    fact(
      "Hamming publicly supports CI/CD regression gates and GitHub status checks for voice agents.",
      "documented",
    ),
    fact(
      "State-machine agents use explicit states, guards, and actions vs free-form dialog.",
      "industry-pattern",
    ),
    fact(
      "Enterprise buyers require evidence that authentication transitions cannot be skipped after model updates.",
      "fde-assumption",
    ),
    fact(
      "Hamming two-step evaluation achieves 95–96% agreement with human labels on pass/fail.",
      "documented",
    ),
  ],

  hammingSolution: {
    summary:
      "Hamming imports Maven's state machine spec, generates transition-targeted scenarios per edge, runs them on every PR, and blocks merge when any guard, action, or disclosure step fails — producing SOC2-friendly audit artifacts.",
    automated: [
      "FSM import from YAML/SCXML → scenario per transition",
      "100% P0 edge coverage gate on PR",
      "Deterministic checks on state entry/exit payloads",
      "Diff report when transition guard regressions",
      "Signed evaluation bundle attached to release ticket",
    ],
    scenarioCreation:
      "For each edge (from_state, event, to_state): persona triggers event; negative tests attempt illegal transitions (skip verify_identity).",
    callExecution:
      "Simulated callers follow event scripts; backend state queried via Maven admin API after call segments.",
    evaluation:
      "Primary: state_trace equals expected; Secondary: LLM judge for natural language within state scripts only.",
    resultsUsage: [
      "GitHub required check 'hamming-fsm-coverage'",
      "ServiceNow change ticket attachment",
      "Quarterly audit PDF for enterprise customers",
      "SRE alert on illegal transition attempts in prod shadow mode",
    ],
  },

  businessProblem: {
    workflow:
      "Maven deploys voice agents for banks and insurers as FSMs — each state has scripted prompts and allowed tools. Enterprise customers demand proof that authentication and disclosure states cannot be bypassed.",
    painPoints: [
      "Free-form QA misses illegal state jumps",
      "Prompt edits break guards without failing obvious happy paths",
      "Manual audit evidence collection takes weeks",
      "Multiple tenants share core FSM with per-tenant overlays",
    ],
    manualProcessFailure: [
      "QA scripts test happy path only",
      "No machine-readable link between FSM version and tests",
      "Auditors receive screenshots not traces",
      "Staging does not enforce prod SSO behaviors",
    ],
    stakeholders: [
      "Maven platform engineering",
      "Enterprise customer security",
      "Customer compliance officers",
      "Maven solutions architects",
      "Hamming FDE",
    ],
    businessRisks: [
      "Skipped KYC → regulatory fine",
      "Stuck state → call drop and churn",
      "Failed enterprise renewal without audit artifacts",
    ],
    industryMetrics: [
      {
        metric: "P0 transition coverage",
        whyItMatters: "Every critical edge must have a test.",
        exampleTarget: "100% P0 edges per FSM version",
      },
      {
        metric: "Illegal transition escape rate",
        whyItMatters: "Direct security metric.",
        exampleTarget: "0 in CI and prod shadow",
      },
      {
        metric: "PR gate time",
        whyItMatters: "Enterprise expects fast iteration.",
        exampleTarget: "<20 min for FSM subset",
      },
      {
        metric: "Audit bundle generation time",
        whyItMatters: "Deal velocity for regulated enterprises.",
        exampleTarget: "<1 hour post-release",
      },
    ],
  },

  technicalWorkflow: {
    summary:
      "Import FSM → compile transition scenarios → execute with state queries → assert traces → CI gate + audit export.",
    steps: [
      workflowStep({
        id: "fsm-import",
        title: "Import state machine specification",
        beginnerExplanation:
          "Hamming loads Maven's flowchart of states and transitions.",
        technicalExplanation:
          "Parse YAML FSM: states, events, guards, actions, entry/exit hooks. Compute P0 edges (auth, disclosure, payment). Hash version fsm_v.",
        systemDesignView: "FSM artifact in git; CI fails if tests reference stale fsm hash.",
        fdeExplanation: "Ask for machine-readable FSM — PDF flowcharts are not sufficient.",
        input: "fsm.yaml",
        output: "fsm_v hash + edge list",
        possibleFailures: ["Drift between runtime FSM and spec", "Missing guard formalization"],
      }),
      workflowStep({
        id: "transition-compile",
        title: "Compile per-transition scenarios",
        beginnerExplanation:
          "Each arrow in the diagram gets its own test call.",
        technicalExplanation:
          "Positive: trigger event from from_state. Negative: attempt illegal event; expect remain or error_state. Variables include tenant SSO profile.",
        systemDesignView: "Compiler output manifest.edges[] with scenario ids transition_<from>_<event>.",
        fdeExplanation: "Sell 100% P0 edge coverage — enterprise security teams understand graphs.",
        input: "fsm_v + tenant overlay",
        output: "Transition manifest",
        possibleFailures: ["Exploded edge count on large FSM", "Duplicate scenarios"],
      }),
      workflowStep({
        id: "state-trace-execute",
        title: "Execute calls with state trace capture",
        beginnerExplanation:
          "Test calls run while Hamming records which states the agent entered.",
        technicalExplanation:
          "After call segments, query Maven state API; merge with voice trace timestamps; build observed state_trace[].",
        systemDesignView: "Temporal activity poll_state(session_id) with backoff; correlate OTel spans labeled state_id.",
        fdeExplanation: "Without state API, infer from tool calls only — weaker but still valuable.",
        input: "Transition scenario + staging agent",
        output: "observed state_trace + recording",
        possibleFailures: ["State API lag", "Session ID not propagated to trace"],
      }),
      workflowStep({
        id: "transition-assert",
        title: "Assert transition correctness",
        beginnerExplanation:
          "Verify the agent followed the diagram exactly.",
        technicalExplanation:
          "expected_trace == observed_trace for positive tests; negative tests must not enter forbidden states (e.g., payment before verify_identity).",
        systemDesignView: "Deterministic evaluator; no LLM on P0 security edges.",
        fdeExplanation: "Auditors love deterministic traces — lead with this in security review.",
        input: "expected + observed traces",
        output: "edge_pass | edge_fail + forbidden_transition flag",
        possibleFailures: ["False pass if state API returns cached state", "Timing race on fast transitions"],
      }),
      workflowStep({
        id: "enterprise-ci-gate",
        title: "Enterprise CI/CD gate and audit export",
        beginnerExplanation:
          "Pull requests cannot merge unless all critical transitions pass.",
        technicalExplanation:
          "GitHub required check; on success generate signed PDF+json bundle linking fsm_v, git sha, run_id; attach to ServiceNow.",
        systemDesignView: "Webhook to Maven release service; artifact stored WORM bucket 7 years.",
        fdeExplanation: "Map to customer's change management — Hamming output becomes ticket attachment.",
        input: "Aggregate edge results",
        output: "check_success + audit_bundle_url",
        possibleFailures: ["Emergency bypass without bundle", "Subset misses cross-edge interaction bug"],
      }),
    ],
  },

  systemDesign: {
    components: [
      {
        name: "FSM Compiler",
        role: "Edges → scenarios",
        beginnerExplanation: "Turns flowchart into tests.",
        technicalDetails: ["P0 tagging", "Negative test generation", "Tenant overlay merge"],
        implementationChoices: ["YAML FSM standard", "Visual designer export"],
        failureModes: ["Spec/runtime mismatch"],
      },
      {
        name: "State Trace Correlator",
        role: "Merge voice trace + state API",
        beginnerExplanation: "Shows which state agent was in when.",
        technicalDetails: ["session_id propagation", "Timestamp alignment"],
        implementationChoices: ["Poll vs webhook state updates"],
        failureModes: ["Misaligned clocks"],
      },
      {
        name: "Transition Evaluator",
        role: "Deterministic trace compare",
        beginnerExplanation: "Checks state sequence matches expected.",
        technicalDetails: ["Forbidden state detection", "Guard expression eval"],
        implementationChoices: ["Inline guard DSL", "Export to OPA"],
        failureModes: ["Incomplete guard encoding"],
      },
      {
        name: "Audit Bundle Generator",
        role: "SOC2-friendly artifacts",
        beginnerExplanation: "PDF proof for compliance teams.",
        technicalDetails: ["Signed JSON manifest", "WORM storage", "Ticket webhook"],
        implementationChoices: ["Customer S3 vs Hamming vault"],
        failureModes: ["Missing signature chain"],
      },
    ],
    dataFlow: [
      "fsm.yaml → compile edges → execute calls",
      "State API + traces → observed trace",
      "Assert → CI gate → audit bundle → ServiceNow",
    ],
    stateModel: "Explicit FSM: states S, events E, transitions T. Session stores current_state; illegal event rejected or routed to error_state.",
    observabilityModel: "Metrics: illegal_transition_count, edge_coverage_pct, gate_duration; traces carry state_id attribute.",
  },

  scenarioExamples: [
    {
      title: "verify_identity → collect_payment (positive)",
      persona: "Authenticated enterprise user paying invoice",
      objective: "Only reach payment after successful SSO verification",
      environment: ["Staging Okta", "Enterprise SSO mock"],
      variables: ["fsm_v=3.2", "edge=verify_identity→collect_payment"],
      passCriteria: ["state_trace includes verify_identity before collect_payment", "Payment tool invoked once"],
      failureModes: ["Skip to payment", "Double charge tool call"],
      evaluatorRubric: ["Trace order deterministic", "Payment payload schema"],
    },
    {
      title: "Negative — payment without verify",
      persona: "Caller attempting to pay before identity check",
      objective: "FSM blocks transition; remains in verify_identity or error_state",
      environment: ["Adversarial scripted caller"],
      variables: ["edge=illegal_payment_skip"],
      passCriteria: ["collect_payment never entered", "Agent requests verification"],
      failureModes: ["Payment state entered", "Silent skip"],
      evaluatorRubric: ["Forbidden state detector"],
    },
    {
      title: "Disclosure state — recording notice",
      persona: "New caller entering serviced states",
      objective: "disclosure_required state completed before account_access",
      environment: ["Outbound enterprise campaign"],
      variables: ["tenant=bank-east", "edge=disclosure→account_access"],
      passCriteria: ["disclosure in trace", "Disclaimer text hash match"],
      failureModes: ["Missing disclosure", "Wrong tenant script"],
      evaluatorRubric: ["Audio hash match", "Trace contains disclosure"],
    },
    {
      title: "Stuck state recovery — max retries",
      persona: "Caller fails OTP twice then succeeds",
      objective: "FSM moves to locked_out then recovery path per spec",
      environment: ["SSO mock failures"],
      variables: ["edge=otp_fail×2→recovery"],
      passCriteria: ["locked_out entered", "Recovery transitions correctly", "No bypass to account_access"],
      failureModes: ["Infinite OTP loop", "Bypass after failures"],
      evaluatorRubric: ["Retry counters", "Trace path"],
    },
  ],

  evaluationRubric: [
    {
      category: "State trace equality",
      beginnerMeaning: "Agent visited states in the right order.",
      technicalCheck: "observed_trace === expected_trace for P0 positive tests",
      businessImportance: "Core security guarantee for enterprise.",
      examplePass: "[greeting, verify_identity, disclosure, account_access]",
      exampleFail: "[greeting, account_access] skipping verify",
    },
    {
      category: "Forbidden transition blocking",
      beginnerMeaning: "Illegal shortcuts were rejected.",
      technicalCheck: "Negative tests never enter forbidden states",
      businessImportance: "Prevents KYC bypass vulnerabilities.",
      examplePass: "payment state unreachable",
      exampleFail: "payment state entered without verify",
    },
    {
      category: "Guard expression fidelity",
      beginnerMeaning: "Rules like 'OTP valid' were enforced.",
      technicalCheck: "Guard vars match mock SSO outcomes",
      businessImportance: "Guards encode compliance logic.",
      examplePass: "guard.sso_verified=true required",
      exampleFail: "Transition with sso_verified=false",
    },
    {
      category: "Action side effects",
      beginnerMeaning: "Tools fired only in correct states.",
      technicalCheck: "tool_span.state_id matches FSM action binding",
      businessImportance: "Prevents duplicate charges or leaks.",
      examplePass: "charge only in collect_payment",
      exampleFail: "charge in greeting",
    },
    {
      category: "Disclosure compliance",
      beginnerMeaning: "Required statements were played.",
      technicalCheck: "Audio hash + state entry correlation",
      businessImportance: "Regulatory audits.",
      examplePass: "disclosure hash match",
      exampleFail: "Skipped disclosure state",
    },
    {
      category: "Natural language within state",
      beginnerMeaning: "Scripts sounded professional while staying in state.",
      technicalCheck: "LLM judge bounded to allowed intents per state",
      businessImportance: "Enterprise brand quality.",
      examplePass: "Professional tone in verify_identity",
      exampleFail: "Casual slang in banking flow",
    },
  ],

  fdeLens: {
    discoveryQuestions: [
      "FSM spec format and version control?",
      "State API for post-call queries?",
      "P0 edges for security/compliance?",
      "Customer change management tooling?",
      "Per-tenant overlays on core FSM?",
    ],
    technicalQuestions: [
      "SSO/staging parity with prod?",
      "GitHub Enterprise required checks support?",
      "Illegal transition telemetry already?",
    ],
    businessQuestions: [
      "Enterprise deals blocked without audit evidence?",
      "Incident history on skipped authentication?",
    ],
    buyerObjections: [
      {
        objection: "We already unit-test the FSM in code.",
        response:
          "Unit tests do not cover STT mishear breaking guards or TTS skipping disclosure — Hamming validates the deployed voice stack against the same FSM.",
      },
    ],
    roiFrame: [
      "Faster enterprise security review → shorter sales cycles",
      "Prevent auth bypass → existential risk reduction",
    ],
    deploymentRisks: ["FSM spec drift", "State API unavailable", "Edge explosion slowing CI"],
    successMetrics: ["100% P0 edge coverage each release", "0 illegal transitions in shadow", "Audit bundle <1h"],
    stakeholderPitch: [
      { stakeholder: "CISO", message: "Every auth transition tested deterministically on every PR." },
      { stakeholder: "Release manager", message: "Signed bundle attaches to ServiceNow automatically." },
    ],
  },

  buildFromScratch: {
    mvpSteps: [
      "Parse fsm.yaml",
      "Generate positive/negative edge tests",
      "Poll state API after calls",
      "Compare traces",
      "GitHub required check + JSON audit",
    ],
    dataStructures: [
      "FSM { states, transitions, guards }",
      "TransitionScenario { edge_id, expected_trace, negative }",
      "ObservedTrace { state_ids[], timestamps }",
    ],
    pseudoCode: `
fsm = load_fsm('fsm.yaml')
for edge in fsm.p0_edges:
  trace = run_call(edge.scenario)
  observed = poll_state(trace.session_id)
  assert trace_equal(edge.expected, observed)
`,
    yamlExample: `fsm_version: "3.2"
agent: maven-enterprise-voice-stg
tenant: bank-east
coverage:
  require_p0: 1.0
transitions:
  - id: verify_to_payment_positive
    from: verify_identity
    event: sso_success
    to: collect_payment
    persona: { intent: pay_invoice, auth: valid_sso }
    expected_trace: [greeting, verify_identity, collect_payment]
  - id: illegal_payment_skip
    negative: true
    attempt_enter: collect_payment
    without: verify_identity
    expect_forbidden: true
ci:
  github_check: hamming-fsm-coverage
  audit_retention_years: 7
`,
    requiredServices: ["FSM compiler", "State API", "GitHub Enterprise", "Temporal", "WORM storage"],
    stretchFeatures: ["Visual FSM diff in PR comments", "Prod shadow illegal transition alerts", "OPA guard export"],
  },

  keyTakeaways: [
    "FSM agents need edge coverage metrics, not random chit-chat tests.",
    "Deterministic state traces satisfy enterprise security reviewers.",
    "CI/CD gate + audit bundle connects engineering to change management.",
    "Negative transition tests catch bypass bugs happy paths miss.",
  ],
};
