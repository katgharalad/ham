import type { ModuleContent, QuizQuestion, Flashcard, SystemDesign } from "@/lib/types";
import { voiceArchitecture } from "./01-voice-architecture";
import { livekit } from "./02-livekit";
import { pipecat } from "./03-pipecat";
import { temporal } from "./04-temporal";
import { distributedSystems } from "./05-distributed-systems";
import { otel } from "./06-otel";
import { llmEvals } from "./07-llm-evals";
import { postgres } from "./08-postgres";
import { nextjs } from "./09-nextjs";
import { hamming } from "./10-hamming";

export const modules: ModuleContent[] = [
  hamming,
  voiceArchitecture,
  llmEvals,
  livekit,
  pipecat,
  temporal,
  distributedSystems,
  otel,
  postgres,
  nextjs,
];

export const modulesBySlug: Record<string, ModuleContent> = Object.fromEntries(
  modules.map(m => [m.slug, m]),
);

export const allQuizQuestions: Array<QuizQuestion & { module: string; moduleTitle: string }> =
  modules.flatMap(m => m.quiz.map(q => ({ ...q, module: m.slug, moduleTitle: m.title })));

export const allFlashcards: Flashcard[] = modules.flatMap(m => m.flashcards);

export const allSystemDesigns: Array<SystemDesign & { module: string; moduleTitle: string }> =
  modules.flatMap(m => m.systemDesigns.map(s => ({ ...s, module: m.slug, moduleTitle: m.title })));

export function totalCounts() {
  return {
    modules: modules.length,
    theoryBlocks: modules.reduce((a, m) => a + m.theory.length, 0),
    analogies: modules.reduce((a, m) => a + m.analogies.length, 0),
    examples: modules.reduce((a, m) => a + m.examples.length, 0),
    quizQuestions: allQuizQuestions.length,
    flashcards: allFlashcards.length,
    systemDesigns: allSystemDesigns.length,
    readAloudLines: modules.reduce((a, m) => a + m.readAloud.length, 0),
  };
}
