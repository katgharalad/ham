# 00 — Overview and Study Schedule

> Navigation: **00 Overview** · [01 Hamming](./01_HAMMING_DEEP.md) · [02 Voice AI](./02_VOICE_AI_DOMAIN.md) · [03 Backend](./03_TECHNICAL_BACKEND_INFRA.md) · [04 Product](./04_TECHNICAL_PRODUCT_FRONTEND.md) · [05 Evals](./05_LLM_EVALS_AND_OBSERVABILITY.md) · [06 Competitors](./06_COMPETITORS_AND_MARKET.md) · [07 Behavioral](./07_BEHAVIORAL_AND_QUESTIONS.md)

Your operating manual for the next four days. Read this first, then drill the rest in the order below.

---

## How to use this notebook

Eight files. Read them in this order on the first pass:

1. `01_HAMMING_DEEP.md` — everything Hamming. Drives every answer you give.
2. `02_VOICE_AI_DOMAIN.md` — the domain language they speak.
3. `05_LLM_EVALS_AND_OBSERVABILITY.md` — the core technical thesis of the product.
4. `06_COMPETITORS_AND_MARKET.md` — be the most informed candidate on the market.
5. `03_TECHNICAL_BACKEND_INFRA.md` — drill if Backend/Infra leaning.
6. `04_TECHNICAL_PRODUCT_FRONTEND.md` — drill if Product Engineer leaning.
7. `07_BEHAVIORAL_AND_QUESTIONS.md` — story bank, mock questions, questions you ask.
8. Back to `00_OVERVIEW_AND_SCHEDULE.md` for the day-of checklist.

**Drill loop**: read a section, close the file, recall the bullets out loud, re-open, fix gaps. Repeat at decreasing frequency (spaced repetition: same day, +1 day, +2 days).

Every technical section ends with "Key questions an interviewer might ask" — treat those as your self-quiz set.

---

## Bare-minimum survival kit (if you only had 1 hour)

Memorize these. They turn every fuzzy answer into a confident one.

1. **One-liner pitch**: "Hamming is the complete QA platform for voice AI agents — pre-deployment simulation, post-deployment monitoring. The flight simulator for voice agents."
2. **Three pillars**: simulate (1,000+ concurrent calls, auto-generated scenarios) → evaluate (audio-native, 50+ metrics, 95–96% agreement with human evaluators) → monitor (real-time scoring, heartbeats, production call replay).
3. **Traction numbers**: 4M+ calls analyzed, 10K+ agents monitored, customers include Podium, Bland Labs, Smith.ai, Grove AI, NextDimensionAI, Mia Labs, Basata, 11x, Luma Health. Cisco strategic partnership.
4. **Funding**: $3.8M seed (Dec 2024), led by Mischief, joined by YC, AI Grant, Pioneer, Coalition Operators, Coughdrop, NEA. ~$4.3–4.5M total. YC S24 batch.
5. **Founder**: Sumanyu Sharma — Head of Data at Citizen (4× MAU, $0→$Ms ARR), Senior Staff DS at Tesla (AI sales program at $100Ms/yr), U Waterloo BASc. Co-founder Marius Buleandra previously at Anduril, Citizen, Spell.
6. **Stack**: Next.js, TypeScript, Tailwind, Node.js, Python, LiveKit, Pipecat/Daily, Temporal, AWS, k8s, PostgreSQL, Redis, Terraform, OpenTelemetry, SigNoz, OpenAI, Anthropic, STT/TTS providers.
7. **Engineering culture**: prod deploys 4×/day, ranked #1 eng team on workweave.ai, "outcomes over output", "demo early, document decisions", "own incidents".
8. **Core thesis**: voice agents are probabilistic systems (STT + LLM + TTS + telephony all introduce variability). Small prompt/model/infra changes cause silent regressions. Manual QA does not scale. The fix is automated simulation + production monitoring + audio-native evals.
9. **The "flight simulator for voice agents" framing** explicitly maps to Tesla's Shadow Mode for self-driving — every production failure becomes a test scenario. 95%+ accuracy from simulation to reality.
10. **Compliance posture**: SOC 2 Type II, HIPAA with BAA, RBAC/SSO, single-tenant, data residency US/EU/UK.

---

## 4-day study schedule (Sun Nov 17 → Thu Nov 21)

Today is Sunday night. Interview is Thursday. You have effectively 4 days of prep including the evening of Thursday's interview.

Tune blocks to your real schedule. The point is: company knowledge gets locked in early, technical drilling gets the bulk of time, mock interviews and rest get the last day.

### Day 1 — Sunday night / Monday (foundation)

