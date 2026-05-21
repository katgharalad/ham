"use client";

import { useState } from "react";
import type { QaLesson } from "@/lib/voiceQaTypes";
import { MarkdownLite } from "./MarkdownLite";
import { QuizCard } from "./QuizCard";
import { ReadAloud } from "./ReadAloud";
import { ConfidenceBadge } from "@/components/ConfidenceBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQaProgress } from "@/lib/hooks/useQaProgress";
import { ExternalLink, ChevronLeft, ChevronRight, BookOpen, Lightbulb, AlertTriangle } from "lucide-react";

type Tab =
  | "overview"
  | "learn"
  | "worked"
  | "mistakes"
  | "takeaways"
  | "read-aloud"
  | "quiz"
  | "practice"
  | "flashcards"
  | "interview";

const TABS: { id: Tab; label: string; show: (l: QaLesson) => boolean }[] = [
  { id: "overview", label: "Overview", show: () => true },
  { id: "learn", label: "Lecture", show: l => l.theory.length > 0 },
  { id: "worked", label: "Worked examples", show: l => (l.workedExamples?.length ?? 0) > 0 },
  { id: "mistakes", label: "Common mistakes", show: l => (l.commonMistakes?.length ?? 0) > 0 },
  { id: "takeaways", label: "Interview bullets", show: () => true },
  { id: "read-aloud", label: "Read aloud", show: l => l.readAloud.length > 0 },
  { id: "quiz", label: "Quiz", show: l => l.quiz.length > 0 },
  { id: "practice", label: "Practice", show: l => l.practice.length > 0 },
  { id: "flashcards", label: "Flashcards", show: l => l.flashcards.length > 0 },
  { id: "interview", label: "Interview Qs", show: l => (l.interviewQuestions?.length ?? 0) > 0 },
];

