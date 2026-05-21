import type { PrepModule } from "@/lib/types";

export const frontendModule: PrepModule = {
  id: "frontend",
  title: "Frontend and Product Engineering",
  description:
    "Product-engineering prep for turning calls, audio, transcripts, traces, evals, and customer workflows into crisp UI.",
  topics: [
    {
      id: "debug-call-ui",
      title: "Debug a voice call UI",
      confidence: "inferred",
      tags: ["debugger", "product"],
      beginner:
        "A good debugger shows what happened in a call without making users inspect five systems.",
      technical:
        "Use time-synced lanes for audio waveform, diarized transcript, trace spans, tool calls, latency annotations, and evaluator evidence. The audio element is the time source.",
      interviewAnswer:
        "I would build the call debugger as a time-synchronized view: waveform, transcript, trace spans, tool calls, and eval evidence. Clicking any lane seeks the others to the same moment.",
      fdeAngle:
        "This is the UI equivalent of 'what happened?' in 30 seconds for a customer engineer.",
      followUps: ["How would you virtualize long transcripts?", "What is the source of truth for playback time?"],
      relatedPatternIds: ["observability-first", "trace-linked-evals"],
    },
    {
      id: "results-dashboard",
      title: "Evaluation results dashboard",
      confidence: "industry-pattern",
      tags: ["dashboard", "evals"],
      beginner:
        "The dashboard should explain pass/fail, trends, and what to fix next.",
      technical:
        "Show run summary, baseline diff, failure clusters, metric breakdown, per-call drilldown, artifact links, and exportable reports.",
      interviewAnswer:
        "A pass rate alone is not enough. The dashboard should cluster failures by workflow, metric, and layer so the user can decide whether to change the prompt, tool, stack, or deployment gate.",
      fdeAngle:
        "Stakeholders need different views: engineering needs traces, QA needs cases, compliance needs evidence, executives need risk trends.",
      followUps: ["How do you design for multiple personas?", "What goes above the fold?"],
      relatedPatternIds: ["detailed-reports", "outcome-based-eval"],
    },
    {
      id: "next-app-router",
      title: "Next.js App Router interview basics",
      confidence: "industry-pattern",
      tags: ["nextjs", "react"],
      beginner:
        "Next.js App Router uses server components by default and client components only where interactivity is needed.",
      technical:
        "Use Server Components for fetching static/run data, Client Components for playback, tabs, filters, and charts. Keep secrets server-side and avoid lifting use client unnecessarily.",
      interviewAnswer:
        "I would default to Server Components for data-heavy pages and isolate interactive pieces like audio playback, filters, and chart controls into client components.",
      fdeAngle:
        "This keeps dashboard pages fast and maintainable while supporting rich interaction for debugging.",
      followUps: ["What causes hydration mismatches?", "How do you avoid bundling secrets?"],
      relatedPatternIds: ["debugger-ui"],
    },
    {
      id: "audio-playback",
      title: "Audio playback and waveform UX",
      confidence: "industry-pattern",
      tags: ["audio", "ux"],
      beginner:
        "Users need to listen to the failed moment without replaying the whole call.",
      technical:
        "Use a single audio element as the timing source, lazy-load waveform data, sync transcript word timestamps, and prefetch around seek targets.",
      interviewAnswer:
        "For audio UX I would optimize around fast seeking to evidence. Eval failures should jump directly to the relevant audio segment, transcript span, and trace event.",
      fdeAngle:
        "This turns manual review from a 10-minute listening task into a 30-second inspection.",
      followUps: ["How do you handle huge audio files?", "How do you sync transcript timestamps?"],
      relatedPatternIds: ["audio-native-eval", "trace-linked-evals"],
    },
    {
      id: "comparison-mode",
      title: "Before/after comparison mode",
      confidence: "industry-pattern",
      tags: ["regression", "ux"],
      beginner:
        "Users need to compare a production failure with the replay after a fix.",
      technical:
        "Show two calls side by side with aligned timeline, transcript diff, tool-call diff, metric deltas, and evaluator rationale changes.",
      interviewAnswer:
        "Comparison mode is critical for regression workflows. The product should answer: did the new version fix the original failure, and did it introduce any new risk?",
      fdeAngle:
        "This helps customers justify prompt changes or release signoff across teams.",
      followUps: ["How do you diff nondeterministic conversations?", "What metric deltas matter?"],
      relatedPatternIds: ["production-replay", "cicd-gates"],
    },
    {
      id: "scenario-management-ui",
      title: "Scenario management UX",
      confidence: "inferred",
      tags: ["scenarios", "product"],
      beginner:
        "Users need to see, edit, tag, and run generated test scenarios.",
      technical:
        "Scenario lists need filters by workflow, persona, edge case, language, status, suite, customer config, and source: generated, manual, or production replay.",
      interviewAnswer:
        "Generated scenarios need human review loops. I would make source, confidence, rubric, and expected outcome visible so customers trust the suite.",
      fdeAngle:
        "This is how FDEs turn discovery notes into maintainable QA coverage.",
      followUps: ["How would you prevent scenario sprawl?", "What bulk actions matter?"],
      relatedPatternIds: ["auto-scenario-generation", "config-driven-scenarios"],
    },
    {
      id: "large-tables",
      title: "Large tables and filtering",
      confidence: "industry-pattern",
      tags: ["performance", "tables"],
      beginner:
        "A test run can have thousands of calls, so tables must stay fast.",
      technical:
        "Use server-side filtering/pagination for huge datasets, TanStack Table for state, virtualized rows, stable query params, and debounced search.",
      interviewAnswer:
        "I would avoid fetching every call artifact into the client. The run table should query summarized metadata first, then lazy-load details when expanded.",
      fdeAngle:
        "Performance is part of customer trust. A QA dashboard that freezes during a failed deploy is not credible.",
      followUps: ["Server vs client filtering?", "How do you handle CSV/PDF export?"],
      relatedPatternIds: ["detailed-reports"],
    },
    {
      id: "rbac-ux",
      title: "RBAC UX for compliance teams",
      confidence: "documented",
      tags: ["security", "ux"],
      beginner:
        "Different roles should see different call data and actions.",
      technical:
        "UI should reflect permissions for production artifacts, PHI, exports, reruns, overrides, and contractor test-only access. Hide destructive actions and explain locked states.",
      interviewAnswer:
        "RBAC is both backend enforcement and product clarity. The UI should make it obvious why a user can or cannot access production PHI or override an eval score.",
      fdeAngle:
        "This matters because Hamming sells into healthcare and enterprise compliance workflows.",
      followUps: ["How do you avoid leaking data in client bundles?", "What should audit logs show?"],
      relatedPatternIds: ["rbac-isolation", "audit-siem"],
      websiteRef: "RBAC ensures contractors only access testing environments",
    },
    {
      id: "reports",
      title: "PDF and stakeholder reports",
      confidence: "documented",
      tags: ["reports", "stakeholders"],
      beginner:
        "Reports let nontechnical stakeholders sign off on quality.",
      technical:
        "Reports should include run summary, pass/fail, metric thresholds, compliance evidence, representative failures, trend deltas, and links back to artifacts.",
      interviewAnswer:
        "Reports are not just export buttons. For QA signoff and compliance, they package evidence in a format stakeholders can share outside the engineering dashboard.",
      fdeAngle:
        "A good report can become the artifact that moves a pilot to production.",
      followUps: ["What does compliance need in a report?", "How would you generate it?"],
      relatedPatternIds: ["detailed-reports"],
      websiteRef: "Detailed reports",
    },
    {
      id: "activation-flow",
      title: "Activation flow design",
      confidence: "documented",
      tags: ["onboarding", "product"],
      beginner:
        "The product should get users from 'we should test this' to a real report quickly.",
      technical:
        "Activation likely includes import agent, choose workflow, generate scenario suite, run smoke calls, review failures, and invite stakeholders.",
      interviewAnswer:
        "I would optimize onboarding around a first meaningful test report. The fewer decisions required before the first evidence, the stronger the activation.",
      fdeAngle:
        "This maps directly to Hamming's public under-10-minute first test report promise.",
      followUps: ["What do you defer until later?", "How do you handle a failed integration?"],
      relatedPatternIds: ["auto-scenario-generation", "agent-import"],
      websiteRef: "First test report in under 10 mins",
    },
  ],
};
