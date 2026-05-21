import type { SourceConfidence } from "@/lib/types";

export type QaTheoryBlock = {
  heading: string;
  body: string;
  confidence?: SourceConfidence;
};

export type QaWorkedExample = {
  id: string;
  title: string;
  scenario: string;
  walkthrough: string;
};

export type QaCommonMistake = {
  mistake: string;
  why: string;
  instead: string;
};

export type QaFurtherReading = {
  label: string;
  url: string;
};

export type QaQuizQuestion = {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty?: "easy" | "medium" | "hard";
};

export type QaPracticeDrill = {
  id: string;
  title: string;
  prompt: string;
  timeMinutes: number;
  successCriteria: string[];
};

export type QaFlashcard = {
  id: string;
  front: string;
  back: string;
};

export type QaInterviewQuestion = {
  id: string;
  question: string;
  category: "system-design" | "technical" | "fde" | "behavioral";
  difficulty: "medium" | "hard";
  hints: string[];
  strongAnswer: string[];
  followUps: string[];
  /** Framed for interviews where AI tooling is allowed */
  aiAgentTip?: string;
};

export type QaLesson = {
  slug: string;
  order: number;
  title: string;
  emoji: string;
  sourceLabel: string;
  sourceUrl?: string;
  oneLineWhy: string;
  estimatedMinutes: number;
  phase: "foundation" | "core" | "advanced" | "capstone";
  /** What you should already know before starting. */
  prerequisites?: string[];
  /** Concrete capabilities the student should leave with. */
  learningObjectives: string[];
  theory: QaTheoryBlock[];
  /** Step-by-step worked problems showing how to apply the theory. */
  workedExamples?: QaWorkedExample[];
  /** Common mistakes students/engineers make and what to do instead. */
  commonMistakes?: QaCommonMistake[];
  keyTakeaways: string[];
  interviewBullets: string[];
  readAloud: string[];
  quiz: QaQuizQuestion[];
  practice: QaPracticeDrill[];
  flashcards: QaFlashcard[];
  interviewQuestions?: QaInterviewQuestion[];
  furtherReading?: QaFurtherReading[];
};
