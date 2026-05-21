# 07 — Behavioral, Stories, and Mock Questions

> Navigation: [00 Overview](./00_OVERVIEW_AND_SCHEDULE.md) · [01 Hamming](./01_HAMMING_DEEP.md) · [02 Voice AI](./02_VOICE_AI_DOMAIN.md) · [03 Backend](./03_TECHNICAL_BACKEND_INFRA.md) · [04 Product](./04_TECHNICAL_PRODUCT_FRONTEND.md) · [05 Evals](./05_LLM_EVALS_AND_OBSERVABILITY.md) · [06 Competitors](./06_COMPETITORS_AND_MARKET.md) · **07 Behavioral**

The file you re-read 30 minutes before the interview. Get this right and the rest takes care of itself.

---

## "Why Hamming?" — drafted answer (memorize and personalize)

Read aloud, time yourself, tune until it lands in ~75 seconds.

> Three reasons, layered.
>
> **One**: voice is going to be the dominant interface for transactional AI — support, scheduling, intake, drive-thru, outbound — and the bottleneck on every one of those is reliability, not capability. The models are good enough. What's missing is the QA infrastructure to make a probabilistic system feel deterministic to a real caller. That's the most consequential infra problem in AI right now, and it's what Hamming does.
>
> **Two**: the approach is right. Audio-native eval, holistic goal-oriented scoring, production-call replay one-click, heartbeats for drift — these aren't features bolted on, they're the architecture the problem actually demands. The Shadow Mode analogy is the right mental model; closing the loop between production failures and regression tests is the only way reliability compounds over time.
>
> **Three**: the team. Sumanyu came out of Tesla and Citizen — both jobs where customer-facing reliability isn't optional. The engineering culture — four deploys a day, ranked first on workweave, demo early, own incidents — is exactly the velocity-with-craftsmanship combination I want to be inside. And the customer mix tells me the product actually works: healthcare, banking, drive-thrus — these are the toughest, most-regulated buyers and they're picking Hamming in bake-offs.
>
> Specifically, I want to work on \[**INSERT 1 of:**
> - "the load-test runner and the orchestration layer — getting 10K parallel calls to behave deterministically is a problem I've thought about a lot and would love to own."
> - "the call-debugging UI — turning audio + transcript + traces + tool calls + evals into something a customer engineer can read in 30 seconds is exactly the kind of high-leverage product work I love."
> - "the eval pipeline — closing the loop from production failure → regression test → CI gate is the highest-impact thing you can build, and the audio-native angle is the technical part I'd want to go deep on."
> \]

**Customize the bracketed bit to match the role and the interviewer.** Backend interviewer → orchestration. Product interviewer → debug UI or eval pipeline. Founder interviewer → use the full version.

---

## "Why voice AI?" — answer

> Voice is the most natural interface humans have. We've spent 50 years training people to use keyboards and screens. Voice agents flip that — the *system* adapts to the human. That's a much bigger deal than chat: the surface goes from "people willing to type" to "every phone call". I'm drawn to it because the technical stack is genuinely hard — latency budgets in milliseconds, an audio dimension on top of the LLM problem, real-time orchestration, telephony, plus all the eval/observability/safety issues — and because the impact is concrete: healthcare follow-ups, customer support, sales outbound, drive-thrus. Real callers, real outcomes, real consequences when it goes wrong. That's the kind of problem I want to spend years on.

---

## "Why you?" — answer skeleton

Fill in your own STAR-quality stories. The structure:

> I'm a good fit for three reasons.
>
> **One — I've shipped \[X\] in environments that look like Hamming's.** \[Example: shipped a customer-facing product end-to-end on TypeScript + Node + Postgres, where reliability mattered and I owned the postmortems. OR: built and scaled a system to N concurrent users / requests / etc.\]
>
> **Two — I have the product/engineering instinct for messy data → obvious UX.** \[Example: I once \[turned a 500-row spreadsheet workflow into a single-screen tool / built a debugger UI / shipped a feature that cut a manual process from N hours to N minutes\].\] That maps directly to what Hamming PEs do — calls, transcripts, traces, tool events, eval outputs into something obvious and actionable.
>
> **Three — I've been thinking about the eval / reliability problem for $TIME.** \[Example: I've shipped LLM features that I had to evaluate myself, built dashboards I had to instrument, written automated tests for things that didn't have clear pass/fail criteria.\] So when I read the Hamming product I recognize the shape of the problem from the inside, not from the outside.

**Action item before Thursday**: write 3 concrete examples for each of those bullets. They go in the story bank below.

---

