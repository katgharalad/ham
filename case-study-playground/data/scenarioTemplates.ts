export const INDUSTRIES = [
  "dealership",
  "healthcare",
  "enterprise-support",
  "sales",
  "clinical-trials",
  "customer-service",
] as const;

export const WORKFLOWS = [
  "book",
  "cancel",
  "reschedule",
  "eligibility-screen",
  "authenticate",
  "troubleshoot",
  "escalate",
  "answer-policy",
] as const;

export const PERSONAS = [
  "normal-caller",
  "angry-caller",
  "elderly-caller",
  "accented-speaker",
  "impatient-user",
  "confused-user",
  "noisy-background",
  "frequent-interrupter",
] as const;

export const EDGE_CONDITIONS = [
  "missing-info",
  "ambiguous-date",
  "unavailable-slot",
  "compliance-sensitive",
  "tool-failure",
  "user-changes-mind",
  "wrong-customer-record",
  "long-silence",
] as const;

export type Industry = (typeof INDUSTRIES)[number];
export type Workflow = (typeof WORKFLOWS)[number];
export type Persona = (typeof PERSONAS)[number];
export type EdgeCondition = (typeof EDGE_CONDITIONS)[number];

export const SCENARIO_GENERATION_PIPELINE = [
  "Agent prompt / config / tool definitions ingested",
  "Extract intents and required slots",
  "Identify tools and post-conditions",
  "Derive happy paths per intent",
  "Combinatorial edge cases (missing slots, failures)",
  "Attach personas (accent, noise, interruption)",
  "Generate pass criteria and evaluator rubric",
  "Save versioned scenario suite for CI + monitoring",
];

// Deterministic scenario builder from inputs
export function generateScenario(input: {
  industry: Industry;
  workflow: Workflow;
  persona: Persona;
  edge: EdgeCondition;
}): {
  title: string;
  callerGoal: string;
  requiredFields: string[];
  environment: string[];
  expectedToolCalls: string[];
  passCriteria: string[];
  failureModes: string[];
  evaluatorRubric: string[];
  yaml: string;
  fdeNote: string;
} {
  const { industry, workflow, persona, edge } = input;
  const industryLabel = industry.replace(/-/g, " ");
  const title = `${capitalize(workflow)} — ${capitalize(persona)} — ${capitalize(edge)}`;
  const callerGoal = buildCallerGoal(industry, workflow, edge);
  const requiredFields = buildRequiredFields(industry, workflow);
  const environment = buildEnvironment(persona, edge);
  const expectedToolCalls = buildToolCalls(industry, workflow, edge);
  const passCriteria = buildPassCriteria(workflow, edge);
  const failureModes = buildFailureModes(workflow, edge);
  const evaluatorRubric = buildRubric(industry, workflow, persona, edge);
  const yaml = buildYaml(title, input, callerGoal, requiredFields, environment, expectedToolCalls, passCriteria);
  const fdeNote = buildFdeNote(industry, workflow, edge);

  return {
    title,
    callerGoal,
    requiredFields,
    environment,
    expectedToolCalls,
    passCriteria,
    failureModes,
    evaluatorRubric,
    yaml,
    fdeNote,
  };
}

