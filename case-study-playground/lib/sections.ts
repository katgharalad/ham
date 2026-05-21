import type { SectionId } from "@/lib/types";
import {
  BookOpen,
  Building2,
  GitCompare,
  Layers,
  LayoutDashboard,
  LineChart,
  Map,
  GraduationCap,
  MessageSquare,
  Phone,
  Route,
  Sparkles,
  Target,
  Workflow,
  Wrench,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type NavSection = {
  id: SectionId;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  group: string;
};

export const NAV_SECTIONS: NavSection[] = [
  { id: "landing", label: "Landing / Mental Model", shortLabel: "Home", icon: Sparkles, group: "Start" },
  { id: "fundamentals", label: "Voice Agent Fundamentals", shortLabel: "Basics", icon: BookOpen, group: "Start" },
  { id: "cases", label: "Case Study Explorer", shortLabel: "Cases", icon: Building2, group: "Cases" },
  { id: "workflow", label: "Technical Workflow Playground", shortLabel: "Workflow", icon: Workflow, group: "Interactive" },
  { id: "sequential", label: "Sequential Calling Simulator", shortLabel: "Sequential", icon: Phone, group: "Interactive" },
  { id: "scenarios", label: "Scenario Generator", shortLabel: "Scenarios", icon: Wrench, group: "Interactive" },
  { id: "evaluation", label: "Evaluation & QA Dashboard", shortLabel: "Evals", icon: LayoutDashboard, group: "Interactive" },
  { id: "load", label: "Load Testing Visualizer", shortLabel: "Load", icon: LineChart, group: "Interactive" },
  { id: "traces", label: "Observability / Trace Explorer", shortLabel: "Traces", icon: Zap, group: "Interactive" },
  { id: "architecture", label: "Architecture Map", shortLabel: "Architecture", icon: Map, group: "Systems" },
  { id: "fde", label: "FDE Business Lens", shortLabel: "FDE Lens", icon: Target, group: "Business" },
  { id: "metrics", label: "Industry Metrics Library", shortLabel: "Metrics", icon: LineChart, group: "Business" },
  { id: "compare", label: "Case Comparison Mode", shortLabel: "Compare", icon: GitCompare, group: "Cases" },
  { id: "roadmaps", label: "Build-It-Yourself Roadmaps", shortLabel: "Roadmaps", icon: Route, group: "Engineering" },
  { id: "interview", label: "Interview Prep Mode", shortLabel: "Interview", icon: MessageSquare, group: "Prep" },
  { id: "patterns", label: "Patterns Library", shortLabel: "Patterns", icon: Layers, group: "Prep" },
  {
    id: "voice-qa",
    label: "Voice Agent QA Academy",
    shortLabel: "QA Academy",
    icon: GraduationCap,
    group: "Prep",
  },
];

export const SECTION_GROUPS = ["Start", "Cases", "Interactive", "Systems", "Business", "Engineering", "Prep"];
