import type { SequentialStep } from "@/lib/types";

export type AppointmentState = {
  caller_name: string;
  vehicle: string;
  appointment_exists: boolean;
  appointment_time: string | null;
  appointment_status: "none" | "booked" | "rescheduled" | "cancelled";
  last_call_result: "pass" | "fail" | null;
  evaluator_notes: string[];
};

export const INITIAL_STATE: AppointmentState = {
  caller_name: "Alex Johnson",
  vehicle: "2021 Honda Civic",
  appointment_exists: false,
  appointment_time: null,
  appointment_status: "none",
  last_call_result: null,
  evaluator_notes: [],
};

export const SEQUENTIAL_STEPS: SequentialStep[] = [
  {
    id: "book",
    title: "1. Book appointment",
    callerObjective: "Schedule service for Tuesday 10am.",
    transcript:
      "Caller: I'd like to book service for my Civic next Tuesday at 10.\nAgent: I have Tuesday 10:00 AM available. Should I confirm?\nCaller: Yes.\nAgent: You're booked for Tuesday at 10 AM.",
    expectedBackendState: { appointment_exists: true, appointment_time: "2026-05-26T10:00:00", appointment_status: "booked" },
    evaluatorCheck: "create_appointment tool succeeded; DMS shows booked slot",
    technicalExplanation: "First call in chain must write backend state, not only verbal confirmation.",
    fdeExplanation: "Dealership customer needs proof the DMS updated — not just a polite agent.",
    happyPass: true,
    failureExplanation: "Failure: agent confirms verbally but create_appointment never called.",
  },
  {
    id: "verify-book",
    title: "2. Verify appointment",
    callerObjective: "Confirm existing appointment details.",
    transcript:
      "Caller: Can you confirm my appointment?\nAgent: You have service scheduled Tuesday at 10 AM for your 2021 Honda Civic.",
    expectedBackendState: { appointment_exists: true, appointment_time: "2026-05-26T10:00:00", appointment_status: "booked" },
    evaluatorCheck: "lookup_appointment matches spoken details",
    technicalExplanation: "Read-only verification call asserts state continuity from step 1.",
    fdeExplanation: "Catches drift between calls — common when CRM integration is flaky.",
    happyPass: true,
  },
  {
    id: "reschedule",
    title: "3. Reschedule appointment",
    callerObjective: "Move appointment to Wednesday 2pm.",
    transcript:
      "Caller: Move it to Wednesday at 2 instead.\nAgent: Wednesday 2 PM is available. I've rescheduled you.",
    expectedBackendState: { appointment_exists: true, appointment_time: "2026-05-27T14:00:00", appointment_status: "rescheduled" },
    evaluatorCheck: "update_appointment tool; old slot freed",
    technicalExplanation: "Stateful transition — must update same record ID from step 1.",
    fdeExplanation: "Reschedule is a top dealership pain point; manual QA rarely chains calls.",
    happyPass: true,
    failureExplanation: "Failure: agent says rescheduled but backend still shows Tuesday 10am.",
  },
  {
    id: "verify-reschedule",
    title: "4. Verify reschedule",
    callerObjective: "Confirm new time.",
    transcript: "Caller: What time is my appointment now?\nAgent: Wednesday at 2 PM.",
    expectedBackendState: { appointment_exists: true, appointment_time: "2026-05-27T14:00:00", appointment_status: "rescheduled" },
    evaluatorCheck: "Spoken time equals API appointment_time",
    technicalExplanation: "Second verification gate after mutation.",
    fdeExplanation: "Prevents 'sounded right' deploys when API lagged or wrong record updated.",
    happyPass: true,
  },
  {
    id: "cancel",
    title: "5. Cancel appointment",
    callerObjective: "Cancel the service appointment.",
    transcript:
      "Caller: I need to cancel.\nAgent: I've cancelled your appointment. You're all set.",
    expectedBackendState: { appointment_exists: false, appointment_time: null, appointment_status: "cancelled" },
    evaluatorCheck: "cancel_appointment tool; slot released in DMS",
    technicalExplanation: "Terminal mutation — state should not allow double booking.",
    fdeExplanation: "Cancellation errors create angry customers and double-booked bays.",
    happyPass: true,
    failureExplanation: "Failure: cancels wrong VIN/customer or leaves ghost appointment.",
  },
  {
    id: "verify-cancel",
    title: "6. Verify cancellation",
    callerObjective: "Confirm no appointment on file.",
    transcript: "Caller: Do I still have an appointment?\nAgent: I don't see an active appointment on your record.",
    expectedBackendState: { appointment_exists: false, appointment_time: null, appointment_status: "cancelled" },
    evaluatorCheck: "lookup_appointment returns empty; no orphaned slot",
    technicalExplanation: "Full lifecycle closed — suite passes only if end state is clean.",
    fdeExplanation: "This is the Mia Labs story: sequential calling proves workflow, not one good call.",
    happyPass: true,
  },
];

export function applyStep(state: AppointmentState, step: SequentialStep, happyPath: boolean): AppointmentState {
  const next = { ...state, evaluator_notes: [...state.evaluator_notes] };
  const pass = happyPath ? step.happyPass : !step.happyPass;
  next.last_call_result = pass ? "pass" : "fail";
  next.evaluator_notes.push(pass ? `✓ ${step.evaluatorCheck}` : `✗ ${step.failureExplanation ?? step.evaluatorCheck}`);

  if (pass) {
    Object.assign(next, step.expectedBackendState);
  } else if (step.id === "book") {
    // failure: verbal confirm, no backend
    next.appointment_exists = false;
    next.appointment_time = null;
    next.appointment_status = "none";
  } else if (step.id === "reschedule") {
    next.appointment_time = "2026-05-26T10:00:00";
    next.appointment_status = "booked";
  }

  return next;
}
