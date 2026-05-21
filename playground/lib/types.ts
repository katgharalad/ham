export type TheoryBlock = {
  heading: string;
  body: string; // markdown-lite (paragraphs separated by \n\n; **bold**, `code`, lists with "- ")
};

export type Analogy = {
  title: string;
  analogy: string; // "In English X is like Y because..."
  technicalMap: string; // "X.foo == Y.bar"
};

export type Example = {
  title: string;
  description: string;
  code?: string;
  language?: string;
};

export type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty?: "easy" | "medium" | "hard";
};

export type SystemDesign = {
  id: string;
  title: string;
  prompt: string;
  constraints?: string[];
  hints: string[];
  scaffold: string[]; // bullet-by-bullet strong answer
  followups: string[];
};

export type Flashcard = {
  id: string;
  module: string;
  front: string;
  back: string;
};

export type ModuleContent = {
  slug: string;
  title: string;
  emoji?: string;
  oneLineWhy: string;
  estimatedMinutes: number;
  role: "both" | "backend" | "product";
  theory: TheoryBlock[];
  analogies: Analogy[];
  examples: Example[];
  quiz: QuizQuestion[];
  systemDesigns: SystemDesign[];
  readAloud: string[];
  flashcards: Flashcard[];
};
