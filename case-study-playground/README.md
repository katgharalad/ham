# Hamming AI Case Study Playground

Interactive FDE interview prep: technical system design + business teardown for all eight Hamming AI case studies.

## Run locally

```bash
cd case-study-playground
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build for Vercel

```bash
npm run build
npm start
```

Deploy the `case-study-playground` directory as a Next.js project on Vercel (no env vars required).

## Edit content

All case study copy lives in one place:

- `data/caseStudies/*.ts` — eight cases + `index.ts`
- `data/interviewPrep/*.ts` — modular interview prep by company/product, voice AI, backend, frontend, system design, evals/observability, FDE/business, behavioral, competitors, questions, and drills
- `data/patternsExpanded.ts` — expanded website-grounded patterns grouped by simulation, evaluation, monitoring, enterprise, and integration
- `data/glossary.ts`, `data/patterns.ts`, `data/architectureNodes.ts`, etc.

Labels in the UI:

- **Documented** — public Hamming materials
- **Inferred** — reasonable product inference
- **Industry Pattern** — general voice QA practice
- **FDE Assumption** — deployment/sales framing

## Stack

Next.js App Router, TypeScript, Tailwind CSS, Radix/shadcn-style UI, Framer Motion, Recharts, Lucide. No database or external APIs.

## Interview Prep & Patterns

The Interview Prep page is modular and local-data only:

- `data/interviewPrep/index.ts` exports `PREP_MODULES`, `ALL_TOPICS`, `SYSTEM_DESIGN_PROMPTS`, expanded flashcards, red flags, and `searchPrep(query)`.
- `components/prep/*` renders module navigation, topic cards, search, and system-design scaffolds.
- `components/InterviewPrepMode.tsx` wires the prep browser into the app.

The Patterns page uses:

- `data/patternsExpanded.ts` for all expanded pattern data.
- `components/patterns/*` for filters, cards, and the detail panel.
- `components/PatternsLibrary.tsx` for the full page.

Website-derived claims from Hamming's public site are labeled `Documented`. Architecture and implementation details that are not public are labeled `Inferred`, `Industry Pattern`, or `FDE Assumption`.

## Voice Agent QA Academy

Progressive curriculum (zero → interview-ready) in sidebar **Voice Agent QA Academy**:

- `data/voiceQaAcademy/*.ts` — 10 lessons covering all eight requested sources (Hamming testing + regression, Langfuse simulation, Braintrust voice + agent eval, Coval three-layer + conversational testing, MLflow multi-turn)
- `components/qaAcademy/*` — Learn, read-aloud (speech synthesis), quiz, practice drills, flashcards, capstone interview questions
- Progress stored in `localStorage` via `lib/hooks/useQaProgress.ts`
