"use client";
import { useEffect, useState, useCallback } from "react";

const KEY = "hamming-study-progress-v1";

type Progress = {
  modulesCompleted: Record<string, boolean>;
  theoryRead: Record<string, boolean>; // `${slug}:${i}`
  quizCorrect: Record<string, boolean>; // questionId
  flashcardsKnown: Record<string, boolean>; // cardId
};

const empty: Progress = {
  modulesCompleted: {},
  theoryRead: {},
  quizCorrect: {},
  flashcardsKnown: {},
};

function read(): Progress {
  if (typeof window === "undefined") return empty;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty;
    return { ...empty, ...JSON.parse(raw) };
  } catch {
    return empty;
  }
}

function write(p: Progress) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(p));
}

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(empty);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setProgress(read());
    setHydrated(true);
  }, []);

  const update = useCallback((fn: (p: Progress) => Progress) => {
    setProgress(prev => {
      const next = fn(prev);
      write(next);
      return next;
    });
  }, []);

  const markTheoryRead = useCallback((slug: string, i: number) => {
    update(p => ({ ...p, theoryRead: { ...p.theoryRead, [`${slug}:${i}`]: true } }));
  }, [update]);

  const markQuiz = useCallback((qid: string, correct: boolean) => {
    update(p => ({ ...p, quizCorrect: { ...p.quizCorrect, [qid]: correct } }));
  }, [update]);

  const toggleFlashcard = useCallback((cardId: string, known: boolean) => {
    update(p => ({ ...p, flashcardsKnown: { ...p.flashcardsKnown, [cardId]: known } }));
  }, [update]);

  const reset = useCallback(() => {
    write(empty);
    setProgress(empty);
  }, []);

  return { progress, hydrated, markTheoryRead, markQuiz, toggleFlashcard, reset };
}
