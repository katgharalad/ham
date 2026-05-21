# 04 — Technical: Product / Frontend Engineering

> Navigation: [00 Overview](./00_OVERVIEW_AND_SCHEDULE.md) · [01 Hamming](./01_HAMMING_DEEP.md) · [02 Voice AI](./02_VOICE_AI_DOMAIN.md) · [03 Backend](./03_TECHNICAL_BACKEND_INFRA.md) · **04 Product** · [05 Evals](./05_LLM_EVALS_AND_OBSERVABILITY.md) · [06 Competitors](./06_COMPETITORS_AND_MARKET.md) · [07 Behavioral](./07_BEHAVIORAL_AND_QUESTIONS.md)

Drill-deep file for the Product Engineer role. Co-equally useful for the Backend role because Hamming's PE/BE titles overlap heavily — both ship across the stack.

JD highlights to mirror:
- "Own product features end-to-end: spec → prototype → ship → iterate, across frontend and backend."
- "Build core customer workflows for voice-agent QA: test creation, scenario management, evaluation results, analytics, debugging, and triage."
- "Turn messy, high-dimensional data into product experiences that are obvious and actionable."
- "Maintain high engineering velocity while keeping craftsmanship: clean APIs, strong abstractions, excellent UI polish."
- "Fluent in TypeScript and comfortable across the stack (React/Next.js + Node services)."
- "Have strong product instincts: simplify complex workflows into crisp UX."

---

## Next.js App Router (deep)

The "App Router" is the post–13.4 routing model. It is what Hamming uses.

### File-based routing structure

```
app/
  layout.tsx           # root layout (must export <html><body>)
  page.tsx             # /
  loading.tsx          # streaming loading UI
  error.tsx            # error boundary
  not-found.tsx
  dashboard/
    layout.tsx
    page.tsx           # /dashboard
    tests/
      page.tsx         # /dashboard/tests
      [id]/
        page.tsx       # /dashboard/tests/123
        @audio/        # parallel route slot
          page.tsx
  api/
    runs/
      route.ts         # GET/POST handler at /api/runs
```

Key files:
- `page.tsx` — UI for a route.
- `layout.tsx` — nested layout. Persists across navigation.
- `loading.tsx` — instant loading UI via Suspense boundary.
- `error.tsx` — caught error boundary; must be a Client Component.
- `template.tsx` — like layout but re-mounts on navigation.
- `route.ts` — REST handler; exports `GET`, `POST`, etc.

### Server Components vs Client Components

**Default = Server Component.** You opt into client with `"use client"` at the top.

| | Server Component | Client Component |
|---|---|---|
| Runs where | Server only | Server (SSR pass) + Client (hydration + re-renders) |
| Can `await` | Yes — async components are valid | No |
| Can use hooks | No | Yes |
| Can access secrets | Yes (process.env on server) | No |
| Bundle size impact | Zero (not shipped to client) | Counts toward client bundle |
| Pattern | Data fetching, big static UI | Interactivity, useState, event handlers |

**Strategy**: put `"use client"` as low as possible in the tree. Pass server-fetched data down as props. Avoid lifting "use client" to the top of the layout.

### Server Actions

```tsx
'use server';
export async function createTest(formData: FormData) {
  const name = formData.get('name');
  await db.tests.insert({ name });
  revalidatePath('/dashboard/tests');
}
```

- Defined in `'use server'` files or with the directive inline.
- Called from Server Components (during render) or Client Components (via form action or imported function).
- Auto-creates a POST endpoint under the hood.
- Use `revalidatePath` / `revalidateTag` to invalidate caches.

### Streaming + Suspense

Server Components can be async. Wrap slow children in `<Suspense fallback={...}>` to stream HTML and reveal pieces as data arrives.

```tsx
<Suspense fallback={<Skeleton />}>
  <TestResults id={id} />
</Suspense>
```

`loading.tsx` is just an auto-wrapped Suspense boundary for the whole route.

### Route handlers (`route.ts`)

```ts
export async function GET(req: Request, { params }) {
  return Response.json({ ok: true });
}
export async function POST(req: Request) {
  const body = await req.json();
  return new Response(null, { status: 202 });
}
```

Edge-runtime by adding `export const runtime = 'edge';`.

### Middleware

