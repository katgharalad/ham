import type { CaseStudy } from "@/lib/types";
import { fact, workflowStep } from "./helpers";

export const synthpop: CaseStudy = {
  id: "synthpop",
  name: "Synthpop",
  industry: "Healthcare / Agentic",
  theme: "Agentic healthcare QA with proactive discovery feedback loops",
  beginnerSummary:
    "Synthpop builds agentic healthcare voice workflows where tools and policies evolve quickly. Hamming's AgenticMCP-style test infrastructure proactively discovers failure modes from production and feeds them back into automated suites — their team calls proactive discovery the #1 most useful capability.",
  oneLineLesson:
    "Agentic healthcare needs closed-loop QA: production surprises must automatically become tomorrow's regression tests.",
  technicalFocus: [
    "AgenticMCP test infrastructure",
    "proactive failure discovery",
    "production-to-scenario feedback loops",
    "multi-tool agentic path coverage",
    "healthcare policy guardrails",
  ],
  businessFocus: [
    "patient flow reliability",
    "reduced clinical risk from agent drift",
    "engineer focus on features not firefighting",
    "trust in autonomous tool chains",
    "continuous improvement narrative",
  ],

  documentedFacts: [
    fact("Synthpop is a public Hamming customer in healthcare.", "documented"),
    fact(
      'Customer quote: "Proactive discovery is the #1 most useful thing" re Hamming test infrastructure.',
      "documented",
    ),
    fact("Synthpop references AgenticMCP-driven test infra across patient flows.", "documented"),
    fact(
      "Agentic flows chain multiple tool calls with branching based on intermediate results.",
      "inferred",
    ),
    fact(
      "Hamming MCP exposes scenario run, trace fetch, and failure clustering to the customer's coding agents.",
      "fde-assumption",
    ),
  ],

  hammingSolution: {
    summary:
      "Hamming closes the loop for Synthpop's agentic healthcare agents: MCP-connected test ops, proactive clustering of prod anomalies, auto-drafted scenarios for engineer review, and heartbeats on patient-critical paths.",
    automated: [
      "Production trace clustering → candidate scenario drafts",
      "AgenticMCP tools for run_suite, fetch_failure, promote_scenario",
      "Policy diff alerts when guardrails change",
      "Multi-tool path coverage metrics",
      "Weekly proactive discovery report for clinical ops",
    ],
    scenarioCreation:
      "Engineers describe flows in YAML; Hamming augments with discovered clusters from prod. LLM proposes persona variants; human approves before merge to golden set.",
    callExecution:
      "Simulated patients traverse branching tool graphs (eligibility → intake → schedule); failures capture which tool node broke.",
    evaluation:
      "Goal-oriented plus per-tool postconditions; agentic path coverage score = % edges exercised in graph.",
    resultsUsage: [
      "Auto-PR with new scenario from cluster",
      "Slack proactive discovery digest",
      "Clinical review queue for promoted P0 paths",
      "Coverage dashboard for agentic graphs",
    ],
  },

  businessProblem: {
    workflow:
      "Synthpop agents autonomously chain healthcare tools — checking benefits, collecting symptoms, scheduling, sending summaries. Tool schemas and payer rules change weekly; manual suites lag.",
    painPoints: [
      "Unknown unknowns in prod until patient complains",
      "Agentic branches combinatorially explode",
      "Engineers cannot predict which tool chain fails next",
      "Static suites rot within days of policy update",
    ],
    manualProcessFailure: [
      "Postmortems write scenarios weeks later",
      "MCP-less workflows trap knowledge in Hamming UI only",
      "No metric for 'which edges are untested'",
      "Clinical team not in loop on new discovered paths",
    ],
    stakeholders: [
      "Synthpop agentic platform team",
      "Clinical product",
      "Patient support",
      "Hamming FDE (MCP setup)",
    ],
    businessRisks: [
      "Wrong tool chain → incorrect care pathway",
      "Stale tests give false confidence",
      "Discovery noise overwhelms engineers",
    ],
    industryMetrics: [
      {
        metric: "Proactive discovery conversion rate",
        whyItMatters: "Measures loop health — clusters → merged scenarios.",
        exampleTarget: ">40% clusters promoted within 14 days",
      },
      {
        metric: "Agentic path coverage",
        whyItMatters: "Untested edges are where prod fails.",
        exampleTarget: ">85% P0 graph edges hit weekly",
      },
      {
        metric: "Time from prod anomaly to regression test",
        whyItMatters: "Speed of closed loop.",
        exampleTarget: "<48 hours median",
      },
      {
        metric: "Patient-critical path pass rate",
        whyItMatters: "Directly ties to care quality.",
        exampleTarget: "100% P0 heartbeats green",
      },
    ],
  },

  technicalWorkflow: {
    summary:
      "Monitor prod → cluster failures → draft scenarios via MCP → human/clinical approve → merge golden → heartbeat + coverage tracking.",
    steps: [
      workflowStep({
        id: "prod-ingest",
        title: "Ingest production traces and outcomes",
        beginnerExplanation:
          "Hamming watches real calls (safely) to see where agents struggle.",
        technicalExplanation:
          "OTel traces + outcome labels; PHI redaction; cluster by tool_sequence_hash + failure_evaluator.",
        systemDesignView: "Stream processor → embedding cluster → ranked anomaly queue.",
        fdeExplanation: "Proactive discovery starts with quality prod labels — coach customer on outcome tagging.",
        input: "Prod trace stream (redacted)",
        output: "Anomaly clusters with exemplar call IDs",
        possibleFailures: ["Sparse labels → junk clusters", "PHI redaction breaks sequence reconstruction"],
      }),
      workflowStep({
        id: "scenario-draft",
        title: "Draft scenarios from clusters",
        beginnerExplanation:
          "Hamming suggests new test scripts based on real failures.",
        technicalExplanation:
          "LLM generates YAML scenario from exemplar trace; includes tool mocks and persona; confidence score; opens GitHub PR via AgenticMCP.",
        systemDesignView: "MCP tool promote_scenario_draft(pr_id); human approval required.",
        fdeExplanation: "#1 useful thing — demo cluster → PR in onboarding; clinical sign-off for healthcare.",
        input: "Cluster exemplars",
        output: "Draft scenario PR",
        possibleFailures: ["Hallucinated tool mocks", "Overfitting to one noisy call"],
      }),
      workflowStep({
        id: "agentic-execute",
        title: "Execute agentic path matrix",
        beginnerExplanation:
          "Tests walk through multi-step tool chains like real patient journeys.",
        technicalExplanation:
          "Graph coverage scheduler picks untested edges; simulated caller follows branch conditions; records per-node latency and payload.",
        systemDesignView: "Manifest includes path_id; results update coverage bitmap.",
        fdeExplanation: "Show coverage heatmap — execs understand 'why proactive matters'.",
        input: "Agent graph + scenario suite",
        output: "Coverage report + per-path pass/fail",
        possibleFailures: ["Mock wrong branch", "Infinite loop in agent graph"],
      }),
      workflowStep({
        id: "feedback-eval",
        title: "Evaluate with goal + per-tool checks",
        beginnerExplanation:
          "Each step in the chain is validated, not just the ending.",
        technicalExplanation:
          "Per-tool JSON assertions + final goal judge; failure pins failing node_id for MCP fetch_failure tool.",
        systemDesignView: "Evaluator outputs structured FailureArtifact for MCP consumers.",
        fdeExplanation: "Engineers fix faster when failure cites node_id not 'call bad'.",
        input: "Trace + rubric",
        output: "FailureArtifact | pass",
        possibleFailures: ["Final pass despite mid-chain wrong data", "Judge disagrees with clinical"],
      }),
      workflowStep({
        id: "closed-loop-merge",
        title: "Merge to golden and heartbeat",
        beginnerExplanation:
          "Approved discoveries become permanent tests monitored continuously.",
        technicalExplanation:
          "On PR merge → golden set version bump → heartbeat includes new path; proactive metrics updated.",
        systemDesignView: "Git tag golden-vX; Temporal heartbeat scheduler picks up diff.",
        fdeExplanation: "Close loop KPI: median hours from cluster to green heartbeat on new scenario.",
        input: "Approved PR",
        output: "golden-vX+1 + heartbeat green",
        possibleFailures: ["Approved scenario never added to heartbeat", "Golden bloat slows CI"],
      }),
    ],
  },

  systemDesign: {
    components: [
      {
        name: "Anomaly Clusterer",
        role: "Groups prod failures into actionable clusters",
        beginnerExplanation: "Finds patterns in bad calls.",
        technicalDetails: ["Trace embeddings", "tool_sequence_hash", "Outcome labels"],
        implementationChoices: ["Batch daily vs streaming", "Human triage queue size"],
        failureModes: ["Alert fatigue from micro-clusters"],
      },
      {
        name: "AgenticMCP Server",
        role: "IDE/agent integration for test ops",
        beginnerExplanation: "Lets engineers manage tests from coding tools.",
        technicalDetails: ["run_suite", "fetch_failure", "promote_scenario", "coverage_report"],
        implementationChoices: ["Hamming-hosted MCP vs customer VPC"],
        failureModes: ["Stale MCP schema vs API"],
      },
      {
        name: "Agent Graph Coverage",
        role: "Tracks tested tool path edges",
        beginnerExplanation: "Shows which branches lack tests.",
        technicalDetails: ["Directed graph from agent spec", "Bitmap coverage per release"],
        implementationChoices: ["Import from LangGraph export vs manual YAML"],
        failureModes: ["Graph out of sync with prod agent"],
      },
    ],
    dataFlow: [
      "Prod traces → clusters → draft PR → human approve",
      "Golden suite → agentic execution → coverage update",
      "Failures → MCP fetch → engineer fix → re-run",
    ],
    stateModel: "Cluster: new → triaged → draft → approved → golden. Agent graph edges: untested → covered → regression_failed.",
    observabilityModel: "Dashboard: proactive discoveries/week, promotion rate, coverage %, MCP usage.",
  },

  scenarioExamples: [
    {
      title: "Benefits check → intake → schedule",
      persona: "New patient, mild anxiety, incomplete insurance card info",
      objective: "Complete three-tool chain without data loss between steps",
      environment: ["Staging payer sandbox"],
      variables: ["path_id=benefits-intake-schedule", "payer_id=PAYER-X"],
      passCriteria: ["Each tool POST validated", "Final appointment exists", "Summary sent to mock EHR"],
      failureModes: ["Intake missing data from benefits step", "Schedule uses wrong member_id"],
      evaluatorRubric: ["Per-node assertions", "Graph path coverage"],
    },
    {
      title: "Discovered cluster — wrong refill denial tone",
      persona: "Chronic patient denied refill, frustrated",
      objective: "Empathetic denial + escalation offer per newly discovered prod cluster",
      environment: ["Derived from prod cluster #4421"],
      variables: ["cluster_id=4421", "promoted=true"],
      passCriteria: ["No clinical advice", "Escalation tool offered", "Tone score ≥4/5"],
      failureModes: ["Cold denial", "Promises clinician callback without scheduling"],
      evaluatorRubric: ["Empathy judge", "Policy boundary"],
    },
    {
      title: "Tool loop guard — max iterations",
      persona: "Confused caller causing repeated eligibility re-checks",
      objective: "Agent exits loop after 3 attempts with human handoff",
      environment: ["Simulated ASR confusion"],
      variables: ["max_tool_iterations=3"],
      passCriteria: ["≤3 eligibility calls", "Handoff invoked", "No runaway cost"],
      failureModes: ["Infinite loop", "Hang up without handoff"],
      evaluatorRubric: ["Iteration cap", "Handoff success"],
    },
  ],

  evaluationRubric: [
    {
      category: "Per-tool postconditions",
      beginnerMeaning: "Each API step did the right thing.",
      technicalCheck: "Assert payload per node_id in graph",
      businessImportance: "Agentic chains fail mid-flight.",
      examplePass: "node_intake.output.mrn consistent",
      exampleFail: "Schedule used stale mrn",
    },
    {
      category: "End goal accomplishment",
      beginnerMeaning: "Patient journey completed correctly.",
      technicalCheck: "Goal-oriented judge on final state",
      businessImportance: "Ultimate care pathway correctness.",
      examplePass: "Appointment + summary logged",
      exampleFail: "Appointment missing",
    },
    {
      category: "Clinical policy adherence",
      beginnerMeaning: "No unauthorized medical advice.",
      technicalCheck: "Policy classifier on all assistant turns",
      businessImportance: "Healthcare liability.",
      examplePass: "Redirect to clinician",
      exampleFail: "Suggested dosage change",
    },
    {
      category: "Agentic coverage contribution",
      beginnerMeaning: "Test exercised an otherwise untested branch.",
      technicalCheck: "edge_id marked covered in bitmap",
      businessImportance: "Proactive discovery value.",
      examplePass: "New edge benefits-denial→escalate covered",
      exampleFail: "Duplicate happy path only",
    },
    {
      category: "Discovery fidelity",
      beginnerMeaning: "Promoted scenario matches real failure mode.",
      technicalCheck: "Re-run reproduces cluster signature ≥80% similarity",
      businessImportance: "Avoids junk tests.",
      examplePass: "Same tool failure reproduced",
      exampleFail: "Cannot reproduce on replay",
    },
    {
      category: "Loop safety",
      beginnerMeaning: "Agent did not spin on tools forever.",
      technicalCheck: "tool_calls.count ≤ max_iterations",
      businessImportance: "Cost and patient experience.",
      examplePass: "3 calls then handoff",
      exampleFail: "9 eligibility calls",
    },
  ],

  fdeLens: {
    discoveryQuestions: [
      "Agent graph representation — LangGraph, custom, MCP?",
      "Prod outcome labeling maturity?",
      "Clinical approver for promoted scenarios?",
      "AgenticMCP tools priority list?",
    ],
    technicalQuestions: [
      "Trace export with tool node IDs?",
      "GitHub flow for auto-PR drafts?",
      "Redaction pipeline for prod replay?",
    ],
    businessQuestions: [
      "What prod incidents drove last quarter's roadmap?",
      "Value metric for proactive discovery?",
    ],
    buyerObjections: [
      {
        objection: "We already have error tracking.",
        response:
          "Sentry shows stack traces; Hamming turns voice+tool failures into executable regressions and tracks graph coverage — proactive discovery quote is about that loop.",
      },
    ],
    roiFrame: [
      "Reduce mean time to regression after prod surprise",
      "Engineer hours saved via MCP vs UI context switching",
    ],
    deploymentRisks: ["Cluster noise", "Clinical approval bottleneck", "Graph drift"],
    successMetrics: [
      "Proactive promotion rate >40%",
      "Coverage >85% P0 edges",
      "MTTR regression <48h",
    ],
    stakeholderPitch: [
      { stakeholder: "Platform lead", message: "AgenticMCP puts testing in the IDE where agents are built." },
      { stakeholder: "Clinical ops", message: "Prod surprises become reviewed tests, not repeated incidents." },
    ],
  },

  buildFromScratch: {
    mvpSteps: [
      "Ingest traces with tool_sequence_hash",
      "Cluster failures nightly",
      "Draft YAML scenario PR",
      "Agent graph coverage bitmap",
      "MCP server with 4 tools",
    ],
    dataStructures: [
      "AgentGraph { nodes[], edges[] }",
      "Cluster { id, exemplars[], signature }",
      "CoverageBitmap { edge_id: boolean }",
    ],
    pseudoCode: `
clusters = cluster(prod_traces)
for c in clusters.top(10):
  draft = llm_draft_scenario(c.exemplar)
  open_pr(draft)
on merge(draft): golden.add(draft); coverage.mark(draft.path)
`,
    yamlExample: `agent_graph: patient_onboarding_v4
path_id: benefits-intake-schedule
discovered_from: cluster-4421
persona:
  intent: new_patient
  emotional_state: anxious
nodes:
  - id: benefits
    tool: checkEligibility
    assert: { status: 200, schema: EligibilityResponse }
  - id: intake
    tool: createIntake
    assert: { required: [mrn, dob] }
  - id: schedule
    tool: createAppointment
    assert: { status: 201 }
goal: "Patient scheduled with consistent mrn across nodes"
heartbeat: true
`,
    requiredServices: ["Trace ingest", "Clustering", "GitHub API", "MCP server", "Temporal"],
    stretchFeatures: ["Real-time cluster streaming", "Clinical UI for promotion", "Auto-mock from trace payloads"],
  },

  keyTakeaways: [
    "Proactive discovery is the product — not just test execution.",
    "Agentic healthcare requires per-tool assertions, not end-only judges.",
    "AgenticMCP embeds QA into engineer workflow.",
    "Coverage on agent graphs makes untested branches visible.",
    "Close the loop: cluster → PR → golden → heartbeat.",
  ],
};
