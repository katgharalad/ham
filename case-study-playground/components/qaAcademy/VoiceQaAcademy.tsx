"use client";

import { useMemo, useState } from "react";
import { VOICE_QA_CURRICULUM, VOICE_QA_LESSONS } from "@/data/voiceQaAcademy";
import { LessonView } from "./LessonView";
import { useQaProgress } from "@/lib/hooks/useQaProgress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GraduationCap, CheckCircle2, Circle } from "lucide-react";

const PHASE_LABEL: Record<string, string> = {
  foundation: "Part I — Foundation",
  core: "Part II — Core frameworks",
  advanced: "Part III — Advanced & integration",
  capstone: "Part IV — Interview lab",
};

export function VoiceQaAcademy() {
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const { progress, hydrated, reset } = useQaProgress();

  const activeIndex = VOICE_QA_LESSONS.findIndex(l => l.slug === activeSlug);
  const activeLesson = activeIndex >= 0 ? VOICE_QA_LESSONS[activeIndex] : null;

  const completedCount = VOICE_QA_LESSONS.filter(l => progress.lessonsCompleted[l.slug]).length;

  const byPhase = useMemo(() => {
    const map = new Map<string, typeof VOICE_QA_LESSONS>();
    for (const l of VOICE_QA_LESSONS) {
      const arr = map.get(l.phase) ?? [];
      arr.push(l);
      map.set(l.phase, arr);
    }
    return map;
  }, []);

  if (activeLesson) {
    return (
      <LessonView
        lesson={activeLesson}
        onBack={() => setActiveSlug(null)}
        onPrev={activeIndex > 0 ? () => setActiveSlug(VOICE_QA_LESSONS[activeIndex - 1].slug) : undefined}
        onNext={
          activeIndex < VOICE_QA_LESSONS.length - 1
            ? () => setActiveSlug(VOICE_QA_LESSONS[activeIndex + 1].slug)
            : undefined
        }
        hasPrev={activeIndex > 0}
        hasNext={activeIndex < VOICE_QA_LESSONS.length - 1}
      />
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary/15 p-2">
            <GraduationCap className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{VOICE_QA_CURRICULUM.title}</h1>
            <p className="text-muted-foreground">{VOICE_QA_CURRICULUM.subtitle}</p>
          </div>
        </div>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          One progressive track from zero to interview-ready. Each lesson includes{" "}
          <strong className="text-foreground">theory</strong>, <strong className="text-foreground">read-aloud</strong>{" "}
          lines, <strong className="text-foreground">quizzes</strong>, <strong className="text-foreground">practice drills</strong>
          , and <strong className="text-foreground">flashcards</strong>. The capstone adds timed{" "}
          <strong className="text-foreground">interview questions</strong> (AI agents allowed in practice — you still own
          the explanation).
        </p>
        {hydrated && (
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="text-muted-foreground">
              Progress: {completedCount}/{VOICE_QA_LESSONS.length} lessons · ~{VOICE_QA_CURRICULUM.totalMinutes} min
              total
            </span>
            <Button type="button" variant="ghost" size="sm" onClick={reset}>
              Reset progress
            </Button>
          </div>
        )}
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Sources covered (all eight)</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-2 sm:grid-cols-2">
            {VOICE_QA_CURRICULUM.sources.map(s => (
              <li key={s.url}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline"
                >
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {(["foundation", "core", "advanced", "capstone"] as const).map(phase => {
        const lessons = byPhase.get(phase) ?? [];
        return (
          <section key={phase} className="space-y-3">
            <h2 className="text-lg font-semibold">{PHASE_LABEL[phase]}</h2>
            <div className="grid gap-3">
              {lessons.map(l => {
                const done = progress.lessonsCompleted[l.slug];
                const quizTotal = l.quiz.length;
                const quizOk = l.quiz.filter(q => progress.quizCorrect[q.id]).length;
                return (
                  <button
                    key={l.slug}
                    type="button"
                    onClick={() => setActiveSlug(l.slug)}
                    className="flex w-full items-start gap-4 rounded-xl border border-border bg-card/50 p-4 text-left transition hover:border-primary/50 hover:bg-card"
                  >
                    <span className="text-2xl">{l.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium">{l.title}</span>
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                        ) : (
                          <Circle className="h-4 w-4 shrink-0 text-muted-foreground" />
                        )}
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{l.oneLineWhy}</p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {l.sourceLabel} · {l.estimatedMinutes} min
                        {quizTotal > 0 && ` · Quiz ${quizOk}/${quizTotal}`}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}

      <Card className="border-primary/30 bg-primary/5">
        <CardHeader>
          <CardTitle className="text-base">Recommended study order</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          <ol className="list-decimal space-y-1 pl-5">
            <li>Foundation → Hamming prompt/scenarios → Hamming regression</li>
            <li>Langfuse simulation → Braintrust voice → Braintrust agent eval</li>
            <li>Coval three-layer → Coval conversational closed-loop → MLflow vocabulary</li>
            <li>Capstone: 10 interview questions + AI stress-test drill</li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