## STAR story bank (fill these in before Thursday)

Six prompts. Write a 90-second answer for each, structured as **Situation → Task → Action → Result**. The numbers matter. If you don't have one, work backward from your real experience.

### Story 1 — Hardest debug you've ever done
- **S**: \[the context, the system, the stakes\]
- **T**: \[what you needed to figure out\]
- **A**: \[the steps — instrumentation, hypothesis, isolation, root cause\]
- **R**: \[fix shipped, what you learned, how the team is safer now\]
- **Why this story works for Hamming**: trace-everything, "what happened?" in 30 seconds vs war room.

### Story 2 — Biggest impact you've owned end-to-end
- Pick a feature you took from spec → prototype → ship → iterate. Include the impact number (users, revenue, time saved, error rate cut).
- **Why for Hamming**: matches "Own product features end-to-end" verbatim.

### Story 3 — You disagreed with a teammate or PM, and you were right (or wrong, but learned)
- The "I disagree but I'll commit" muscle. Be specific about how you raised it, how you tested it, what you did when proven wrong.
- **Why for Hamming**: direct, candid, respectful communication is in the JD.

### Story 4 — You shipped under uncertainty / ambiguous requirements
- The "spec was vague, here's how I made it concrete and shipped" story.
- **Why for Hamming**: high-velocity startup, requirements always ambiguous.

### Story 5 — You owned an incident in production
- Real incident. What happened, how you responded, the postmortem, what changed.
- **Why for Hamming**: "Own incidents" is in the JD verbatim.

### Story 6 — You talked to customers and changed your roadmap
- The "feedback loop with users" muscle. Be specific about how often, what you asked, what you changed.
- **Why for Hamming**: "Love talking to users, diagnosing friction, iterating until a feature feels done" is in the PE JD.

### Bonus — A failed project / a time you learned hard
- Self-aware reflection. Mistakes you would not repeat.

**Template to fill in for each story (paste into your scratchpad)**:

```
STORY N: [TITLE]

SITUATION (10 sec)
- Team / company / stakes
- One sentence

TASK (10 sec)
- The specific thing you owned
- One sentence

ACTION (45 sec)
- 3–4 concrete things you did
- Bullets, not paragraphs
- Hit the verbs the JD uses ("instrumented", "shipped", "owned", "iterated")

RESULT (15 sec)
- Quantified outcome
- Lessons / what you carry forward

CONNECTION (10 sec)
- Why this matters at Hamming
- Use one of Hamming's phrases
```

---

## Mock questions — Recruiter / founder screen

This round is mostly behavioral and culture-fit. Listen for "are you a missionary or a tourist".

1. **Tell me about yourself in 60 seconds.** — Practice a story arc, not a resume.
2. **Why Hamming?** — Use your prepared answer.
3. **Why voice AI specifically?** — Use your prepared answer.
4. **What's your bar for "done"?** — Tests, observability in place, customer-tested, on-call runbook updated.
5. **How do you keep velocity at 4x/day deploys?** — Trunk-based dev, feature flags, fast tests, small PRs, ownership over component, automated rollback.
6. **What did you read on our blog / website that resonated?** — Pick one specific post (e.g. seed-funding post, BICS, "Beyond Benchmarks") and explain one specific idea you took from it.
7. **Where do you want to be in 2 years?** — In a role where I've shipped product that customers depend on, mentored at least one engineer, and grown technically into \[area\].
8. **What's your biggest weakness?** — One real weakness + the active mitigation. Avoid the "I work too hard" trope.
9. **Why are you leaving your current role?** — Forward-looking, not bitter. Frame in terms of where you want to grow.
10. **What questions do you have for us?** — Go to the "Questions to ask them" section below.

---

## Mock questions — Technical phone screen

Coding + concept questions. Be ready to talk through your thinking out loud.

### TypeScript / JavaScript trivia
1. Explain the event loop. Microtasks vs macrotasks.
2. `Promise.all` vs `Promise.allSettled` vs `Promise.race` vs `Promise.any` — when each.
3. What's a `WeakMap` and why use one?
4. What does `as const` do?
5. Write a debounce function. Now make it cancellable.
6. What's a memory leak in Node and how do you find one?
7. Implement a simple rate limiter (token bucket).
8. Implement an LRU cache.
9. Async iterators — when would you use one?
10. `Map` vs object — when do you reach for which?

### React / Next.js
11. Server Components vs Client Components.
12. How does `revalidatePath` work?
13. What's the four-layer cache model in Next.js App Router?
14. How would you avoid bundling a secret into the client?
15. When do you reach for `useMemo`?

