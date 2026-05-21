"use client";

import { Sidebar, MobileNav } from "@/components/Sidebar";
import { ArchitectureMap } from "@/components/ArchitectureMap";
import { BuildItYourselfRoadmaps } from "@/components/BuildItYourselfRoadmaps";
import { CaseComparisonMode } from "@/components/CaseComparisonMode";
import { CaseStudyExplorer } from "@/components/CaseStudyExplorer";
import { EvaluationDashboard } from "@/components/EvaluationDashboard";
import { FdeBusinessLens } from "@/components/FdeBusinessLens";
import { InterviewPrepMode } from "@/components/InterviewPrepMode";
import { LandingMentalModel } from "@/components/LandingMentalModel";
import { LoadTestingVisualizer } from "@/components/LoadTestingVisualizer";
import { PatternsLibrary } from "@/components/PatternsLibrary";
import { VoiceQaAcademy } from "@/components/qaAcademy/VoiceQaAcademy";
import { ScenarioGeneratorPlayground } from "@/components/ScenarioGeneratorPlayground";
import { SequentialCallSimulator } from "@/components/SequentialCallSimulator";
import { TechnicalWorkflowPlayground } from "@/components/TechnicalWorkflowPlayground";
import { TraceExplorer } from "@/components/TraceExplorer";
import { VoiceAgentFundamentals } from "@/components/VoiceAgentFundamentals";
import { IndustryMetricsSection } from "@/components/IndustryMetricsSection";
import type { SectionId } from "@/lib/types";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

const SECTION_TITLES: Record<SectionId, string> = {
  landing: "Landing / Mental Model",
  fundamentals: "Voice Agent Fundamentals",
  cases: "Case Study Explorer",
  workflow: "Technical Workflow Playground",
  sequential: "Sequential Calling Simulator",
  scenarios: "Scenario Generator Playground",
  evaluation: "Evaluation & QA Dashboard",
  load: "Load Testing Visualizer",
  traces: "Observability / Trace Explorer",
  architecture: "Architecture Map",
  fde: "FDE Business Lens",
  metrics: "Industry Metrics Library",
  compare: "Case Comparison Mode",
  roadmaps: "Build-It-Yourself Roadmaps",
  interview: "Interview Prep Mode",
  patterns: "Patterns Library",
  "voice-qa": "Voice Agent QA Academy",
};

function SectionContent({ id }: { id: SectionId }) {
  switch (id) {
    case "landing":
      return <LandingMentalModel />;
    case "fundamentals":
      return <VoiceAgentFundamentals />;
    case "cases":
      return <CaseStudyExplorer />;
    case "workflow":
      return <TechnicalWorkflowPlayground />;
    case "sequential":
      return <SequentialCallSimulator />;
    case "scenarios":
      return <ScenarioGeneratorPlayground />;
    case "evaluation":
      return <EvaluationDashboard />;
    case "load":
      return <LoadTestingVisualizer />;
    case "traces":
      return <TraceExplorer />;
    case "architecture":
      return <ArchitectureMap />;
    case "fde":
      return <FdeBusinessLens />;
    case "metrics":
      return <IndustryMetricsSection />;
    case "compare":
      return <CaseComparisonMode />;
    case "roadmaps":
      return <BuildItYourselfRoadmaps />;
    case "interview":
      return <InterviewPrepMode />;
    case "patterns":
      return <PatternsLibrary />;
    case "voice-qa":
      return <VoiceQaAcademy />;
    default:
      return null;
  }
}

export function AppShell() {
  const [section, setSection] = useState<SectionId>("landing");

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <div className="hidden lg:block">
        <Sidebar active={section} onSelect={setSection} />
      </div>
      <div className="flex min-h-screen flex-1 flex-col">
        <MobileNav active={section} onSelect={setSection} />
        <header className="gradient-mesh border-b border-border px-4 py-5 md:px-8">
          <p className="text-xs text-muted-foreground">Section</p>
          <h2 className="text-xl font-semibold tracking-tight md:text-2xl">{SECTION_TITLES[section]}</h2>
        </header>
        <main className="flex-1 overflow-y-auto px-4 py-6 md:px-8 md:py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={section}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <SectionContent id={section} />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
