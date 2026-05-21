import { foundationLesson } from "./00-foundation";
import { hammingTestingGuideLesson } from "./01-hamming-testing-guide";
import { hammingRegressionLesson } from "./02-hamming-regression";
import { langfuseSimulationLesson } from "./03-langfuse-simulation";
import { braintrustVoiceLesson } from "./04-braintrust-voice";
import { braintrustAgentEvalLesson } from "./05-braintrust-agent-eval";
import { covalThreeLayerLesson } from "./06-coval-three-layer";
import { covalConversationalLesson } from "./07-coval-conversational";
import { mlflowMultiturnLesson } from "./08-mlflow-multiturn";
import { capstoneInterviewLesson } from "./09-capstone-interview";
import type { QaLesson } from "@/lib/voiceQaTypes";

export const VOICE_QA_LESSONS: QaLesson[] = [
  foundationLesson,
  hammingTestingGuideLesson,
  hammingRegressionLesson,
  langfuseSimulationLesson,
  braintrustVoiceLesson,
  braintrustAgentEvalLesson,
  covalThreeLayerLesson,
  covalConversationalLesson,
  mlflowMultiturnLesson,
  capstoneInterviewLesson,
];

export const VOICE_QA_CURRICULUM = {
  title: "Voice Agent QA Academy",
  subtitle: "From zero → Hamming, Langfuse, Braintrust, Coval, MLflow → interview lab",
  totalMinutes: VOICE_QA_LESSONS.reduce((s, l) => s + l.estimatedMinutes, 0),
  sources: [
    { name: "Hamming — Voice Agent Testing Guide", url: "https://hamming.ai/resources/voice-agent-testing-guide" },
    { name: "Hamming — AI Voice Agent Regression Testing", url: "https://hamming.ai/blog/ai-voice-agent-regression-testing" },
    { name: "Langfuse — Multi-Turn Simulation", url: "https://langfuse.com/guides/cookbook/example_simulated_multi_turn_conversations" },
    { name: "Braintrust — How to Evaluate Voice Agents", url: "https://www.braintrust.dev/articles/how-to-evaluate-voice-agents" },
    { name: "Braintrust — Agent Evaluation", url: "https://www.braintrust.dev/articles/agent-evaluation" },
    {
      name: "Coval — Three-Layer Testing Framework",
      url: "https://www.coval.ai/blog/the-three-layer-testing-framework-for-voice-ai-regression-adversarial-and-production-derived",
    },
    { name: "Coval — Conversational AI Testing", url: "https://www.coval.ai/blog/conversational-ai-testing" },
    { name: "MLflow — Conversation Simulation", url: "https://mlflow.org/docs/latest/genai/eval-monitor/running-evaluation/conversation-simulation/" },
  ],
} as const;

export function getLessonBySlug(slug: string): QaLesson | undefined {
  return VOICE_QA_LESSONS.find(l => l.slug === slug);
}