### Backend / systems
16. Design a function that processes a stream of audio chunks and decides when speech has ended. (VAD + endpointing.)
17. You have a queue of test-call jobs. How do you fan them out across workers and aggregate results?
18. A request to OpenAI is taking 30 seconds in production. Walk me through how you investigate.
19. How do you make a webhook receiver idempotent?
20. Design an idempotency-key system at the API gateway.

### Voice / LLM specific
21. How would you instrument an LLM call for tracing?
22. Walk through a voice agent's pipeline end-to-end.
23. How do you detect a regression in agent quality between deploys?
24. Implement a function that compares two transcripts and reports whether the goal was accomplished. (Sketch LLM-as-judge.)
25. How would you stream tokens from an LLM through your server to the browser?

---

## Mock questions — System design (drill 3 of these as full 45-min mocks)

### Prompt 1: Design the 10K-parallel-call load-test runner

> A customer pastes their voice agent's SIP number and a test specification ("run these 200 scenarios with 50 parallel calls each, in 5 languages"). Hamming must spin up 10,000 simulated callers and produce a per-call pass/fail with full traces. Walk me through the system.

**Answer scaffold**:
- API gateway accepts test-run request → durable record in Postgres → Temporal workflow starts.
- Parent Temporal workflow fans out to N child workflows (one per call), grouped by language/scenario.
- Each child workflow:
  1. Activity: allocate a "test character" (voice persona).
  2. Activity: dial the customer's SIP number via Twilio / LiveKit SIP.
  3. Activity: run the simulated caller agent (LiveKit Agent or Pipecat pipeline) against the customer agent.
  4. Activity: ingest call audio + transcript + tool events.
  5. Activity: run LLM-as-judge eval (two-step pipeline).
  6. Activity: write results to Postgres + audio to S3 + traces to OTel.
- Concurrency: per-customer concurrency limit + provider rate limits enforced via token-bucket in Redis.
- Backpressure: bounded Temporal task queues; workers scale via k8s HPA on queue depth.
- Observability: every activity is a span; trace context propagates from parent workflow down.
- Result aggregation: parent workflow awaits all children, writes aggregate report, fires webhook to customer's CI/CD.
- Failure handling: per-activity retry policy (exponential backoff), heartbeat timeouts for long-running calls, circuit breakers on third-party providers.
- Cost: spot k8s nodes for workers, autoscale to zero when idle.

### Prompt 2: Design production call replay

> A customer's production agent had a failed call yesterday. They click "convert to test case" — what happens? Then how does that test case re-run against their new agent version?

**Answer scaffold**:
- Original production call data: caller audio (in S3), STT transcript, agent transcript, tool events, traces — all already ingested via OTel.
- "Convert to test" action: snapshot the caller-side audio + extract "user intent" via LLM (or use original transcript as instructions for a test character).
- New test case: deterministic spec (caller persona, expected outcomes, audio profile) + reference to original audio for fidelity.
- Re-run: launch a single test call workflow. Test character replays the user's role (using original audio playback OR re-synthesizing with similar voice profile). New agent version runs as the answerer.
- Compare: side-by-side diff of transcripts, tool calls, eval scores. UI shows what changed.
- Promote: if it passes, add to the regression suite. If it fails, surface in the failure dashboard.

### Prompt 3: Design heartbeats / drift detection

> Every five minutes, Hamming replays a golden set of 50 calls against each customer's production agent. If pass rate drops by 10%, alert. Walk me through it.

**Answer scaffold**:
- Cron-style scheduler (or long-running Temporal heartbeat workflow with `continue-as-new`).
- Per customer: fetch golden set from Postgres; spawn N test calls; collect results.
- Statistical check: compute today's pass rate vs rolling 7-day baseline. If z-score > 2, alert. If KL divergence on metric distributions exceeds threshold, alert.
- Alert routing: Slack + email; severity-tagged; deep link to the dashboard.
- De-dupe: alert state machine ensures we don't fire repeatedly for the same regression — alert once, follow up only on resolution or escalation.
- Cost control: golden set is small (50 calls); per-customer concurrency caps; off-peak scheduling for non-critical customers.

### Prompt 4: Design an LLM-as-judge pipeline that achieves 95% human agreement

**Answer scaffold**:
- Calibration set: 200 production calls human-labeled (pass/fail + reasoning category).
- Two-step pipeline:
  1. Extractor step: high-quality LLM reads the transcript + tool events + criteria; outputs structured evidence (quotes, tool-call summaries).
  2. Judge step: a second LLM scores against rubric using only the extracted evidence (reduces hallucination).