`middleware.ts` at the project root. Runs before every request. Auth checks, redirects, rewrites, geolocation. Edge-runtime only.

### Caching layers

Next.js has four cache layers (in order):
1. **Request memoization** — within a single render, identical fetches dedupe.
2. **Data Cache** — persistent server cache keyed on URL + headers. Opt-in via `fetch(url, { next: { revalidate: 60 } })` or `cache: 'force-cache'`. Bust via `revalidateTag` / `revalidatePath`.
3. **Full Route Cache** — built HTML/RSC payload cached per route at build/render.
4. **Router Cache** — client-side soft cache of visited routes; speeds back-button.

This is *the* topic that catches people out in Next.js interviews.

### Rendering strategies

- **Static (default for non-dynamic)** — built at build time.
- **Dynamic** — rendered per request when route uses `cookies()`, `headers()`, `searchParams`, or `noStore()`.
- **ISR (Incremental Static Regeneration)** — `revalidate` time → re-render in background.
- **PPR (Partial Prerendering)** — Next 14+ experimental: static shell + dynamic holes streamed in.

### Parallel routes and intercepting routes

- **Parallel routes** (`@slot`) — render multiple "pages" in one layout, e.g. a dashboard with `@audio` and `@transcript` slots.
- **Intercepting routes** (`(.)photo` or `(..)photo`) — open a modal that's actually a route. Refreshing keeps the modal open.

### Likely interview questions

- "Server Component vs Client Component — when do you reach for which?"
- "How do you avoid bundling a secret into the client by accident?" — Server Components + `server-only` package + `process.env.NEXT_PUBLIC_` discipline.
- "How do you stream a slow LLM response from a server action to the UI?" — return a ReadableStream from a route handler; consume on client with `fetch` + reader; OR use React `use()` with a Promise that streams.
- "How do you keep data fresh after a user mutation?" — `revalidatePath` / `revalidateTag` in the server action; optimistic update on client.

---

## React patterns (post–React 19)

### Hooks you must know cold

- `useState` — local state.
- `useReducer` — reducer pattern for complex local state.
- `useEffect` — side effects after render. Cleanup function for subscriptions.
- `useLayoutEffect` — synchronous after DOM mutation, before paint. Use for measuring DOM.
- `useRef` — mutable container that doesn't trigger re-render.
- `useMemo` — memoize expensive compute. Don't over-use.
- `useCallback` — memoize function identity for child memo / dependency arrays.
- `useContext` — read from a Context.
- `useTransition` — mark state updates as low-priority.
- `useDeferredValue` — defer a value during high-priority work.
- `useId` — stable ID for SSR.
- `useSyncExternalStore` — subscribe to external store (Zustand, Redux).

### React 19 additions

- **`use()`** — read a Promise or Context inside render. Suspends until resolved. Pairs with Server Components.
- **`useActionState`** — bind Server Action state to UI.
- **`useOptimistic`** — optimistic UI for pending mutations.
- **`useFormStatus`** — read parent form's pending state from within a button.
- **`<form action={serverAction}>`** — native form Server Actions.
- **Document metadata** — render `<title>`, `<meta>` in components.
- **Asset preloading** — `preload`, `preloadModule`, `preconnect`.
- **ref as prop** — no more `forwardRef` boilerplate.

### useEffect cleanup discipline

```tsx
useEffect(() => {
  const ws = new WebSocket(url);
  ws.onmessage = handler;
  return () => ws.close();
}, [url]);
```

Always clean up: subscriptions, timers, abort controllers, event listeners.

### Server state vs UI state

- **UI state** — local component state (`useState`, `useReducer`).
- **Server state** — cached remote data. Don't put this in Redux. Use **TanStack Query** or RSC + revalidate.
- **Global UI state** — Context for low-frequency (theme), Zustand/Jotai for high-frequency (cross-component selections).

### Memoization heuristics

Default to **not** using `useMemo` / `useCallback` / `React.memo`. Reach for them when:
- Profiler shows a measurably slow re-render.
- Reference identity matters for a child memo / effect dependency.
- Computation is genuinely expensive (>1 ms in render).

### Error boundaries

Class component or `react-error-boundary`. Catches render errors below. Pair with `<Suspense>` for unified failure/loading UX.

---

## TypeScript depth (PE-flavored)

