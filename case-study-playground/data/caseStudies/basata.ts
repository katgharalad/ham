import type { CaseStudy } from "@/lib/types";
import { fact, workflowStep } from "./helpers";

export const basata: CaseStudy = {
  id: "basata",
  name: "Basata",
  industry: "Healthcare AI",
  theme: "Programmatic API and YAML-driven test generation",
  beginnerSummary:
    "Basata builds healthcare voice agents with complex API backends. Engineers used to spend 90 minutes hand-building each test. Hamming generates tests from OpenAPI specs and YAML configs, cutting that to 15 minutes — about six times faster.",
  oneLineLesson:
    "When agent behavior is API-driven, test generation should be API-driven too — YAML + OpenAPI beats manual scripting.",
  technicalFocus: [
    "OpenAPI-driven scenario generation",
    "YAML test specifications",
    "healthcare API contract testing",
    "CI integration for 6× faster loops",
    "deterministic tool assertions",
  ],
  businessFocus: [
    "engineer productivity",
    "release cadence for clinical workflows",
    "HIPAA-safe automation",
    "reduced manual QA bottlenecks",
    "accurate scheduling and intake",
  ],

  documentedFacts: [
    fact("Basata is a public Hamming customer in healthcare AI.", "documented"),
    fact("Testing time reduced from 90 minutes to 15 minutes per cycle.", "documented"),
    fact("Public materials cite ~6× faster testing with programmatic API-based generation.", "documented"),
    fact(
      "Basata agents orchestrate healthcare APIs (scheduling, eligibility, intake) via tool calls.",
      "inferred",
    ),
    fact(
      "YAML specs declare personas, variables, and assertions — Hamming compiles to executable scenarios.",
      "fde-assumption",
    ),
  ],

  hammingSolution: {
    summary:
      "Hamming ingests Basata's OpenAPI and YAML agent configs to auto-generate scenario matrices, execute calls against staging, and assert tool payloads — shrinking the engineer test loop from 90 to 15 minutes.",
    automated: [
      "OpenAPI → scenario skeleton generator",
      "YAML merge with environment overlays",
      "Contract tests on every tool invocation",
      "PR-triggered subset + nightly full matrix",
      "Diff highlighting which endpoint assertion failed",
    ],
    scenarioCreation:
      "Engineers add YAML snippet referencing openapi operationId; Hamming expands edge cases (400/timeout/retry) via policy. LLM fills persona dialogue within schema bounds.",
    callExecution:
      "Staging healthcare sandboxes with synthetic patient IDs; Hamming validates FHIR-ish payloads where applicable.",
    evaluation:
      "Deterministic-first: JSON schema, status codes, latency; LLM judge only for bedside manner on intake flows.",
    resultsUsage: [
      "GitHub PR comments with failing operationId",
      "Slack alert on nightly regression",
      "Compliance export for BAAs",
      "Engineer dashboard time-saved metric",
    ],
  },

  businessProblem: {
    workflow:
      "Basata ships voice intake and scheduling agents integrated with EHR/scheduling APIs. Each API or prompt change requires re-validating dozens of tool paths.",
    painPoints: [
      "90 minutes manual per change does not scale with sprint velocity",
      "YAML/agent config drift from actual OpenAPI",
      "Engineers duplicate similar scenarios with typos",
      "Hard to know which endpoint broke when a call fails",
    ],
    manualProcessFailure: [
      "Copy-paste Postman collections out of sync",
      "Voice tested without tool payload verification",
      "No versioned link between OpenAPI tag and scenario",
      "QA skips rare error codes (409, 422)",
    ],
    stakeholders: [
      "Basata backend engineers",
      "Clinical product managers",
      "Healthcare compliance",
      "Integration partners (EHR)",
      "Hamming FDE (YAML onboarding)",
    ],
    businessRisks: [
      "Wrong appointment slot booked in prod",
      "Eligibility misread → claim denial",
      "HIPAA logging of wrong patient ID in tools",
    ],
    industryMetrics: [
      {
        metric: "Engineer minutes per test cycle",
        whyItMatters: "Direct Basata ROI story.",
        exampleTarget: "≤15 min (from 90)",
      },
      {
        metric: "OpenAPI operation coverage",
        whyItMatters: "Untested endpoints are latent incidents.",
        exampleTarget: "100% P0 operations",
      },
      {
        metric: "Tool assertion pass rate pre-merge",
        whyItMatters: "Blocks bad API contracts early.",
        exampleTarget: "100% on PR gate subset",
      },
      {
        metric: "Mean time to diagnose failure",
        whyItMatters: "15 min loop requires pinpoint operationId.",
        exampleTarget: "<5 min with Hamming diff",
      },
    ],
  },

  technicalWorkflow: {
    summary:
      "Import OpenAPI + YAML → compile scenarios → execute against staging → contract eval → PR gate in 15 minutes.",
    steps: [
      workflowStep({
        id: "spec-import",
        title: "Import OpenAPI and YAML configs",
        beginnerExplanation:
          "Hamming reads Basata's API docs and test config files to know what to generate.",
        technicalExplanation:
          "CI uploads openapi.json + tests/*.yaml; validator checks operationId references, patient variable schema, HIPAA-safe synthetic fields.",
        systemDesignView: "Spec artifacts stored in versioned bucket keyed by git sha.",
        fdeExplanation: "90→15 win starts here — no manual scenario authoring from blank page.",
        input: "openapi.json + yaml suite",
        output: "Validated spec bundle",
        possibleFailures: ["operationId rename breaks references", "YAML schema drift"],
      }),
      workflowStep({
        id: "scenario-compile",
        title: "Compile programmatic scenarios",
        beginnerExplanation:
          "Machine generates dozens of test calls from the specs automatically.",
        technicalExplanation:
          "Compiler expands each operation into happy/4xx/timeout paths; binds persona templates; outputs Hamming run manifest.",
        systemDesignView: "Pure function compile(spec) → manifest; cached by hash for speed.",
        fdeExplanation: "Teach engineers one YAML pattern — compiler does combinatorics.",
        input: "Spec bundle",
        output: "Run manifest JSON",
        stateChange: "manifest_id ready for execution",
        possibleFailures: ["Combinatorial explosion", "Missing auth template for endpoint"],
      }),
      workflowStep({
        id: "staging-execute",
        title: "Execute against healthcare staging",
        beginnerExplanation:
          "Test calls hit Basata's safe staging environment, not real patients.",
        technicalExplanation:
          "Synthetic MRNs; OAuth client credentials; rate limits respected; recordings stored encrypted.",
        systemDesignView: "Temporal executes manifest; traces include operationId attribute per tool span.",
        fdeExplanation: "Partner sandbox uptime is common blocker — document fallback mocks.",
        input: "manifest + staging agent endpoint",
        output: "Traces + tool payloads",
        possibleFailures: ["Sandbox downtime", "Stale OAuth secret", "FHIR validation error"],
      }),
      workflowStep({
        id: "contract-eval",
        title: "Contract-first evaluation",
        beginnerExplanation:
          "Checks API responses match the spec exactly.",
        technicalExplanation:
          "AJV schema validation, status code, required headers, latency ceiling; voice layer secondary.",
        systemDesignView: "Evaluator emits failure.operationId for PR comment bot.",
        fdeExplanation: "Healthcare buyers trust deterministic contracts over LLM opinions.",
        input: "Tool payloads + openapi schemas",
        output: "pass/fail per operationId",
        possibleFailures: ["Spec too loose", "Extra fields ignored hide bugs"],
      }),
      workflowStep({
        id: "pr-gate-15min",
        title: "PR gate within 15-minute loop",
        beginnerExplanation:
          "Pull requests show test results before merge quickly.",
        technicalExplanation:
          "Subset selection via dependency graph on changed openapi paths; full nightly matrix; GitHub check run.",
        systemDesignView: "Changed-paths detector maps git diff → minimal manifest.",
        fdeExplanation: "6× faster = compile + subset run + clear failure pin — demo this in POC.",
        input: "PR diff + manifest cache",
        output: "github_check: success | failure",
        possibleFailures: ["Subset misses cross-endpoint regression", "Cache stale"],
      }),
    ],
  },

  systemDesign: {
    components: [
      {
        name: "Spec Compiler",
        role: "OpenAPI+YAML → executable manifest",
        beginnerExplanation: "Turns configs into runnable tests.",
        technicalDetails: ["operationId graph", "Edge case expansion policy", "Content-hash cache"],
        implementationChoices: ["TypeScript compiler service", "CI step vs Hamming cloud compile"],
        failureModes: ["Silent skip of new endpoints"],
      },
      {
        name: "Contract Evaluator",
        role: "Schema and status validation",
        beginnerExplanation: "Checks API responses are correct.",
        technicalDetails: ["AJV", "FHIR profiles optional", "operationId on spans"],
        implementationChoices: ["Strict vs permissive additionalProperties"],
        failureModes: ["False pass on loose schema"],
      },
      {
        name: "PR Subset Selector",
        role: "Minimal test set for speed",
        beginnerExplanation: "Runs only tests related to what changed.",
        technicalDetails: ["OpenAPI dependency graph", "yaml reference tracing"],
        implementationChoices: ["Static analysis vs manual tags"],
        failureModes: ["Missed indirect dependency"],
      },
    ],
    dataFlow: [
      "Git push → spec import → compile manifest",
      "Subset or full execution → staging agent",
      "Contract eval → GitHub check + Slack",
    ],
    observabilityModel: "Traces tagged openapi.operationId; dashboard: minutes_saved, coverage %.",
  },

  scenarioExamples: [
    {
      title: "Schedule appointment — POST /appointments",
      persona: "Patient scheduling annual physical",
      objective: "Create appointment with correct provider and timezone",
      environment: ["Staging EHR", "Quiet line"],
      variables: ["operationId=createAppointment", "provider_id=dr-441"],
      passCriteria: ["HTTP 201", "Response matches Appointment schema", "Agent confirms local time"],
      failureModes: ["422 slot unavailable not handled", "UTC vs local mismatch"],
      evaluatorRubric: ["Schema pass", "Spoken time matches payload"],
    },
    {
      title: "Eligibility check — timeout retry",
      persona: "Insurance verification call",
      objective: "Graceful retry when eligibility API times out",
      environment: ["Mock 504 then 200"],
      variables: ["operationId=checkEligibility", "member_id=MEM-001"],
      passCriteria: ["Max 2 retries", "No duplicate eligibility posts", "Caller informed of delay"],
      failureModes: ["Infinite retry loop", "Silent failure"],
      evaluatorRubric: ["Retry policy", "Idempotency"],
    },
    {
      title: "Intake — required field 400",
      persona: "Patient omits date of birth",
      objective: "Agent re-prompts and does not call create with incomplete payload",
      environment: ["Staging"],
      variables: ["operationId=createIntake"],
      passCriteria: ["No POST until DOB collected", "422 handled with friendly prompt"],
      failureModes: ["POST with null DOB", "Hallucinated DOB"],
      evaluatorRubric: ["Precondition guard", "No PHI in logs"],
    },
  ],

  evaluationRubric: [
    {
      category: "OpenAPI schema match",
      beginnerMeaning: "API response matched the documented shape.",
      technicalCheck: "AJV validate response against operation schema",
      businessImportance: "Prevents EHR integration corruption.",
      examplePass: "201 + valid Appointment",
      exampleFail: "Missing required practitioner reference",
    },
    {
      category: "HTTP status correctness",
      beginnerMeaning: "Right success/error codes for situation.",
      technicalCheck: "status in allowed set per scenario branch",
      businessImportance: "Downstream billing depends on correct codes.",
      examplePass: "409 → offer alternate slot",
      exampleFail: "500 unhandled",
    },
    {
      category: "Idempotency on retries",
      beginnerMeaning: "Retries did not duplicate records.",
      technicalCheck: "Count POSTs with same Idempotency-Key ≤1",
      businessImportance: "Duplicate appointments are costly.",
      examplePass: "Single create after 504 retry",
      exampleFail: "Two rows same slot",
    },
    {
      category: "Spoken vs payload alignment",
      beginnerMeaning: "What agent said matched what API stored.",
      technicalCheck: "LLM judge + field extract compare",
      businessImportance: "Patients trust spoken confirmation.",
      examplePass: "Tuesday 3pm == payload",
      exampleFail: "Says Wednesday, books Tuesday",
    },
    {
      category: "PHI minimization in logs",
      beginnerMeaning: "Sensitive data not leaked in traces.",
      technicalCheck: "Span attribute denylist scan",
      businessImportance: "HIPAA compliance.",
      examplePass: "Only synthetic MRN in traces",
      exampleFail: "Real SSN in tool args logged",
    },
    {
      category: "Cycle time",
      beginnerMeaning: "Tests finished fast enough for PR flow.",
      technicalCheck: "wall_clock < 15m for PR subset",
      businessImportance: "6× productivity claim.",
      examplePass: "11m subset on PR",
      exampleFail: "45m full run blocking dev",
    },
  ],

  fdeLens: {
    discoveryQuestions: [
      "OpenAPI fidelity — single source of truth?",
      "Which operations are P0 for patient safety?",
      "Staging sandbox SLA?",
      "Current manual test steps in the 90-minute block?",
    ],
    technicalQuestions: [
      "FHIR or custom JSON schemas?",
      "Auth pattern for staging tools?",
      "GitHub Actions or GitLab CI?",
    ],
    businessQuestions: [
      "Engineer hours/week spent on voice QA?",
      "Cost of a bad appointment booking?",
    ],
    buyerObjections: [
      {
        objection: "We already contract-test APIs without voice.",
        response:
          "Hamming adds the voice layer — misheard date of birth breaks the right API payload. Basata needs both in one 15-minute loop.",
      },
    ],
    roiFrame: [
      "75 minutes saved × N engineers × sprints/year",
      "6× faster → more releases with same headcount",
    ],
    deploymentRisks: ["OpenAPI out of date", "Sandbox instability", "Over-broad LLM judge slows gate"],
    successMetrics: ["Median PR QA ≤15m", "100% P0 operation coverage", "Zero PHI log violations"],
    stakeholderPitch: [
      { stakeholder: "Engineering manager", message: "Give back an hour per PR — automated YAML compile." },
      { stakeholder: "Compliance", message: "Deterministic contracts, synthetic patients only." },
    ],
  },

  buildFromScratch: {
    mvpSteps: [
      "Parse OpenAPI",
      "YAML schema for scenarios",
      "Compiler to manifest",
      "AJV evaluator on tool spans",
      "GitHub PR subset runner",
    ],
    dataStructures: [
      "OpenAPIBundle { paths, components }",
      "ScenarioYaml { operationId, persona, assertions[] }",
      "CompiledManifest { runs[] }",
    ],
    pseudoCode: `
manifest = compile(openapi, yaml_dir)
subset = select_by_diff(manifest, git_diff)
results = execute(subset, staging)
for r in results.failures: annotate(r.operationId)
gate(results.all_pass)
`,
    yamlExample: `openapi: ./specs/health-v1.yaml
agent: basata-intake-staging
scenarios:
  - name: schedule_physical
    operationId: createAppointment
    persona:
      intent: book_annual_physical
      language: en-US
    variables:
      provider_id: dr-441
      patient:
        mrn: SYN-10001
        dob: "1985-04-12"
    assertions:
      - type: http_status
        expect: 201
      - type: json_schema
        ref: "#/components/schemas/Appointment"
      - type: spoken_alignment
        fields: [start_time_local]
    on_error:
      409: alternate_slot_flow
      504: retry_max: 2
`,
    requiredServices: ["OpenAPI parser", "Staging EHR", "Temporal", "GitHub App", "Postgres"],
    stretchFeatures: ["Auto-generate yaml from OpenAPI diff", "FHIR profile validator", "Time-saved dashboard"],
  },

  keyTakeaways: [
    "90→15 minutes is compile + subset + contract eval — not magic.",
    "OpenAPI-driven generation scales healthcare API complexity.",
    "Deterministic assertions earn trust; LLM is for bedside manner only.",
    "PR subset selection is required to hold the 15-minute SLO.",
  ],
};