- Output: per-criterion pass/fail with reasoning and evidence quotes.
- Bias mitigations: randomize criterion order, force evidence citations, no length-favoring.
- Continuous calibration: weekly re-evaluate the judge against fresh human labels. Track Cohen's kappa over time.
- Override mechanism: when customers override our score, the override goes into a feedback dataset that retrains/re-prompts the judge.

### Prompt 5: Design the "debug a voice call" UI

**Answer scaffold**:
- Single screen, time-synced lanes:
  - Audio waveform (interactive, scrubbable).
  - Speaker-diarized transcript synced to playback.
  - LLM trace timeline (each LLM call as a span; tool calls inline).
  - Eval results panel (per-criterion pass/fail with reasoning).
  - Latency annotations (TTFW, turn-taking, p99 spikes).
- Interactions:
  - Click transcript word → audio seeks.
  - Click trace span → audio + transcript + LLM input/output pinned.
  - Hover eval failure → highlights the offending audio range.
- Compare mode: two calls side-by-side (prod vs replay; before vs after prompt change).
- Performance: virtualized transcript, canvas waveform, lazy-load audio, stream initial 30 sec then prefetch.
- Tech: Next.js App Router, server-fetched call data, client-side audio + waveform, `<audio>` element as single source of truth, TanStack Virtual for transcript.

### Prompt 6: Design RBAC for single-tenant deployments

**Answer scaffold**:
- Org → Workspace → Project hierarchy.
- Roles: Owner, Admin, Engineer, Analyst, Compliance, Viewer.
- Permissions are (resource, action) tuples. Roles bundle them.
- DB: every multi-tenant query filtered by `org_id`. Postgres RLS for defense-in-depth.
- SSO via WorkOS for enterprise; SAML/OIDC.
- Audit log: every privileged action → structured event → exportable to SIEM.
- Single-tenant mode: separate K8s namespace per customer; isolated DB; customer-managed KMS keys; data residency selected on tenant creation.
- Just-in-time access: temporary elevated role with expiry, full audit trail.

### Prompt 7: Design Temporal workflows for outbound dialing with retries

**Answer scaffold**:
- Parent workflow per "dial campaign": dial-list + scenario + concurrency.
- Per-callee child workflow: activity to dial; activity to run agent; activity to write result.
- Retry policy: 3 attempts on transient errors; non-retryable on caller-says-stop or compliance flag.
- TCPA / time-of-day constraints: child workflow sleeps via `workflow.sleep()` until allowed window.
- Idempotency: dial activity uses `(campaign_id, callee_id, attempt)` idempotency key.
- Heartbeats from long-running activities (call in progress) so worker death is detectable.
- Failure handling: dead-letter queue for unrecoverable failures; compensating workflow to refund / re-credit on partial completion.

### Prompt 8: Design p95/p99 latency monitoring across STT/LLM/TTS

**Answer scaffold**:
- Each layer emits OTel spans with `gen_ai.*` attributes + `provider.*` + `latency_ms`.
- Tail-sample on errors and outliers.
- Prometheus / SigNoz rolling histograms per (customer, layer, provider, region).
- Heatmap dashboard: latency over time, by percentile, sliced by dimensions.
- Alert rules: p99 > N ms for K minutes → page.
- Drill: alert links to a query that shows top-N traces by latency in the window.
- Root-cause aid: per-trace, show which span owned the delta — STT, LLM, TTS, network.

---

## Mock questions — Behavioral (round 3-style)

1. Tell me about a time you owned a customer outcome end-to-end.
2. Tell me about a time you fixed a production incident.
3. Tell me about a time you made a hard tradeoff between velocity and craftsmanship.
4. Tell me about a feature you killed.
5. Tell me about a time you simplified something complex.
6. Tell me about a disagreement with a manager and how it resolved.
7. Tell me about your most painful debugging experience.
8. Tell me about feedback you got and how you acted on it.
9. Tell me about a time you mentored someone.
10. Tell me about a time you had to learn a new technology fast.
11. Tell me about a time you shipped under-spec / under-resourced.
12. Tell me about a time you said no.

For each, have a story ready that hits one of Hamming's JD phrases.

---

## Questions YOU ask THEM (20+)

Have at least 8 ready per round. Lean into specifics.