Same fundamentals as `03`, plus:

- **Discriminated unions for API responses** — `type Result<T> = { ok: true; data: T } | { ok: false; error: string }`. Forces caller to handle both cases.
- **Branded types** — `type UserId = string & { readonly __brand: unique symbol }`. Prevents passing `string` where `UserId` is required.
- **Zod / Valibot** — runtime validation + static type inference. Define schema once, get both.
- **`satisfies` operator** — type-check a value against a type without widening its inferred type. Useful for config objects.
- **Module path aliases** — `tsconfig` `paths` for `@/lib/...` imports.
- **Strict mode** — `"strict": true` is non-negotiable.

---

## Tailwind + design system

- **Utility-first** — class names are the styling.
- **Design tokens** — defined in `tailwind.config` (colors, spacing, radii, shadows). Override Tailwind defaults for brand.
- **Dark mode** — `dark:` variant, controlled by `class` or `media` strategy.
- **Headless component libraries** — **Radix UI** (low-level primitives), **shadcn/ui** (copy-paste Radix + Tailwind), **Headless UI** (Tailwind-team primitives).
- **Animations** — Tailwind keyframes, or **Framer Motion** for choreographed motion.
- **Accessibility** — Radix is a11y-by-default. Always include `aria-*`, keyboard handlers, focus management.

---

## Building analytics-heavy product UIs (Hamming-flavored)

The product is fundamentally a "look at thousands of voice calls and figure out what's broken" tool. Memorize the patterns.

### Large lists / tables

- **TanStack Table v8** — headless, virtualized, sortable, filterable, faceted filters.
- **TanStack Virtual** — windowed list rendering. Crucial when displaying 10K rows.
- Keep row components dumb; pass minimal props.

### Charts

- **Recharts** — simple, React-friendly, fine for most dashboards.
- **Visx** — D3 + React; harder, more flexible.
- **ECharts** — most powerful, less idiomatic React; great for very dense charts.
- **uPlot** — ultra-fast for millions of points (time-series).
- **Tremor** — opinionated chart components for dashboards.

For Hamming-style dashboards (p50/p95/p99 latency, daily call counts, drift over time), Recharts or Tremor is the default; Visx if you need custom interactions.

### Audio + transcript UIs

This is the single most distinctive surface of Hamming's product. Be ready to design one.

- **Waveform rendering** — `wavesurfer.js`, `Peaks.js`, or canvas-based custom. Show overall waveform + zoomed-in segment.
- **Playback control** — play/pause, scrub, speed, mute. Sync state to a single `<audio>` element.
- **Synced highlighting** — as audio plays, highlight the current transcript word/turn. Bind via `audioElement.ontimeupdate` → find current segment.
- **Speaker diarization view** — color-code per speaker.
- **Timeline lanes** — multiple parallel lanes: audio waveform, transcript, tool calls, LLM responses, latency markers, eval flags. This is the "debug a voice call" view.
- **Click-to-seek** — clicking a transcript word jumps the audio.
- **Markers / annotations** — interrupters, monologues, failed evaluations, compliance flags.
- **Compare mode** — two calls side-by-side (production vs replay; before/after a prompt change).

### Trace / span visualization

For showing OpenTelemetry-style traces of an agent's tool calls:
- Flame graph (horizontal bars by start time, depth = parent-child).
- Per-span detail panel with attributes.
- Filtering by span name / status / duration.

### Streaming LLM responses

- Use ReadableStream + `fetch` + `getReader()` to stream tokens.
- Render incrementally with `setState` or a `useReducer`.
- Show cursor / shimmer to signal in-progress.
- Cancel via `AbortController` if user navigates away.

### Real-time updates

- **WebSockets** — bidirectional, for chat-like.
- **SSE (Server-Sent Events)** — one-way server → client; lightweight; perfect for "test progress" updates.
- **Polling with TanStack Query `refetchInterval`** — simplest; fine for low-frequency.
- **Subscriptions over GraphQL** — only if you already do GraphQL.

For Hamming's "watch 1000 calls run" view: SSE + virtualized list + optimistic-UI counters.

### Optimistic UI

- User clicks "Run test" → UI immediately shows it as queued; backend confirms.
- `useOptimistic` (React 19) or manual state with rollback on error.

### Debounce / throttle

