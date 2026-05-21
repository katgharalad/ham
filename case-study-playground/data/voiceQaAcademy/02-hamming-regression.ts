import type { QaLesson } from "@/lib/voiceQaTypes";

export const hammingRegressionLesson: QaLesson = {
  slug: "02-hamming-regression",
  order: 2,
  title: "Regression Testing & Behavior Drift",
  emoji: "📉",
  sourceLabel: "Hamming — AI Voice Agent Regression Testing",
  sourceUrl: "https://hamming.ai/blog/ai-voice-agent-regression-testing",
  oneLineWhy:
    "Why voice regressions are spectral rather than binary, the four kinds of drift, and how to design baselines, statistical gates, and cadence so silent degradation never reaches production.",
  estimatedMinutes: 40,
  phase: "core",
  prerequisites: [
    "Lessons 0–1 (you can draw the pipeline and write a single scenario)",
    "Familiarity with basic statistics: median, percentile, simple hypothesis test",
  ],
  learningObjectives: [
    "Explain why voice regression compares distributions, not strings, and demonstrate this with a Python comparison",
    "Name the four Hamming drift types and the canonical metric that detects each",
    "Design a regression cadence (per-PR, per-deploy, weekly prod) and explain what runs at each",
    "Distinguish regression testing from A/B testing and pick the right one given a traffic volume",
  ],
  theory: [
    {
      heading: "1. Why voice regression is not a string diff",
      body: `Traditional regression: \`actual == expected\` → diff → fail. Easy.

For a voice agent, the same scenario can produce two outputs that are *both correct* and yet not equal:

\`\`\`
Run 1: "Sure — can I have your account number, please?"
Run 2: "Of course. What's your account number?"
\`\`\`

Both pass the rubric (asks for account number, polite, no PHI before verification). String diff would say "regression!" — but the user experience is equivalent.

**So what does regression mean for voice?** It means **the distribution of outcomes shifted in a way that matters**. Concretely you compare runs of N (e.g. 200) scenarios between baseline and candidate, and you compare:

- Task completion rate Δ
- Per-intent completion rate Δ (don't let one broken intent hide in the average)
- Latency P50 / P95 / P99 Δ
- LLM-judge score distribution Δ
- Tool-call accuracy Δ
- Compliance pass rate Δ (binary — should be 100%)

A regression is a statistically significant negative shift on any critical metric. The interview phrase: "I compare distributions, not strings."

**Concrete Python:**

\`\`\`python
from scipy import stats

baseline_completion = [r.completed for r in baseline_runs]  # 200 bools
candidate_completion = [r.completed for r in candidate_runs]

base_rate = sum(baseline_completion) / len(baseline_completion)
cand_rate = sum(candidate_completion) / len(candidate_completion)

# Two-proportion z-test
n1, n2 = len(baseline_completion), len(candidate_completion)
p1, p2 = base_rate, cand_rate
p_pool = (sum(baseline_completion) + sum(candidate_completion)) / (n1 + n2)
se = (p_pool * (1 - p_pool) * (1/n1 + 1/n2)) ** 0.5
z = (p2 - p1) / se
p_value = 1 - stats.norm.cdf(abs(z))   # one-sided

if cand_rate < base_rate and p_value < 0.05:
    raise RuntimeError(f"Regression: {base_rate:.2%} → {cand_rate:.2%}, p={p_value:.3f}")
\`\`\`

This is the **minimum viable regression gate**. Real systems add per-intent slicing and per-cohort slicing so a small global drop doesn't mask a 20% drop on one intent.`,
      confidence: "industry-pattern",
    },
    {
      heading: "2. The four kinds of drift",
      body: `Hamming distinguishes four drift surfaces, each requiring its own detection metric. Memorize the table — interviewers love this question.

| Drift type | What changes | Canonical detection metric | Typical cause |
| --- | --- | --- | --- |
| **STT drift** | Word error rate, confidence scores, domain term accuracy | WER on a fixed golden audio set | Acoustic model update by STT vendor |
| **LLM drift** | Format compliance, instruction following, refusal patterns | JSON-tool-call validity + scenario completion | Provider ships new model snapshot |
| **TTS drift** | Naturalness, prosody, pronunciation | Mean opinion score (MOS) or proxy; users complain "robotic" | Voice model update by TTS vendor |
| **Behavioral / E2E drift** | Containment, completion, FCR | Task completion + FCR vs baseline | Compound effects of the above |

**The cruel math:** Hamming's drift detection guide cites **1–2% weekly degradation compounding to 15–20% over three months**. You will not notice it week to week. You only notice it when a customer cancels.

**Detection strategy:**

\`\`\`python
# Pseudocode: weekly drift gate
def weekly_drift_check(metric_name, current_value, baseline):
    delta = (current_value - baseline) / baseline
    if abs(delta) > 0.10:                          # 10% deviation
        alert(severity="page", metric=metric_name, delta=delta)
    elif abs(delta) > 0.05:
        alert(severity="ticket", metric=metric_name, delta=delta)
\`\`\`

Hamming's rule of thumb is to alert on >10% deviation from baseline. The 5% tier is for trend tracking, not a page.

**Why STT drift gets its own detector:** STT errors *cascade*. A 2% WER bump on critical-vocabulary words (drug names, account types, dollar amounts) can show up as a 15% completion drop because downstream NLU sees garbled tokens. Catching it at the STT layer is much cheaper than debugging from completion.`,
      confidence: "documented",
    },
    {
      heading: "3. Designing the regression suite and cadence",
      body: `Regression suite size is a balance: too small misses bugs, too large is slow on every PR. Hamming's and Coval's norms suggest **~50 core scenarios** for the per-PR suite and an extended **200+** suite for nightly and weekly runs.

**Suite composition (the canonical 50):**
- 15 primary use cases (the things users actually call about)
- 5 authentication / identity verification flows
- 10 transactional paths (book, cancel, modify, pay)
- 10 information retrieval (FAQ, status checks)
- 5 escalation paths (human handoff, callbacks)
- 5 error recovery (misunderstanding, tool failure, no-such-record)

**Cadence:**

| When | What runs | Why |
| --- | --- | --- |
| Every PR | Affected scenarios + core 50 | Catch obvious breakage before merge |
| Every deploy to staging | Full 200+ suite + compliance | Statistical confidence before going live |
| Every prompt change | Full suite (prompts reroute intents) | Prompt edits often look harmless and aren't |
| Every model update | Full suite + extended adversarial | New models behave differently even on same prompt |
| Weekly on production | Full suite against prod baselines | Catch silent upstream drift |
| Quarterly | Recalibrate judge against human labels | Prevent judge drift |

**Why weekly prod regression specifically:** Hamming's deployment analysis cites that **~40% of regressions originate from upstream model providers** silently updating models. Your git history can be empty for two weeks and your quality still drops. The cure is calendar-driven regression, not deploy-driven.`,
      confidence: "documented",
    },
    {
      heading: "4. Regression vs A/B testing — different questions, different math",
      body: `Engineers confuse these constantly. They are not the same and you cannot substitute one for the other.

| | Regression testing | A/B testing |
| --- | --- | --- |
| Question | "Did anything break?" | "Is variant B actually better?" |
| Comparison | Candidate vs frozen baseline | Two live variants in parallel |
| Statistical bar | Block if metric drops past threshold (one-sided) | Two-sided significance + minimum detectable effect |
| Sample needed | ~200 scenarios per run | ~1000+ calls per variant for 95% confidence |
| Traffic required | Low (synthetic) | High (real users) |
| When to use | Always | Only when you have the volume |

**Hamming's pragmatic ladder:**
1. Pre-launch / <100 daily calls — regression only, no A/B
2. >100 daily calls — regression + production monitoring
3. >1000 daily calls per variant — add A/B for optimization questions

**The trap:** teams with low traffic try to A/B test prompt changes and get unstable results, then conclude "testing doesn't work." They needed regression, not A/B.

**The interview answer:** "Regression guards stability; A/B optimizes between alternatives. Different questions, different statistical machinery, different prerequisites."`,
      confidence: "documented",
    },
    {
      heading: "5. Frozen baselines, frozen judges, and the audit trail",
      body: `For any of this to work, you need **immutable reference points**. Otherwise "completion rate" means different things week to week.

**Three things to freeze:**

1. **Baseline metric values.** Set them at launch. Re-baseline only after a major (intentional) shift, and document it in a release note. Otherwise the baseline silently drifts up to match degradation and you stop detecting regressions.
2. **Judge model + judge prompt version.** If your LLM-as-judge uses \`gpt-4o\`, pin a specific snapshot (\`gpt-4o-2024-08-06\`) for SLO scoring. Recalibrate quarterly against human labels.
3. **Dataset version.** Tag every scenario set version (\`v3.2\`) and pin the experiment to it. Diffs between dataset versions get release notes too.

**Audit trail example:**

\`\`\`yaml
experiment:
  id: 2025-W42-reg-001
  agent_sha: a1b2c3d
  agent_prompt_version: v2.4.1
  dataset_version: v3.2
  judge_model: gpt-4o-2024-08-06
  judge_prompt_version: v1.3
  baseline_id: 2025-W40-baseline
results:
  task_completion: 0.872 (baseline 0.881, Δ -0.9pp, p=0.31)
  ttfa_p95: 1620ms (baseline 1580ms, Δ +40ms, p=0.04)
  ...
verdict: SHIP    # no critical regression
\`\`\`

This is what a regression run actually looks like. The artifact is small, comparable across weeks, and lets you do incident root-cause months later.

**Pro tip:** the moment a metric is treated as "the SLO," the version of *everything that produces it* becomes load-bearing. Freeze first, fancy later.`,
      confidence: "industry-pattern",
    },
  ],
  workedExamples: [
    {
      id: "h2-w1",
      title: "Worked example — designing a per-PR regression gate",
      scenario:
        "Your team is shipping a prompt tweak for a banking IVR replacement. Define the regression gate that will run on the PR before it can merge.",
      walkthrough: `**Step 1 — Pick the gating metrics.** Three that matter for banking:
- Task completion (per intent + global)
- Compliance pass rate (must be 100%)
- TTFA P95

**Step 2 — Pick the dataset.** Use \`core_50\` for PR speed, full 200+ for staging deploy.

**Step 3 — Define the gate thresholds.**
- Task completion: block if global drops more than 3pp **or** any intent drops more than 5pp.
- Compliance: block on any single failure.
- TTFA P95: block if regression is more than 200ms.

**Step 4 — Implement as CI step.**

\`\`\`yaml
# .github/workflows/voice-regression.yml (sketch)
- name: Run voice regression
  run: |
    python -m voice_qa.run \\
      --dataset core_50@v3.2 \\
      --agent-sha $GITHUB_SHA \\
      --judge-model gpt-4o-2024-08-06 \\
      --judge-prompt v1.3 \\
      --baseline 2025-W40-baseline \\
      --gates "completion_drop<=0.03,intent_drop<=0.05,compliance==1.0,ttfa_p95_drop<=200"
\`\`\`

**Step 5 — Make the failure actionable.** The runner should emit a markdown report on the PR with:
- which scenarios failed,
- which metrics tripped the gate,
- a link to the trace explorer for the failing calls,
- the diff from baseline per intent.

A reviewer should be able to decide ship/no-ship in under two minutes.`,
    },
    {
      id: "h2-w2",
      title: "Worked example — detecting STT drift with a frozen audio set",
      scenario:
        "You want to detect if Deepgram has silently updated their model and changed WER on your domain. Build a weekly STT drift check.",
      walkthrough: `**Setup once at launch:** record (or simulate via TTS) 200 audio clips covering your domain vocabulary — drug names, dollar amounts, account types, common accents. Manually transcribe to get ground truth. Store as immutable golden set \`stt_golden_v1\`.

**Weekly job:**

\`\`\`python
import jiwer  # Word Error Rate library

golden = load_golden_set("stt_golden_v1")  # [{audio, truth}]
baseline_wer = 0.064  # set at launch

scores = []
for sample in golden:
    hypothesis = deepgram.transcribe(sample.audio)
    wer = jiwer.wer(sample.truth, hypothesis)
    scores.append((sample, wer))

current_wer = sum(w for _, w in scores) / len(scores)
delta = current_wer - baseline_wer

# Slice by domain term to catch vocabulary-specific regressions
by_term = group_by(scores, key=lambda s: s[0].domain_tag)
worst_term = max(by_term.items(), key=lambda kv: avg_wer(kv[1]))

if delta > 0.01:                # 1pp absolute increase
    alert(f"STT drift: WER {baseline_wer:.1%} → {current_wer:.1%}")
if avg_wer(by_term[worst_term[0]]) - baseline_wer > 0.05:
    alert(f"Per-term STT drift on {worst_term[0]}: +{...}")
\`\`\`

**Why this matters:** an STT drift of 1–2pp on a single domain (drug names) can silently torpedo a 10% slice of your calls without showing in global completion until it's too late. You catch it at the STT layer cheaply.`,
    },
  ],
  commonMistakes: [
    {
      mistake: "Using string equality between runs as the regression signal.",
      why: "Voice agents produce semantically equivalent but lexically different outputs — string diff yields constant false positives and dulls the alarm.",
      instead: "Compare distributions of outcomes (completion, latency, judge score) with statistical tests.",
    },
    {
      mistake: "Only running regression on deploy.",
      why: "Misses upstream model drift, which Hamming reports as ~40% of regressions and which is independent of your deploys.",
      instead: "Run weekly production regression on a calendar cadence regardless of git activity.",
    },
    {
      mistake: "Reporting only global averages, no per-intent slicing.",
      why: "A 30% drop on one intent can be invisible when averaged with seven stable intents.",
      instead: "Always slice by intent, persona, and acoustic cohort; gate on the worst slice, not the average.",
    },
    {
      mistake: "Letting the LLM judge drift along with the baseline.",
      why: "If your judge model and judge prompt are not version-pinned, the 'pass rate' means something different each week.",
      instead: "Freeze judge model snapshot + judge prompt version; recalibrate quarterly against human labels.",
    },
    {
      mistake: "Trying to A/B test with 50 calls per variant.",
      why: "Statistically powerless; results bounce around and erode trust in testing as a discipline.",
      instead: "Use regression until you have the traffic for A/B (~1000+ calls per variant for 95% confidence).",
    },
  ],
  keyTakeaways: [
    "Voice regressions are spectral — compare distributions, slice by intent, use statistical tests.",
    "Four drifts: STT, LLM, TTS, behavioral E2E — each has its own canonical detector.",
    "Cadence matters: PR + deploy + weekly prod + quarterly judge recalibration.",
    "Regression and A/B testing answer different questions; A/B needs ~1000+ calls per variant.",
  ],
  interviewBullets: ["I gate deploys on a per-intent slice plus a global statistical test, not a string diff.",
    "'Weekly prod regression catches upstream drift even when our repo is unchanged — Hamming cites ~40% of regressions come from that source.",
    "'Judge model and prompt are version-pinned; I recalibrate against human labels quarterly.",
    "'Regression and A/B answer different questions — I don't A/B until I have the call volume for power.",
  ],
  readAloud: [
    "Voice agent regression is not a string diff because semantically equivalent responses still pass — I compare distributions of outcomes instead.",
    "Roughly forty percent of voice agent regressions can come from upstream model providers changing without any deploy on our side.",
    "I run regression on every pull request, every deploy, every prompt change, every model change, and once a week against production traffic.",
    "I gate on per-intent slices, not only global averages, so a thirty percent drop on one intent cannot hide in the noise.",
    "There are four drift types: speech to text drift, language model drift, text to speech drift, and end to end behavioral drift.",
    "Each drift type has its own canonical detector — word error rate on a frozen audio set catches speech to text drift cheaply.",
    "Regression testing guards stability with synthetic scenarios; A/B testing optimizes between alternatives and needs production traffic.",
    "I do not A/B until I have around one thousand calls per variant — under that I lack statistical power and the results bounce.",
    "I version pin the judge model and judge prompt — otherwise pass rate silently changes meaning week to week.",
  ],
  quiz: [
    {
      id: "h2-q1",
      question: "What approximate percentage of voice agent regressions does Hamming attribute to upstream provider changes?",
      options: ["~5%", "~40%", "~90%", "0% — only local code matters"],
      correctIndex: 1,
      explanation:
        "Hamming's deployment analysis cites ~40% from upstream model/provider changes — this is the empirical basis for weekly prod regression even on quiet weeks.",
      difficulty: "medium",
    },
    {
      id: "h2-q2",
      question: "Which detector is the cheapest way to catch STT drift before it cascades into completion drops?",
      options: [
        "Manual call listening on Fridays",
        "WER measured on a frozen, immutable golden audio set with domain vocabulary",
        "Completion-rate alert only",
        "Restart the STT service nightly",
      ],
      correctIndex: 1,
      explanation:
        "A version-frozen golden audio set with domain-specific vocabulary detects STT regressions at the layer they occur, much cheaper than debugging from completion.",
      difficulty: "medium",
    },
    {
      id: "h2-q3",
      question:
        "Your prompt change improved median latency 20% but completion rate dropped 8%. The right CI action is:",
      options: [
        "Ship — latency improved.",
        "Block deploy or roll back; 8pp completion drop almost always outweighs a 20% latency gain.",
        "Ignore — you cannot prove causality.",
        "Run A/B with 50 calls per variant.",
      ],
      correctIndex: 1,
      explanation:
        "Completion regressions are the strongest red flag. The regression gate should block; then slice by intent to find the cause.",
      difficulty: "medium",
    },
    {
      id: "h2-q4",
      question: "Which is NOT one of the four drift types in Hamming's framework?",
      options: ["STT drift", "LLM drift", "CDN cache drift", "Behavioral / E2E drift"],
      correctIndex: 2,
      explanation: "The four are STT, LLM, TTS, and behavioral E2E drift. CDN caching is not part of the voice-agent drift framework.",
      difficulty: "easy",
    },
    {
      id: "h2-q5",
      question:
        "You have ~80 calls per day in production. A PM asks you to A/B two prompts. The most honest engineering answer is:",
      options: ["Yes, we'll get results next week.",
        "'We don't have the traffic for statistical power — let's use a regression compare on a fixed 200-scenario suite instead.",
        "'We'll just ship whichever the CEO likes.",
        "'Run A/B with 10 calls per variant and trust gut feel.",
      ],
      correctIndex: 1,
      explanation:
        "~80/day per variant is far below the ~1000+ needed for 95% confidence. Regression on synthetic scenarios is the right tool until traffic grows.",
      difficulty: "medium",
    },
  ],
  practice: [
    {
      id: "h2-p1",
      title: "Two-proportion regression gate",
      prompt:
        "Implement the two-proportion z-test snippet from the lesson, but extend it to slice by intent and also report which intent is the worst regression. Test against synthetic data where intent 'billing' drops 10pp and others are flat.",
      timeMinutes: 20,
      successCriteria: [
        "Computes per-intent deltas",
        "Returns the worst-offending intent name",
        "Triggers a gate failure with a clear message",
        "Handles small sample sizes gracefully (warns instead of crashing)",
      ],
    },
    {
      id: "h2-p2",
      title: "Draft the weekly regression runbook",
      prompt:
        "Write a one-page runbook for the on-call engineer that explains: what the weekly prod regression job does, what to do when it alerts, how to determine if a regression is upstream-model vs internal, and how to triage to the responsible owner. Include exact metric thresholds.",
      timeMinutes: 25,
      successCriteria: [
        "Specific thresholds (e.g. completion drop >3pp pages)",
        "Decision tree for upstream vs internal",
        "Includes judge-recalibration cadence",
        "Names owners (STT, LLM, TTS, app team)",
      ],
    },
    {
      id: "h2-p3",
      title: "Audit a regression report",
      prompt:
        "Given this report — global completion -1.1pp (p=0.18), TTFA P95 +35ms (p=0.06), intent 'refund' completion -8pp (p=0.01), compliance 100% — would you ship? Write a one-paragraph reviewer comment justifying the decision.",
      timeMinutes: 8,
      successCriteria: [
        "Block on refund regression",
        "Explicitly cites per-intent slice as the deciding factor",
        "Asks for slice-by-cohort follow-up",
        "References baseline + dataset version",
      ],
    },
  ],
  flashcards: [
    { id: "h2-f1", front: "Voice regression compares...", back: "Distributions of outcomes (completion, latency, judge), not strings" },
    { id: "h2-f2", front: "% regressions from upstream models", back: "~40% (Hamming deployment data)" },
    { id: "h2-f3", front: "Four drift types", back: "STT, LLM, TTS, behavioral E2E" },
    { id: "h2-f4", front: "Calls/variant for A/B at 95% confidence", back: "~1,000+ per variant" },
    { id: "h2-f5", front: "Drift alert thresholds", back: ">10% from baseline pages; >5% trends" },
    { id: "h2-f6", front: "Things to freeze for comparability", back: "Baseline values, judge model+prompt, dataset version" },
    { id: "h2-f7", front: "Weekly prod regression purpose", back: "Catch silent upstream model drift independent of deploys" },
  ],
  furtherReading: [
    { label: "Hamming — Voice Agent Drift Detection", url: "https://hamming.ai/blog/voice-agent-drift-detection-guide" },
    { label: "Hamming — Testing in CI/CD", url: "https://hamming.ai/resources/voice-agent-testing-ci-cd-regression-load-security" },
  ],
};