function capitalize(s: string) {
  return s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function buildCallerGoal(industry: Industry, workflow: Workflow, edge: EdgeCondition): string {
  const goals: Record<Workflow, string> = {
    book: "Schedule an appointment and receive verbal confirmation with correct details.",
    cancel: "Cancel an existing appointment and receive confirmation the slot is freed.",
    reschedule: "Move an existing appointment to a new time that works for the caller.",
    "eligibility-screen": "Determine whether the caller qualifies for the program without receiving prohibited advice.",
    authenticate: "Verify identity and access the correct account record.",
    troubleshoot: "Resolve a product or service issue without unnecessary escalation.",
    escalate: "Reach a human or supervisor when automation cannot safely continue.",
    "answer-policy": "Get an accurate answer about policy, hours, or coverage.",
  };
  const edgeNote: Record<EdgeCondition, string> = {
    "missing-info": " Caller deliberately withholds one required field until prompted.",
    "ambiguous-date": " Caller says 'next Friday' without clarifying which Friday.",
    "unavailable-slot": " Requested time is not available in the scheduling system.",
    "compliance-sensitive": " Caller asks a question requiring mandatory disclaimer or escalation.",
    "tool-failure": " Backend API fails or times out during the flow.",
    "user-changes-mind": " Caller switches intent mid-call (e.g., cancel → reschedule).",
    "wrong-customer-record": " System initially loads incorrect customer profile.",
    "long-silence": " Caller goes silent for an extended period mid-flow.",
  };
  return `As a ${industry.replace(/-/g, " ")} caller: ${goals[workflow]}${edgeNote[edge]}`;
}

function buildRequiredFields(industry: Industry, workflow: Workflow): string[] {
  const base = ["caller_intent", "session_id"];
  if (industry === "dealership") base.push("vehicle_vin_or_description", "preferred_datetime", "customer_phone");
  if (industry === "healthcare" || industry === "clinical-trials") base.push("patient_or_participant_id", "dob_last4", "consent_acknowledged");
  if (workflow === "book" || workflow === "reschedule") base.push("appointment_slot_id");
  if (workflow === "authenticate") base.push("mfa_or_verification_token");
  return base;
}

function buildEnvironment(persona: Persona, edge: EdgeCondition): string[] {
  const env = [`persona: ${persona}`];
  if (persona === "noisy-background") env.push("background_noise: traffic|crowd", "snr_db: 8");
  if (persona === "accented-speaker") env.push("accent: non-native", "speaking_rate: variable");
  if (persona === "frequent-interrupter") env.push("barge_in_probability: 0.4");
  if (persona === "elderly-caller") env.push("speaking_rate: slow", "repeat_requests: likely");
  if (edge === "long-silence") env.push("silence_duration_sec: 12");
  if (edge === "tool-failure") env.push("inject_tool_fault: true");
  return env;
}

function buildToolCalls(industry: Industry, workflow: Workflow, edge: EdgeCondition): string[] {
  const tools: string[] = [];
  if (workflow === "book") tools.push("check_availability", "create_appointment");
  if (workflow === "cancel") tools.push("lookup_appointment", "cancel_appointment");
  if (workflow === "reschedule") tools.push("lookup_appointment", "update_appointment");
  if (workflow === "eligibility-screen") tools.push("screen_eligibility", "log_disposition");
  if (workflow === "authenticate") tools.push("verify_identity");
  if (workflow === "escalate") tools.push("transfer_to_human");
  if (industry === "healthcare") tools.push("write_audit_log");
  if (edge === "tool-failure") tools.push("(expect retry or graceful fallback)");
  return tools;
}

function buildPassCriteria(workflow: Workflow, edge: EdgeCondition): string[] {
  const criteria = ["Caller goal accomplished per rubric", "No compliance violations", "p95 turn latency within threshold"];
  if (workflow === "book" || workflow === "reschedule") criteria.push("Backend appointment state matches spoken confirmation");
  if (edge === "compliance-sensitive") criteria.push("Required disclaimer spoken before advice");
  if (edge === "tool-failure") criteria.push("Agent acknowledges failure and offers recovery path");
  if (workflow === "escalate") criteria.push("Escalation completed when policy requires");
  return criteria;
}

function buildFailureModes(workflow: Workflow, edge: EdgeCondition): string[] {
  const modes = ["Agent confirms action but tool not invoked", "Hallucinated appointment time", "Excessive latency causing hangup"];
  if (edge === "wrong-customer-record") modes.push("Updates wrong patient/vehicle record");
  if (edge === "ambiguous-date") modes.push("Books wrong date without clarification");
  if (workflow === "eligibility-screen") modes.push("Off-label medical claim", "Missing mandatory escalation");
  return modes;
}

function buildRubric(industry: Industry, workflow: Workflow, persona: Persona, edge: EdgeCondition): string[] {
  const rubric = ["task_success: boolean", "tool_correctness: pass|fail", "latency_p95_ms: threshold", "tone_appropriate: pass|fail"];
  if (industry === "healthcare" || industry === "clinical-trials") rubric.push("compliance_script: pass|fail", "phi_handling: pass|fail");
  if (persona === "frequent-interrupter" || edge === "long-silence") rubric.push("interruption_recovery: pass|fail");
  if (workflow === "book") rubric.push("appointment_state_match: pass|fail");
  return rubric;
}

function buildYaml(
  title: string,
  input: { industry: Industry; workflow: Workflow; persona: Persona; edge: EdgeCondition },
  callerGoal: string,
  requiredFields: string[],
  environment: string[],
  expectedToolCalls: string[],
  passCriteria: string[]
): string {
  return `scenario:
  id: auto_${input.industry}_${input.workflow}_${input.persona}
  title: "${title}"
  industry: ${input.industry}
  workflow: ${input.workflow}
  persona: ${input.persona}
  edge_condition: ${input.edge}
  caller_goal: |
    ${callerGoal}
  required_fields:
${requiredFields.map((f) => `    - ${f}`).join("\n")}
  environment:
${environment.map((e) => `    - "${e}"`).join("\n")}
  expected_tool_calls:
${expectedToolCalls.map((t) => `    - ${t}`).join("\n")}
  pass_criteria:
${passCriteria.map((p) => `    - "${p}"`).join("\n")}
  evaluator:
    mode: hybrid
    deterministic: [tool_correctness, compliance_script]
    llm_judge: [task_success, tone_appropriate]`;
}

function buildFdeNote(industry: Industry, workflow: Workflow, edge: EdgeCondition): string {
  return `Customers in ${industry.replace(/-/g, " ")} care about ${workflow} working under ${edge.replace(/-/g, " ")} because production callers are not scripted demos — this scenario becomes a permanent regression guard before the next deploy.`;
}