- Search inputs → debounce (lodash `debounce`, or custom).
- Scroll handlers → throttle (every N ms).
- Use `useDeferredValue` for low-priority derived state.

---

## API design (from the consumer side)

JD: "clean APIs, strong abstractions, excellent UI polish."

When designing customer-facing APIs:
- Stable, versioned URL schema (`/v1/runs`, `/v1/tests`).
- Cursor-based pagination (stable under inserts).
- Predictable error contracts (`{ error: { code, message, details } }`).
- Idempotency keys on POST.
- Webhooks: signed with HMAC, retried with backoff, versioned events.
- SDK ergonomics: a TS SDK that infers types from OpenAPI.
- Rate limits exposed via `X-RateLimit-*` headers.
- Tracing: pass `traceparent` so customer can correlate calls.

---

## Product instincts (the unteachable part, made teachable)

The PE role is partially about taste. These are the rules of thumb that signal "good product engineer".

1. **Read the room before designing.** Five-minute customer interview beats hours of UX speculation. Hamming's PEs do weekly check-ins with customers.
2. **Reduce friction, not features.** The product wins by being faster to first signal, not by having more knobs. "First test in under 10 minutes" is repeated in every doc.
3. **Show the data, not your interpretation.** Engineers debug agents themselves — they want raw transcripts, audio, traces. Augment with summaries, don't replace.
4. **Defaults matter more than configurability.** 95% of users won't touch a setting. Default-on the right behaviors.
5. **Make destructive actions hard. Make recoverable actions cheap.** Undo > confirm dialogs.
6. **Latency is UX.** A 200 ms page is a different product from a 2 s page. Optimistic UI + streaming + skeleton states.
7. **Empty states are real states.** First-time experience is the most important UI you ship.
8. **Error states are real states.** Every fetch can fail; every form can submit twice. Design the failure.
9. **Density vs spaciousness depends on user mode.** Triage = dense table. Reading one call = spacious detail view. Be both.
10. **Information architecture is harder than visual design.** What lives where, in what hierarchy, decides whether the product is usable.

### Voice-product–specific UX

- "Debug this call" is the killer view. Audio + transcript + traces + tool calls + eval results + diff against a prior run, all on one screen, time-synced.
- Severity-first sorting. Most critical failures at top.
- Bulk actions. "Mark these 47 failures as expected", "Convert all to regression tests".
- Audio scrubbing is unforgiving. Latency between click and seek must be < 100 ms.
- Transcripts must be copyable. People share them in Slack.

---

## Customer workflow understanding (memorize)

The Product Engineer role builds these workflows. Be able to talk through each in 60 seconds:

1. **Connect an agent** — import from Vapi/Retell/LiveKit/Pipecat, paste prompt, dial a SIP number, or REST API. Under 10 minutes to first test.
2. **Auto-generate scenarios** — paste prompt, get hundreds of test cases (happy paths, edge cases, adversarial, accent variations).
3. **Run a test suite** — kick off, watch live progress, see pass/fail with reasoning, drill into failures.
4. **Triage failures** — review each failed call: audio, transcript, eval reasoning, tool calls, what changed. Mark as bug / expected / known-issue.
5. **Convert failure to regression test** — one click. Real audio + intent preserved.
6. **Iterate on the prompt** — small changes, instant retest, compare runs side-by-side.
7. **Block a bad release in CI** — Hamming runs on every PR; fails the build if pass rate drops.
8. **Monitor production** — every call scored in real-time; alerts on drift; daily/weekly dashboards for stakeholders.
9. **Respond to a heartbeat alert** — golden-set replay flags a regression; engineer drills in; finds root cause; rolls back.
10. **Generate PDF report for compliance / stakeholders** — share-ready output of a test run.

---

## Performance and craft

- **Core Web Vitals**: LCP < 2.5s, FID/INP < 200 ms, CLS < 0.1.
- **Bundle hygiene** — analyze with `next-bundle-analyzer`. Aggressive code-splitting. Dynamic `import()` for heavy modals/dialogs.
- **Image optimization** — Next `<Image>`, `priority` for above-the-fold, AVIF/WebP.
- **Font hygiene** — `next/font/google` to self-host, eliminate render-blocking.
- **Lazy-load heavy components** — `next/dynamic` with `ssr: false` when needed.
- **Memoize charts** — large datasets shouldn't recompute on every keystroke.
- **Virtualize long lists** — `TanStack Virtual`. Above ~50 rows, virtualize.
- **Defer non-critical client JS** — `useTransition`, `useDeferredValue`.

