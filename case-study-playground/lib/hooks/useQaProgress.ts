"use client";

import { useCallback, useEffect, useState } from "react";

const KEY = "hamming-voice-qa-progress-v1";

type QaProgress = {
  lessonsCompleted: Record<string, boolean>;
  theoryRead: Record<string, boolean>;
  quizCorrect: Record<string, boolean>;
  flashcardsKnown: Record<string, boolean>;
  drillsDone: Record<string, boolean>;
};

const empty: QaProgress = {
  lessonsCompleted: {},
  theoryRead: {},
  quizCorrect: {},
  flashcardsKnown: {},
  drillsDone: {},
};

function read(): QaProgress {
  if (typeof window === "undefined") return empty;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty;
    return { ...empty, ...JSON.parse(raw) };
  } catch {
    return empty;
  }
}

function write(p: QaProgress) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(p));
}

export function useQaProgress() {
  const [progress, setProgress] = useState<QaProgress>(empty);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setProgress(read());
    setHydrated(true);
  }, []);

  const update = useCallback((fn: (p: QaProgress) => QaProgress) => {
    setProgress(prev => {
      const next = fn(prev);
      write(next);
      return next;
    });
  }, []);

  const markTheoryRead = useCallback(
    (slug: string, blockIndex: number) => {
      update(p => ({ ...p, theoryRead: { ...p.theoryRead, [`${slug}:${blockIndex}`]: true } }));
    },
    [update],
  );

  const markQuiz = useCallback(
    (qid: string, correct: boolean) => {
      update(p => ({ ...p, quizCorrect: { ...p.quizCorrect, [qid]: correct } }));
    },
    [update],
  );

  const toggleFlashcard = useCallback(
    (cardId: string, known: boolean) => {
      update(p => ({ ...p, flashcardsKnown: { ...p.flashcardsKnown, [cardId]: known } }));
    },
    [update],
  );

  const markDrillDone = useCallback(
    (drillId: string) => {
      update(p => ({ ...p, drillsDone: { ...p.drillsDone, [drillId]: true } }));
    },
    [update],
  );

  const markLessonComplete = useCallback(
    (slug: string) => {
      update(p => ({ ...p, lessonsCompleted: { ...p.lessonsCompleted, [slug]: true } }));
    },
    [update],
  );

  const reset = useCallback(() => {
    write(empty);
    setProgress(empty);
  }, []);

  return {
    progress,
    hydrated,
    markTheoryRead,
    markQuiz,
    toggleFlashcard,
    markDrillDone,
    markLessonComplete,
    reset,
  };
}
