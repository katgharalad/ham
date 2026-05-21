import type { PrepModule } from "@/lib/types";

export const fdeBusinessModule: PrepModule = {
  id: "fde-business",
  title: "FDE and Business Strategy",
  description:
    "Forward Deployed Engineer prep: discovery, proof-of-value, stakeholder framing, ROI, deployment risk, and vertical-specific language.",
  topics: [
    {
      id: "fde-role",
      title: "What an FDE does at Hamming",
      confidence: "fde-assumption",
      tags: ["role", "fde"],
      beginner:
        "An FDE turns a customer's messy workflow into a working product deployment.",
      technical:
        "That means integrating the customer's stack, mapping workflows into scenarios, defining eval rubrics, debugging traces, and feeding product gaps back to engineering.",
      interviewAnswer:
        "In this context, an FDE understands the customer workflow, converts it into testable scenarios and metrics, gets the integration working, and proves value with real failures or risk reduction.",
      fdeAngle:
        "The core skill is translating between buyer pain, technical constraints, and product changes.",
      followUps: ["What would you do in week one?", "How do you know a pilot succeeded?"],
      relatedPatternIds: ["custom-metrics", "production-replay"],
    },
    {
      id: "discovery-cto",
      title: "CTO / VP Engineering discovery",
      confidence: "fde-assumption",
      tags: ["discovery", "engineering"],
      beginner:
        "Engineering leaders care about reliability, velocity, and debugging.",
      technical:
        "Ask about deploy cadence, prompt/model change process, trace coverage, agent stack, release gates, incident history, and production replay workflow.",
      interviewAnswer:
        "For engineering discovery I would ask: what breaks when you change prompts, how do you reproduce failed calls, what traces exist per call, and what would block a release today?",
      fdeAngle:
        "This gets you from generic demo to concrete integration and release-gate requirements.",
      followUps: ["What if they have no traces?", "How do you prioritize workflows?"],
      relatedPatternIds: ["cicd-gates", "otel-ingestion"],
    },
    {
      id: "discovery-ops",
      title: "Support and operations discovery",
      confidence: "fde-assumption",
      tags: ["discovery", "operations"],
      beginner:
        "Ops leaders care about call volume, escalations, and customer experience.",
      technical:
        "Ask for high-volume call types, failure dispositions, manual QA hours, escalation rules, containment targets, and post-call review process.",
      interviewAnswer:
        "For operations I would ask which call types drive volume, where agents fail most often, how much manual QA exists, and which metrics decide if automation is successful.",
      fdeAngle:
        "This frames Hamming as both QA automation and customer-experience risk reduction.",
      followUps: ["What metrics do ops own?", "How do you quantify manual QA savings?"],
      relatedPatternIds: ["outcome-based-eval", "detailed-reports"],
    },
    {
      id: "discovery-compliance",
      title: "Compliance and healthcare discovery",
      confidence: "documented",
      tags: ["compliance", "healthcare"],
      beginner:
        "Compliance teams need proof the agent followed rules.",
      technical:
        "Ask prohibited claims, required disclosures, escalation rules, PHI handling, retention, audit exports, BAA, single-tenant needs, and human override process.",
      interviewAnswer:
        "For healthcare I would lead with patient safety and evidence. The important questions are what the agent must say, what it must never say, what needs escalation, and how audit proof is retained.",
      fdeAngle:
        "This maps to Grove, Synthpop, Basata, and NextDimensionAI stories.",
      followUps: ["What would be in a compliance report?", "What should be deterministic?"],
      relatedPatternIds: ["compliance-eval", "audit-siem", "single-tenant-kms"],
      websiteRef: "SOC 2 Type II; HIPAA (BAA available)",
    },
    {
      id: "roi-frame",
      title: "ROI framing",
      confidence: "fde-assumption",
      tags: ["roi", "business"],
      beginner:
        "Hamming saves manual QA time and reduces bad deployments.",
      technical:
        "ROI inputs include manual calls/week, minutes/call, QA hourly cost, versions/month, failed deployment cost, automation percentage, and cost per scenario.",
      interviewAnswer:
        "I would frame ROI in three buckets: manual QA hours saved, faster release cycles, and avoided production incidents. The exact dollar model should be directional unless the customer provides actual costs.",
      fdeAngle:
        "A strong proof-of-value ties one pilot workflow to time saved and risk reduced.",
      followUps: ["What data do you need to calculate ROI?", "How do you avoid overpromising?"],
      relatedPatternIds: ["detailed-reports", "cicd-gates"],
    },
    {
      id: "deployment-plan",
      title: "Pilot deployment plan",
      confidence: "fde-assumption",
      tags: ["pilot", "deployment"],
      beginner:
        "Start small with the most painful workflow, prove value, then expand.",
      technical:
        "Sequence: pick top workflow, connect agent path, import/generate scenarios, run baseline suite, tune rubrics, set release gate, enable production monitoring, add replayed failures.",
      interviewAnswer:
        "I would not start with every call type. I would choose a high-risk workflow, produce a baseline report quickly, align the rubric with the customer, then expand to CI/CD and production replay.",
      fdeAngle:
        "This keeps implementation credible and avoids a giant unfocused pilot.",
      followUps: ["What workflow first?", "When do you add load testing?"],
      relatedPatternIds: ["auto-scenario-generation", "production-replay"],
    },
    {
      id: "stakeholder-pitches",
      title: "Stakeholder-specific pitch",
      confidence: "fde-assumption",
      tags: ["sales", "communication"],
      beginner:
        "Different stakeholders care about different outcomes.",
      technical:
        "CTO: release gates and traces. Ops: containment and FCR. QA: coverage and reports. Compliance: evidence and auditability. Product: top workflow success.",
      interviewAnswer:
        "I would tailor the pitch: engineering gets regression infrastructure, QA gets coverage and less manual review, compliance gets audit evidence, and operations gets fewer failed calls.",
      fdeAngle:
        "This is key to selling a technical platform into cross-functional teams.",
      followUps: ["How would you pitch a founder?", "What objection would compliance raise?"],
      relatedPatternIds: ["detailed-reports", "rbac-isolation"],
      websiteRef: "Built for cross-functional teams",
    },
    {
      id: "vertical-drive-thru",
      title: "Drive-thru vertical framing",
      confidence: "documented",
      tags: ["vertical", "drive-thru"],
      beginner:
        "Drive-thru agents face noise, accents, rush hour, allergies, and fast orders.",
      technical:
        "Test dietary restrictions, menu codes, crosstalk, background noise, upsell logic, rush-hour concurrency, and allergy escalation.",
      interviewAnswer:
        "For drive-thru, I would emphasize environment realism: noise, accents, rush-hour concurrency, order modifications, and allergies. The risk is not only wrong text; it is unsafe or wrong orders.",
      fdeAngle:
        "This is a strong example of voice being much harder than chat because the physical world matters.",
      followUps: ["How would you generate drive-thru scenarios?", "What metric matters most?"],
      relatedPatternIds: ["persona-variation", "load-concurrency"],
      websiteRef: "Drive-thrus: simulate rush hour, accents, and dietary restrictions",
    },
    {
      id: "vertical-appointment",
      title: "Appointment scheduling framing",
      confidence: "documented",
      tags: ["vertical", "scheduling"],
      beginner:
        "Scheduling agents must book, reschedule, cancel, and verify details accurately.",
      technical:
        "Test timezone handling, calendar conflicts, backend state, verification calls, no-shows, reminder logic, and wrong-record protection.",
      interviewAnswer:
        "For scheduling, the key is backend truth. The agent can sound correct while failing to update the calendar, so I would test the full lifecycle and assert backend state.",
      fdeAngle:
        "This maps directly to Mia Labs and healthcare scheduling buyers.",
      followUps: ["How do you test reschedule?", "How do you avoid wrong customer records?"],
      relatedPatternIds: ["stateful-multi-call", "deterministic-state-assertions"],
      websiteRef: "Appointment Scheduling",
    },
    {
      id: "vertical-clinical",
      title: "Clinical trial and healthcare framing",
      confidence: "documented",
      tags: ["vertical", "healthcare"],
      beginner:
        "Healthcare calls require safety, trust, and compliance evidence.",
      technical:
        "Test eligibility screening, consent, required disclaimers, prohibited advice, emergency escalation, PHI handling, and audit trails.",
      interviewAnswer:
        "For clinical workflows I would emphasize patient safety: the agent must collect correct information, avoid prohibited medical claims, escalate when required, and leave audit evidence.",
      fdeAngle:
        "This maps to Grove AI and Synthpop: quality monitoring is both product value and risk reduction.",
      followUps: ["What should be deterministic?", "What would you show compliance?"],
      relatedPatternIds: ["compliance-eval", "audit-siem"],
      websiteRef: "Clinical Trials; Phone Follow-Ups",
    },
  ],
};