| Block | Duration | What |
|---|---|---|
| Sun late night | 1h | Skim `00`, fully read `01_HAMMING_DEEP.md`. Memorize survival-kit items 1–4. |
| Mon AM | 2h | Re-read `01_HAMMING_DEEP.md`. Recall company facts cold. Read the linked Hamming blog posts (seed funding, BICS, LLM experimentation, Cisco partnership, evaluation framework) on your own. |
| Mon mid | 2h | `02_VOICE_AI_DOMAIN.md` end to end. Sketch the cascaded-pipeline diagram from memory. |
| Mon PM | 2h | `05_LLM_EVALS_AND_OBSERVABILITY.md`. Watch / skim 1 LangSmith or Braintrust video for context. |
| Mon evening | 1h | Listen to 1 episode of "The Voice Loop" podcast (Ultravox, Versaia, or Brian Jeppesen). Take 5 bullet notes. |

### Day 2 — Tuesday (role-specific technical)

| Block | Duration | What |
|---|---|---|
| Tue AM | 3h | If both roles: do `03_TECHNICAL_BACKEND_INFRA.md`. If product-leaning: do `04_TECHNICAL_PRODUCT_FRONTEND.md` first. Diagram LiveKit + Temporal flow on paper. |
| Tue mid | 2h | The other technical file (cover both, even if one is your lean). Knowing both signals breadth. |
| Tue PM | 2h | Hands-on lab: clone HammingHQ/hamming-examples and HammingHQ/evals-ts, run an example. Read `bug-in-the-code-stack` README. |
| Tue evening | 1h | Skim Next.js docs (App Router), LiveKit quickstart, Temporal docs intro. |

### Day 3 — Wednesday (competitors, behavioral, drilling)

| Block | Duration | What |
|---|---|---|
| Wed AM | 1.5h | `06_COMPETITORS_AND_MARKET.md`. Memorize the one-line positioning of each competitor and how Hamming beats them. |
| Wed mid | 2h | `07_BEHAVIORAL_AND_QUESTIONS.md`. Write out STAR stories for the 6 prompts. Say them out loud, time yourself (~2 min each). |
| Wed PM | 2h | Mock system-design rounds: pick 3 prompts from `07` (e.g. "design the 10K parallel call runner", "design production call replay", "design LLM-as-judge"). Whiteboard / Excalidraw each in 45 min. |
| Wed evening | 1.5h | Mock technical phone screen with a friend OR self-record yourself answering the technical screen questions. |

### Day 4 — Thursday (peak day)

| Block | Duration | What |
|---|---|---|
| Thu AM | 1h | Re-read survival kit + `01_HAMMING_DEEP.md` + the 20 "questions to ask them" from `07`. |
| Thu mid | 1h | Recall drill — pick a random section header from each file and recite the bullets. Fix gaps. |
| Thu before interview | 30m | Re-read your STAR stories. Read your "Why Hamming?" answer twice. Drink water. Eat. Walk. Breathe. |
| Interview window | — | Show up early. Take notes. Ask the questions you prepared. |
| Post-interview | 30m | Send thank-you note within 4 hours referencing 1 specific thing discussed. Decompress. |

---

## Daily review loop (do this every day)

- 5 min in the AM: recite the 10 survival-kit items out loud.
- 10 min in the PM: pick 3 sections at random and recall bullets.
- Last 5 min before bed: open `07_BEHAVIORAL_AND_QUESTIONS.md` and silently re-read your "Why Hamming?" answer.

---

## Pre-interview-day checklist

**Technical setup (if any round is video):**
- Camera + mic tested.
- Quiet, well-lit room. Plain background or tidy.
- Charger plugged in. Phone on do-not-disturb.
- Notebook + pen visible (you take notes — interviewers love this).
- Tabs open: your STAR-story doc, the `07` "questions to ask them" list, a blank Excalidraw / scratchpad for whiteboarding.
- Backup: phone with hotspot and the meeting link.

**Mental setup:**
- 8 hours sleep the night before. Do not cram past 10pm Wednesday.
- Eat a real meal 1–2 hours before.
- 20-min walk before the call to lower cortisol.
- Three deep breaths immediately before joining.

**Logistics:**
- Confirm time zone with recruiter.
- Re-read the most recent email thread for context (interviewer names, any prep they requested).
- Have the JD open in a tab.

**During:**
- Mirror the interviewer's pace. If they're casual, be casual. If they're crisp, be crisp.
- "Let me think about that for a second" is a complete sentence.
- Ask one clarifying question on every technical / system-design prompt before diving in.
- Show enthusiasm without being a fanboy. "I've been studying the product all week, the heartbeats feature is genuinely clever because..." beats "I love Hamming so much".
- At the end of every round, ask at least one question from your `07` list.

**After:**
- Within 4 hours: thank-you note. Specific reference. Reaffirm interest. Done in 4 sentences.

---

## Mantras (Whiplash mode)

- Reliability is the moat in voice AI. That is the whole job.
- Voice agents are probabilistic systems. The job is to make a probabilistic thing feel deterministic to the customer.
- Manual testing does not scale. Automation + observability + replay = the only way.
- Audio-native evals catch what transcript-only evals miss.
- Production replay turns every failure into a permanent regression test.
- 4× per day deploys. Demo early. Own incidents. Outcomes over output.