### Accessibility

- Semantic HTML first. `<button>` not `<div onClick>`.
- Focus management on modals, route changes.
- Keyboard navigation for every interaction.
- Color contrast ≥ 4.5:1 for body text.
- ARIA labels on icon-only buttons.
- Screen reader support via Radix or Headless UI components.

---

## Auth and RBAC patterns

JD mentions "RBAC, audit trails, data retention, environment/region controls" as enterprise readiness work for the PE role.

- **Auth providers**: Clerk, Auth0, WorkOS, Stytch, NextAuth (Auth.js). For enterprise SSO via SAML/OIDC: WorkOS is the default startup choice.
- **Session vs JWT**: session for browser, JWT for API. Mix.
- **RBAC primitives**: User → Role → Permission. Permissions are actions on resources (`runs.create`, `traces.read`).
- **Multi-tenant scoping**: every query filtered by `org_id`. Either app-level (`WHERE org_id = ?`) or DB-level (Postgres RLS).
- **Audit logs**: structured event log of every privileged action. Exportable.
- **Org-scoped invites, SSO enforcement, IP allowlists, just-in-time provisioning** — typical enterprise asks.

---

## Forms

- **react-hook-form + Zod** — the modern default. Schema in Zod, form state in RHF, validation linked.
- **Server-action–based forms** — Next.js native form actions with `useActionState`.
- **Multi-step wizards** — state machines (XState) or careful reducer.
- **Auto-save** — debounced save on change. Show "Saved" indicator.
- **Optimistic submission** — show success before confirmation; revert on error.

---

## Testing on the frontend

- **Unit**: Vitest or Jest, React Testing Library.
- **Integration**: Playwright (default modern choice) or Cypress.
- **Visual regression**: Chromatic + Storybook, or Playwright snapshots.
- **Type-level tests**: `expect-type` for ensuring types compile correctly.
- **Storybook** for component isolation + design system docs.

---

## Telemetry from the client

- Page-view and event tracking (Mixpanel, Amplitude, PostHog, Segment).
- Real user monitoring (Sentry, Datadog RUM).
- Errors → Sentry. Performance → Web Vitals reporter to your analytics.
- Tracing UI work too: `@opentelemetry/sdk-trace-web` can produce traces from the browser, propagate to backend via `traceparent` header — closes the loop with the BE OTel stack.

---

## Key questions an interviewer might ask (PE)

1. **Design the "debug a voice call" page.** → Audio + transcript + traces + tool calls + evals, time-synced, with markers. See `07` for the full system-design prompt.
2. **Server vs Client Components in Next.js.** → Defaults to server; opt-in client; secrets stay server; client at the leaves.
3. **How would you stream a 1000-call test run's progress to the UI?** → SSE or WebSocket from server; reducer updates a per-call status map; virtualized list renders subset; debounced/throttled updates.
4. **What's a Server Action and when do you use one?** → Server-only function callable from client; for mutations; pairs with `revalidatePath` / `useOptimistic`.
5. **How do you keep client bundles small in Next.js?** → Server Components by default, dynamic imports for heavy client UI, bundle analyzer, font/image optimization.
6. **What's your favorite library for tables?** → TanStack Table v8 + Virtual. Headless gives full styling control; performant.
7. **How would you build a waveform-synced transcript view?** → `<audio>` element as single source of truth, `ontimeupdate` drives a derived state of "current segment index", transcript items receive `isActive` prop, audio segment markers on the waveform.
8. **How would you let a customer iterate on a system prompt and instantly retest?** → Prompt versioned in DB, diff view of versions, "Re-run last test suite" button kicks off background job, UI shows live progress, results render with side-by-side comparison to prior run.
9. **What's your TypeScript pet peeve?** → e.g. people using `any`, lack of discriminated unions for API responses, no Zod at API boundaries. Show taste.
10. **How do you handle a slow LLM response in the UI?** → Stream tokens with optimistic cursor, AbortController for cancellation, retry with exponential backoff, status indicators, fallback to "still working..." after N seconds.