### Product / strategy (good for founder / PM-shaped round)
1. The product arc went prompt optimization → RAG/agent reliability → voice. Where does it go next, and what would have to be true for you to start it?
2. With speech-to-speech models maturing, how do you see Hamming's eval methodology shifting? Audio-native eval seems to become *more* valuable, not less.
3. Cisco partnership — how is that distribution working in practice? Is it changing your roadmap?
4. The Voice Loop podcast keeps surfacing ASR as the bottleneck. Do you think the right move is investing in better ASR or routing around it?
5. The customer mix leans heavy on healthcare. Is that the strategic bet, or where the gravity happened to be?

### Engineering culture
6. Four deploys a day is impressive. What's the rollback story when one of those four has a regression?
7. How does on-call work? What's the biggest pain point right now?
8. How do you do postmortems? Any rituals that you've seen catch on or fail?
9. Cursor / Zed / Devin in the JD — how is the team actually using code-gen day-to-day?
10. Where is observability today, and what would "trace-everything in 30 seconds" actually require to be true?

### Customer-facing (for PE round)
11. How does the weekly check-in cadence with customers actually work? Who runs it, what questions do you ask?
12. When you ship a feature, how do you know within a week whether it's working?
13. What's a customer you'd love to land that you haven't yet, and why is it hard?
14. What's an example of a feature you killed because customers told you to?

### Infra-specific (for BE/Infra round)
15. What's the biggest scaling bottleneck on 10K parallel calls right now?
16. Where does Temporal hurt you? Where does it sing?
17. SigNoz over Datadog — what tipped that decision, and would you make it again?
18. What's the most expensive line of your infra bill, and what would have to change to halve it?
19. Walk me through the last time you had to fail over a critical third-party provider mid-call.

### Personal / fit
20. What does someone failing in their first 90 days look like at Hamming?
21. What would make Sumanyu thrilled at the six-month mark for this role?
22. Who's the engineer on the team I'd most want to learn from in my first three months?
23. What's the thing about Hamming that's harder than the JD makes it sound?
24. If I take this job, in 12 months what skill will I have that I don't have now?

### Killer "show I listened" questions (high signal)
25. **"How do you weight LLM-as-judge against deterministic scorers for the 95–96% human-agreement number — and how do you keep the judge model itself from drifting?"** This question shows you understand the eval architecture is itself susceptible to drift.
26. **"Sumanyu's mentioned self-healing voice agents on AIMinds as the holy grail. What does the substrate for that look like in the product today, and what's the gap?"** Direct reference to a podcast moment — signals you actually consumed his content.
27. **"How are you thinking about the inevitable shift to speech-to-speech models? Audio-native eval seems to become *more* valuable when the transcript layer disappears."** Shows technical depth + market awareness.
28. **"The 4-type drift framework — STT / LLM / TTS / behavioral — is the most underappreciated insight in voice QA. Which of the four do customers under-monitor most, and what's the most common surprise drift you've caught?"** Shows you absorbed their unique IP.
29. **"Lilac Labs / drive-thru gets mentioned as the hardest domain. What was the breakthrough that made it work — was it audio simulation fidelity, scenario generation, or something else?"** Specific, customer-grounded, lets the interviewer brag a bit.

**Tip**: pick questions that show you've read the room. Don't ask all of them. 1–2 product, 1 culture, 1 personal is plenty per round.

---

## Things to absolutely NOT do

- Don't memorize this verbatim and recite. Internalize it, then improvise.
- Don't quote Hamming's marketing copy back at them. Use ideas in your own words.
- Don't pretend you know something you don't. "I don't know, here's how I'd find out" is a complete answer.
- Don't bring up Marius's departure unprompted. If asked, "I saw a public mention, I'd love to learn how the team is structured today" is safe.
- Don't trash competitors gratuitously. Respect them, then position.
- Don't ask about salary / equity / WFH on round 1. Recruiter handles that.
- Don't be vague about your stories. Numbers and verbs always.
- Don't say "I'm passionate about AI". Everyone says that. Show, don't tell.

---

## Last 10 minutes before the interview

- Re-read the survival kit at the top of `00`.
- Re-read your Why-Hamming answer.
- Re-read your Story 1 and Story 5.
- Three deep breaths. Smile before the camera turns on. Show up curious, not desperate.

---

## After the interview — same day

Send a thank-you note within 4 hours. Four sentences:

```
Hi [Name],

Thanks for the time today. I left even more excited about [specific thing
they said or you discussed — e.g. "the closed-loop production-failure-to-test workflow"
or "the way you're thinking about audio-native eval under speech-to-speech models"].

[One concrete follow-up: e.g. "I started reading the BICS paper after we talked —
the methodology really does map cleanly to what you're doing on voice."]

Looking forward to next steps.

[Your name]
```

Specific. Personal. Forward-looking. Done.