export function LessonView({
  lesson,
  onBack,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
}: {
  lesson: QaLesson;
  onBack: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev: boolean;
  hasNext: boolean;
}) {
  const visibleTabs = TABS.filter(t => t.show(lesson));
  const [tab, setTab] = useState<Tab>(visibleTabs[0]?.id ?? "learn");
  const { progress, markTheoryRead, toggleFlashcard, markDrillDone, markLessonComplete } = useQaProgress();
  const [expandedInterview, setExpandedInterview] = useState<string | null>(null);
  const [flippedCard, setFlippedCard] = useState<string | null>(null);

  const quizScore = lesson.quiz.filter(q => progress.quizCorrect[q.id]).length;
  const completed = progress.lessonsCompleted[lesson.slug];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        ← All lessons
      </button>

      <header className="space-y-3 border-b border-border pb-6">
        <div className="flex items-start gap-4">
          <span className="text-4xl">{lesson.emoji}</span>
          <div className="flex-1 space-y-2">
            <p className="text-xs text-muted-foreground">
              Lesson {lesson.order + 1} · {lesson.phase} · ~{lesson.estimatedMinutes} min
            </p>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{lesson.title}</h1>
            <p className="text-muted-foreground">{lesson.oneLineWhy}</p>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-md border border-border bg-muted px-2 py-1">{lesson.sourceLabel}</span>
              {lesson.sourceUrl && (
                <a
                  href={lesson.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-primary hover:underline"
                >
                  Source <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {lesson.quiz.length > 0 && (
            <span className="text-xs text-muted-foreground">
              Quiz: {quizScore}/{lesson.quiz.length} correct (saved)
            </span>
          )}
          <Button
            type="button"
            size="sm"
            variant={completed ? "secondary" : "default"}
            onClick={() => markLessonComplete(lesson.slug)}
          >
            {completed ? "✓ Lesson marked complete" : "Mark lesson complete"}
          </Button>
        </div>
      </header>

      <nav className="sticky top-0 z-10 -mx-1 flex flex-wrap gap-1 border-b border-border bg-background/95 px-1 py-2 backdrop-blur">
        {visibleTabs.map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-md px-3 py-1.5 text-sm transition ${
              tab === t.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <section className="min-h-[40vh] pb-8">
        {tab === "overview" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Lightbulb className="h-4 w-4 text-primary" /> By the end of this lesson you will be able to
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
                  {lesson.learningObjectives.map((o, i) => (
                    <li key={i}>{o}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            {lesson.prerequisites && lesson.prerequisites.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <BookOpen className="h-4 w-4 text-primary" /> Prerequisites
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                    {lesson.prerequisites.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">How to use this lesson</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                <p>
                  Treat the <strong className="text-foreground">Lecture</strong> tab like a college class — read each
                  section, take notes, and look at the worked examples to see how the concept turns into code.
                </p>
                <p>
                  Then drill: do the <strong className="text-foreground">Quiz</strong>, attempt the{" "}
                  <strong className="text-foreground">Practice</strong> drills, run the{" "}
                  <strong className="text-foreground">Read aloud</strong> tab to rehearse interview cadence, and finish
                  by closing the loop with <strong className="text-foreground">Flashcards</strong>.
                </p>
                <p>
                  Always close the lesson by saying the master narrative aloud:{" "}
                  <em>&quot;Define success → simulate → judge → CI gate → observe production → learn.&quot;</em>
                </p>
              </CardContent>
            </Card>
            {lesson.furtherReading && lesson.furtherReading.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Further reading</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1 pl-5 text-sm">
                    {lesson.furtherReading.map((r, i) => (
                      <li key={i}>
                        <a
                          href={r.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline"
                        >
                          {r.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {tab === "learn" && (
          <div className="space-y-8">
            {lesson.theory.map((b, i) => {
              const done = !!progress.theoryRead[`${lesson.slug}:${i}`];
              return (
                <article key={i} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xl font-semibold">{b.heading}</h2>
                    <div className="flex items-center gap-2">
                      {b.confidence && <ConfidenceBadge confidence={b.confidence} />}
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => markTheoryRead(lesson.slug, i)}
                      >
                        {done ? "✓ read" : "Mark read"}
                      </Button>
                    </div>
                  </div>
                  <MarkdownLite source={b.body} />
                </article>
              );
            })}
          </div>
        )}

        {tab === "worked" && lesson.workedExamples && (
          <div className="space-y-6">
            <p className="text-sm text-muted-foreground">
              Each example shows a realistic scenario, then walks through how to apply the lesson's concepts
              step-by-step — usually with a small code or pseudocode block you can adapt directly.
            </p>
            {lesson.workedExamples.map(ex => (
              <Card key={ex.id}>
                <CardHeader>
                  <CardTitle className="text-base">{ex.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="mb-1 text-xs font-medium text-primary uppercase tracking-wider">Scenario</p>
                    <p className="text-sm text-muted-foreground">{ex.scenario}</p>
                  </div>
                  <div>
                    <p className="mb-1 text-xs font-medium text-primary uppercase tracking-wider">Walkthrough</p>
                    <MarkdownLite source={ex.walkthrough} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {tab === "mistakes" && lesson.commonMistakes && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              These are the wrong answers engineers (and interview candidates) most commonly give. Notice the pattern
              first; the correction will stick.
            </p>
            {lesson.commonMistakes.map((m, i) => (
              <div
                key={i}
                className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-5 space-y-3 text-sm"
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <div>
                    <p className="font-medium text-foreground">Mistake: {m.mistake}</p>
                    <p className="mt-1 text-muted-foreground">
                      <span className="text-amber-400">Why it's wrong: </span>
                      {m.why}
                    </p>
                    <p className="mt-1 text-muted-foreground">
                      <span className="text-primary">Do this instead: </span>
                      {m.instead}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "takeaways" && (
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Key takeaways</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                  {lesson.keyTakeaways.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Say this in the interview</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                  {lesson.interviewBullets.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        )}

        {tab === "read-aloud" && <ReadAloud lines={lesson.readAloud} />}

        {tab === "quiz" && (
          <div className="space-y-6">
            {lesson.quiz.map(q => (
              <QuizCard key={q.id} q={q} />
            ))}
          </div>
        )}

        {tab === "practice" && (
          <div className="space-y-4">
            {lesson.practice.map(d => {
              const done = progress.drillsDone[d.id];
              return (
                <Card key={d.id}>
                  <CardHeader>
                    <CardTitle className="text-base">{d.title}</CardTitle>
                    <p className="text-xs text-muted-foreground">~{d.timeMinutes} min · timed drill</p>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-muted-foreground">{d.prompt}</p>
                    <div>
                      <p className="mb-2 text-xs font-medium text-primary">Success criteria</p>
                      <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                        {d.successCriteria.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant={done ? "secondary" : "outline"}
                      onClick={() => markDrillDone(d.id)}
                    >
                      {done ? "✓ Drill logged" : "Mark drill done"}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {tab === "flashcards" && (
          <div className="grid gap-3 sm:grid-cols-2">
            {lesson.flashcards.map(card => {
              const known = progress.flashcardsKnown[card.id];
              const flipped = flippedCard === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setFlippedCard(flipped ? null : card.id)}
                  className={`min-h-[120px] rounded-xl border p-4 text-left transition ${
                    known ? "border-emerald-500/40 bg-emerald-500/10" : "border-border bg-card hover:border-primary/40"
                  }`}
                >
                  <p className="text-xs text-muted-foreground">{flipped ? "Answer" : "Question"}</p>
                  <p className="mt-2 font-medium">{flipped ? card.back : card.front}</p>
                  <div className="mt-3 flex gap-2" onClick={e => e.stopPropagation()}>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => toggleFlashcard(card.id, true)}
                    >
                      Know it
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => toggleFlashcard(card.id, false)}
                    >
                      Again
                    </Button>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {tab === "interview" && lesson.interviewQuestions && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Practice under time pressure. In a real interview you may use AI agents to stress-test — but you must
              explain tradeoffs yourself. Open hints only if stuck.
            </p>
            {lesson.interviewQuestions.map(q => {
              const open = expandedInterview === q.id;
              return (
                <Card key={q.id}>
                  <CardHeader>
                    <div className="flex flex-wrap gap-2 text-[10px] tracking-wider uppercase">
                      <span className="rounded bg-muted px-2 py-1">{q.category}</span>
                      <span className="rounded bg-muted px-2 py-1">{q.difficulty}</span>
                    </div>
                    <CardTitle className="text-base leading-snug">{q.question}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button type="button" size="sm" variant="outline" onClick={() => setExpandedInterview(open ? null : q.id)}>
                      {open ? "Hide model answer" : "Show hints + strong answer"}
                    </Button>
                    {open && (
                      <div className="space-y-4 text-sm">
                        <div>
                          <p className="mb-1 font-medium text-primary">Hints</p>
                          <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                            {q.hints.map((h, i) => (
                              <li key={i}>{h}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="mb-1 font-medium text-primary">Strong answer (bullets)</p>
                          <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                            {q.strongAnswer.map((h, i) => (
                              <li key={i}>{h}</li>
                            ))}
                          </ul>
                        </div>
                        {q.followUps.length > 0 && (
                          <div>
                            <p className="mb-1 font-medium text-primary">Likely follow-ups</p>
                            <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                              {q.followUps.map((h, i) => (
                                <li key={i}>{h}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {q.aiAgentTip && (
                          <p className="rounded-md border border-primary/30 bg-primary/5 p-3 text-muted-foreground">
                            <span className="font-medium text-primary">AI-agent tip: </span>
                            {q.aiAgentTip}
                          </p>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <footer className="flex items-center justify-between border-t border-border pt-4">
        <Button type="button" variant="outline" disabled={!hasPrev} onClick={onPrev}>
          <ChevronLeft className="mr-1 h-4 w-4" /> Previous
        </Button>
        <Button type="button" variant="outline" disabled={!hasNext} onClick={onNext}>
          Next <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </footer>
    </div>
  );
}
