import type { ModuleContent } from "@/lib/types";

export const nextjs: ModuleContent = {
  slug: "nextjs",
  title: "Next.js App Router",
  emoji: "▲",
  oneLineWhy: "Hamming's frontend stack. App Router fluency is mandatory for the Product Engineer interview.",
  estimatedMinutes: 35,
  role: "product",
  theory: [
    {
      heading: "What Next.js App Router actually changed",
      body: `Pre-App-Router (Pages Router): every page was a React component that ran in the browser, with optional getServerSideProps / getStaticProps for data loading.

App Router (Next.js 13+, stabilized in 13.4): file-based routing in \`app/\` directory, **React Server Components by default**, nested layouts, streaming, server actions, and a new caching model.

Key mental shift: components are server-rendered by default. Only components marked \`"use client"\` ship JS to the browser. This flips the assumption — server-only is the default, client-side is opt-in. Lighter bundles, faster TTFB, but also a new set of rules.`,
    },
    {
      heading: "Server vs Client components",
      body: `**Server Components** (default):
- Run on the server. No browser JS.
- Can directly \`await fetch()\`, query DB, read env vars, use Node APIs.
- Can't use hooks (no \`useState\`, \`useEffect\`).
- Can't have event handlers (\`onClick\`, etc.).
- Can import client components and pass them props.

**Client Components** (\`"use client"\` directive at top of file):
- Run on the server (for initial HTML) AND in the browser (for hydration + interactivity).
- Can use hooks and event handlers.
- Cannot import server components directly as children (only as props).
- Ship JS to the browser.

**Rule**: keep "use client" at the leaf where interactivity is needed. Don't put it at the top of the tree.

Server components can be \`async\`. Client components cannot.`,
    },
    {
      heading: "File conventions",
      body: `Each route is a folder under \`app/\`. Special files:

- \`page.tsx\` — the route's UI. Required.
- \`layout.tsx\` — wraps page (and children). Persists across navigations. Required at root.
- \`loading.tsx\` — Suspense fallback for the route while data loads.
- \`error.tsx\` — error boundary for the route. Must be a client component.
- \`not-found.tsx\` — 404 within the route segment.
- \`template.tsx\` — like layout but re-renders on each navigation (rare).
- \`route.ts\` — API route handler (GET/POST/PUT/DELETE/etc.).

Dynamic segments: \`app/calls/[id]/page.tsx\`. The \`{ params }\` prop gives you \`params.id\`.

Parallel routes: folders prefixed \`@\` create named slots in a layout. Useful for dashboards with independent panels.

Intercepting routes: \`(.)\`, \`(..)\` prefixes let you intercept a navigation to render a modal over the current page while preserving the URL.`,
    },
    {
      heading: "Data fetching, caching, and revalidation",
      body: `In App Router, you \`await fetch()\` directly in server components. Next augments \`fetch\` with caching:

- **Default**: \`fetch\` results are cached forever for that URL (within build/runtime depending on context).
- **\`{ cache: "no-store" }\`** → never cache.
- **\`{ next: { revalidate: 60 } }\`** → ISR; serve cached for 60s then revalidate.
- **\`{ next: { tags: ["calls"] } }\`** → tag-based invalidation; call \`revalidateTag("calls")\` to invalidate.

Three caching layers to keep in mind:
1. **Request memoization** — same URL within one render is deduped automatically.
2. **Data Cache** — persistent across requests; the per-fetch options above govern it.
3. **Full Route Cache** — the rendered HTML/RSC payload for a static route.
4. **Router Cache** — client-side, in-memory cache of route segments.

**Dynamic rendering** triggers on: \`cookies()\`, \`headers()\`, \`searchParams\`, or any non-cached fetch. Otherwise the route is static.

In Next 15+, \`fetch\` defaults shifted toward "no-store" being default for dynamic context — read the docs for your exact version.`,
    },
    {
      heading: "Server Actions",
      body: `Server Actions let you call server functions directly from client components without writing an API endpoint.

\`\`\`tsx
// actions.ts
"use server";
export async function createCall(formData: FormData) {
  const customerId = formData.get("customerId");
  await db.calls.insert({ customer_id: customerId });
  revalidatePath("/calls");
}

// component.tsx
"use client";
import { createCall } from "./actions";
export function NewCallForm() {
  return <form action={createCall}><input name="customerId" /><button>Go</button></form>;
}
\`\`\`

How it works: Next compiles each \`"use server"\` function into an opaque server endpoint. The client posts to it; the response can revalidate paths/tags or redirect.

Security: server actions are server-only code; they never ship to the client. But they accept user input — validate everything (Zod schemas at the boundary).

Mutations + UI updates: combine with \`revalidatePath\` / \`revalidateTag\` to refresh the affected routes; optimistic updates via \`useOptimistic\` for snappy UI.`,
    },
    {
      heading: "Streaming + Suspense",
      body: `Next's App Router streams HTML. You can wrap slow data fetches in Suspense and show fallback UI while they load.

\`\`\`tsx
import { Suspense } from "react";

export default function CallsPage() {
  return (
    <div>
      <h1>Calls</h1>
      <Suspense fallback={<CallsTableSkeleton />}>
        <CallsTable />
      </Suspense>
      <Suspense fallback={<StatsSkeleton />}>
        <Stats />
      </Suspense>
    </div>
  );
}

async function CallsTable() {
  const calls = await db.query(...); // slow
  return <table>...</table>;
}
\`\`\`

The shell streams immediately; each Suspense boundary streams as its data resolves. Critical for dashboards where one slow query shouldn't block the whole page.

\`loading.tsx\` is sugar for a route-level Suspense boundary.`,
    },
    {
      heading: "React 19 additions worth knowing",
      body: `Next 15 ships with React 19, which adds:

- \`useOptimistic\` — local optimistic state for mutations; reverts if the server action fails.
- \`useFormStatus\` — read pending/data of a form action from inside a submit button.
- \`useActionState\` — bind a state to a server action; like \`useReducer\` but the reducer is a server function.
- \`use\` — read a promise's value (suspends). Lets you pass promises down and resolve at a leaf.
- Improved \`useTransition\` — \`startTransition\` accepts async functions.

These pair tightly with server actions to deliver "looks instant" UX without writing your own API layer.`,
    },
    {
      heading: "Middleware",
      body: `\`middleware.ts\` at the root runs on every request *before* routing. Edge runtime by default. Common uses:

- Auth gating (redirect unauthed users).
- A/B test bucketing.
- Geo redirects.
- Rewriting / proxying.
- Setting headers (CSP, observability).

Limitations: edge runtime is V8-isolate-based; no Node-only APIs (no \`fs\`, no \`net\`). Bundle size ~1 MB. Fast cold starts.

Pattern: middleware handles cheap routing concerns; full auth checks live in server components / API routes that can talk to the DB.`,
    },
    {
      heading: "Performance: Core Web Vitals",
      body: `For a product like Hamming where dashboards live and die by perceived speed:

- **LCP** (Largest Contentful Paint) < 2.5s. Stream the main content first; defer below-fold.
- **INP** (Interaction to Next Paint) < 200 ms. Heavy lists need virtualization (TanStack Virtual).
- **CLS** (Cumulative Layout Shift) < 0.1. Reserve space for images and widgets.

Practical wins for App Router:
- Keep server components server. Don't promote everything to client.
- \`next/image\` for automatic responsive images.
- \`next/font\` to inline font CSS and avoid FOUT.
- Code-split heavy client components via \`dynamic()\` with \`ssr: false\` for client-only.
- Cache wisely; don't bust the data cache on every request.`,
    },
  ],
  analogies: [
    {
      title: "Server vs Client components = sushi prep vs at-the-counter",
      analogy: "The chef preps most things in the back kitchen (server): rice, fish, garnishes. By the time it gets to you it's almost done. Only the final touches — wasabi, soy, your reactions — happen at the counter (client). The kitchen does the heavy work; the counter handles interaction.",
      technicalMap: "Server components render on the server (no JS shipped). 'use client' components ship JS for interactivity. Keep 'use client' as deep as possible.",
    },
    {
      title: "Streaming = restaurant courses, not banquet style",
      analogy: "Old SSR was banquet style: nothing comes out until everything is done. Streaming is a multi-course meal: appetizer arrives while the main is still cooking. Each Suspense boundary is a course.",
      technicalMap: "Next streams HTML as Suspense boundaries resolve. <Suspense fallback={...}>{slowComponent}</Suspense> shows the fallback first, replaces when ready.",
    },
    {
      title: "Server Actions = passing notes to the kitchen instead of leaving the table",
      analogy: "Old way: you stand up, walk to a service window (API endpoint), submit a written request, walk back. Server Actions: you scribble a note, hand it to the waiter; they handle it; you keep eating. No round trip to design or maintain an endpoint.",
      technicalMap: "Server function with 'use server' compiled into a hidden endpoint. Client calls it directly; framework handles the wire format.",
    },
    {
      title: "Caching layers = postal system",
      analogy: "Request memoization is the office mailroom (dedupe within a building). Data Cache is the regional post office (across buildings, persists). Full Route Cache is the FedEx warehouse (pre-built deliveries). Router Cache is your in-box (already opened, ready to read).",
      technicalMap: "Request memo → Data Cache → Full Route Cache → Router Cache. Each has its own invalidation.",
    },
  ],
  examples: [
    {
      title: "Dashboard page streaming two panels",
      description: "Server component renders shell + two Suspense boundaries; each panel fetches its own data.",
      code: `// app/dashboard/page.tsx
import { Suspense } from "react";
import CallsTable from "./CallsTable";
import StatsCards from "./StatsCards";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl">Dashboard</h1>

      <Suspense fallback={<div>Loading stats…</div>}>
        <StatsCards />
      </Suspense>

      <Suspense fallback={<div>Loading recent calls…</div>}>
        <CallsTable />
      </Suspense>
    </div>
  );
}

// app/dashboard/CallsTable.tsx
import { db } from "@/lib/db";
export default async function CallsTable() {
  const calls = await db.calls.recent({ limit: 50 });
  return <table>...</table>;
}`,
      language: "tsx",
    },
    {
      title: "Server action with optimistic update",
      description: "Mark a call as 'reviewed' instantly while the server updates in the background.",
      code: `// actions.ts
"use server";
import { revalidateTag } from "next/cache";
import { db } from "@/lib/db";

export async function markReviewed(callId: string) {
  await db.calls.update({ id: callId, reviewed: true });
  revalidateTag(\`call:\${callId}\`);
}

// CallRow.tsx
"use client";
import { useOptimistic, useTransition } from "react";
import { markReviewed } from "./actions";

export function CallRow({ call }: { call: { id: string; reviewed: boolean } }) {
  const [optimistic, setOptimistic] = useOptimistic(call.reviewed);
  const [isPending, startTransition] = useTransition();

  return (
    <tr>
      <td>{call.id}</td>
      <td>{optimistic ? "✓ Reviewed" : "—"}</td>
      <td>
        <button
          disabled={isPending}
          onClick={() => {
            startTransition(async () => {
              setOptimistic(true);
              await markReviewed(call.id);
            });
          }}
        >Mark reviewed</button>
      </td>
    </tr>
  );
}`,
      language: "tsx",
    },
    {
      title: "Middleware for auth gating",
      description: "Redirect unauthed users to /login except for /login itself.",
      code: `// middleware.ts
import { NextResponse, type NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const isLogin = req.nextUrl.pathname.startsWith("/login");
  const token = req.cookies.get("session")?.value;

  if (!token && !isLogin) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", req.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|api/health|favicon.ico).*)"],
};`,
      language: "typescript",
    },
  ],
  quiz: [
    {
      id: "nx-q1",
      question: "Default rendering location for a component in App Router?",
      options: ["Browser (client)", "Server (RSC)", "Both", "Edge"],
      correctIndex: 1,
      explanation: "App Router components are React Server Components by default. Only files starting with 'use client' become client components.",
      difficulty: "easy",
    },
    {
      id: "nx-q2",
      question: "Which is forbidden inside a server component?",
      options: [
        "Calling fetch and awaiting it",
        "Reading process.env",
        "Using useState",
        "Importing a client component",
      ],
      correctIndex: 2,
      explanation: "Hooks (useState, useEffect) and event handlers are client-only. Server components are async functions without hooks.",
      difficulty: "easy",
    },
    {
      id: "nx-q3",
      question: "What does revalidateTag do?",
      options: [
        "Invalidates all cached fetches that were associated with a given tag, on demand",
        "Reruns all server actions",
        "Restarts the Next.js server",
        "Flushes the router cache",
      ],
      correctIndex: 0,
      explanation: "Tag-based invalidation: fetches tagged with `next.tags` are invalidated when you call revalidateTag('name'). Cleaner than revalidatePath when many routes share a data dependency.",
      difficulty: "medium",
    },
    {
      id: "nx-q4",
      question: "When does a route become 'dynamic' (rendered per request)?",
      options: [
        "Always — App Router is always dynamic",
        "When the component uses cookies(), headers(), searchParams, or a non-cached fetch",
        "Only when explicitly opted in via export const dynamic = 'force-dynamic'",
        "Never; static is the only option",
      ],
      correctIndex: 1,
      explanation: "Touching request-scoped APIs or doing a non-cached fetch forces the route off static rendering. You can also opt in explicitly via `export const dynamic = 'force-dynamic'`.",
      difficulty: "medium",
    },
    {
      id: "nx-q5",
      question: "What does useOptimistic do?",
      options: [
        "Pre-fetches the next route",
        "Lets a client component show an optimistic state during a pending async action, reverting if it fails",
        "Manages form errors",
        "Caches server responses on the client",
      ],
      correctIndex: 1,
      explanation: "useOptimistic gives you a local state that reflects the assumed-successful state until the server action resolves; on error it reverts. Pairs with server actions for snappy UI.",
      difficulty: "medium",
    },
    {
      id: "nx-q6",
      question: "Middleware in Next.js runs:",
      options: [
        "After the page renders",
        "Before routing, on the edge runtime (no Node APIs)",
        "Only on API routes",
        "Only on client navigations",
      ],
      correctIndex: 1,
      explanation: "middleware.ts runs on every request before routing, in the edge runtime. No Node-only APIs (no fs/net). Best for cheap auth/redirect/rewrite.",
      difficulty: "easy",
    },
    {
      id: "nx-q7",
      question: "Why prefer streaming with Suspense over loading the whole page at once?",
      options: [
        "It's required by Next.js",
        "It lets the shell + fast data render immediately while slow queries continue, improving LCP and perceived speed",
        "It reduces bundle size",
        "It's the only way to use server actions",
      ],
      correctIndex: 1,
      explanation: "Streaming + Suspense boundaries let parts of the page paint as they're ready. One slow query no longer blocks the entire page.",
      difficulty: "medium",
    },
  ],
  systemDesigns: [
    {
      id: "nx-sd-1",
      title: "Design a call detail page in the Hamming UI",
      prompt: "Build the call detail page: header (customer, score, status), audio player + transcript, span timeline (Gantt), eval rubric pass/fail with rationales. Must feel instant.",
      hints: [
        "What's a server component vs client component here?",
        "Where does streaming help?",
        "What's the data flow?",
      ],
      scaffold: [
        "Route: `app/calls/[id]/page.tsx` (server component). Fetches call header from Postgres directly. Renders shell + suspended child sections.",
        "Suspense boundaries: <AudioWithTranscript />, <SpanTimeline />, <EvalRubric />. Each is a server component that fetches its own data. Fast ones (header) render first; slower ones (spans from ClickHouse) stream when ready.",
        "Client components: audio player (Wavesurfer.js + transcript scroll-sync) is 'use client'. Span timeline uses TanStack Virtual for long traces; also 'use client' for hover interactions.",
        "Server action: `addNote(callId, body)` lets a reviewer attach a note. Optimistic UI in the comments component.",
        "Caching: per-call header tagged `call:${id}`. Server action revalidates the tag after a mutation.",
        "Trace/audio sync: audio currentTime maps to span timestamps via a small lookup table prepared server-side; client component listens to audio events and highlights the active span.",
        "Performance: LCP target < 1.5s. Render shell, header, transcript first paint. Span timeline and rubric stream in. Audio file streamed from S3 via signed URL.",
      ],
      followups: [
        "How do you handle a 30-minute call's transcript without blowing memory?",
        "How do you make the URL deep-linkable to a specific time?",
      ],
    },
  ],
  readAloud: [
    "Next.js App Router defaults components to React Server Components. They render on the server, can talk to the database directly, and ship no JavaScript to the browser.",
    "Add 'use client' at the top of a file to make a component client-side. Client components can use hooks and event handlers; they ship JavaScript and hydrate.",
    "Special files in App Router: page, layout, loading, error, not-found, template, and route. Each maps to a behavior in the route tree.",
    "Streaming with Suspense lets the shell of a page render immediately while slow data resolves. Each Suspense boundary streams independently.",
    "Server actions are functions marked 'use server' that the client can call directly. The framework hides the network. Validate input at the boundary.",
    "Caching has four layers in App Router: request memoization, data cache, full route cache, router cache. Each has its own invalidation. Tag-based revalidation is the cleanest pattern at scale.",
    "Middleware runs on the edge runtime before routing. Use it for cheap auth, redirects, and rewrites. Not for full database access.",
  ],
  flashcards: [
    { id: "nx-fc-1", module: "nextjs", front: "Default rendering location for an App Router component?", back: "Server (React Server Component). No JS shipped to the browser. Add 'use client' to opt into client rendering." },
    { id: "nx-fc-2", module: "nextjs", front: "Allowed in server components vs not?", back: "Allowed: await fetch, DB calls, reading env. NOT allowed: useState, useEffect, event handlers. Server components can be async; client components cannot." },
    { id: "nx-fc-3", module: "nextjs", front: "App Router caching layers?", back: "Request memoization (per render), Data Cache (across requests), Full Route Cache (static HTML/RSC payload), Router Cache (client). Each invalidates independently." },
    { id: "nx-fc-4", module: "nextjs", front: "How do server actions work?", back: "Functions with 'use server' compiled to a hidden endpoint. Client component calls them directly; framework handles the wire format. Combine with revalidateTag/revalidatePath after mutations." },
    { id: "nx-fc-5", module: "nextjs", front: "When does a route become dynamic?", back: "When the component uses cookies(), headers(), searchParams, or a non-cached fetch. Or explicit `export const dynamic = 'force-dynamic'`. Otherwise it can be static." },
    { id: "nx-fc-6", module: "nextjs", front: "useOptimistic — one-liner?", back: "Local state that shows the assumed-successful UI while a server action is pending; reverts on error. Pairs with useTransition for snappy mutations." },
    { id: "nx-fc-7", module: "nextjs", front: "Special files in an App Router route?", back: "page.tsx, layout.tsx, loading.tsx, error.tsx, not-found.tsx, template.tsx, route.ts. layout persists; template re-renders per navigation." },
    { id: "nx-fc-8", module: "nextjs", front: "Middleware runtime and limits?", back: "Runs on edge (V8 isolates) before routing. ~1MB bundle limit. No Node-only APIs (no fs, no net). Best for auth gates, redirects, rewrites." },
  ],
};
