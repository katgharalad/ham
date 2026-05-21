# Hamming Study Playground

An interactive study tool for the Hamming AI interview. Built with Next.js 15 (App Router) + Tailwind. The fact that the playground is itself a Next.js App Router app is intentional — you're studying the stack by using it.

## What's inside

10 modules, each with:

- **Theory** — densely written, read-aloud-friendly prose.
- **Analogies** — plain-English mental models with technical mappings.
- **Examples** — concrete code / diagrams.
- **Quiz** — MCQ with explanations, tracked per question.
- **System Design** — prompts with hints and strong-answer scaffolds.
- **Read Aloud** — sentences your browser can speak back to you (Web Speech API).
- **Flashcards** — front/back cards, mark known/unknown, drill mode.

Cross-topic modes:

- `/quiz` — shuffled MCQ across all topics, filter by module / missed / unseen.
- `/flashcards` — shuffled flashcard drilling with known/unknown tracking.
- `/system-design` — all system design prompts in one place.

Progress saves to `localStorage` automatically.

## Modules

1. Hamming — Company, Product, Market
2. Voice Agent Architecture
3. LLM Evals & LLM-as-Judge
4. LiveKit & WebRTC
5. Pipecat & Daily
6. Temporal Workflows
7. Distributed Systems @ 10K Calls
8. OpenTelemetry + SigNoz
9. Postgres at Scale
10. Next.js App Router

## Run it

```bash
cd playground
npm install
npm run dev
```

Open <http://localhost:3000>.

## Suggested study loop (4 days to Thursday)

**Day 1 (today)** — Home → Hamming module (all tabs). Then Voice Architecture + LLM Evals. Drill the corresponding flashcards before bed.

**Day 2** — Backend stack day: LiveKit → Pipecat → Temporal. Run a 20-question quiz scoped to those. Practice their system design prompts out loud.

**Day 3** — Distributed Systems @ 10K calls → OpenTelemetry → Postgres. Same drill. By end of day, retake the cross-topic quiz on missed-only.

**Day 4 (interview day)** — Next.js module first thing. Re-read every module's Read Aloud out loud. Run a 30-question quiz over everything; expect 90%+.

## Tips

- **Read Aloud is your secret weapon.** Reading the read-aloud sentences out loud once per day burns the phrasing into your speech. You will sound rehearsed in a good way.
- **Use Cmd/Ctrl + F.** Within a module, search for a phrase you half-remember.
- **Mark theory as read** to track what you've covered. Mark flashcards as "known" only after you can recite the answer.
- **System Design**: think through your answer for 5 minutes before revealing the scaffold. The point is to find your own gaps.

## Files

- `app/` — Next.js App Router routes (`page.tsx`, layouts, etc.).
- `components/` — Client components (quiz card, flashcard runner, module view).
- `lib/content/` — All study content, one TS file per module. Add to / edit here.
- `lib/hooks/useProgress.ts` — localStorage-backed progress hook.

## Adding content

Edit `lib/content/<module>.ts`. The shape is in `lib/types.ts`. Hot reload picks it up.
