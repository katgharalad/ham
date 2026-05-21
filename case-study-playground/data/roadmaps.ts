export type RoadmapLevel = {
  level: number;
  title: string;
  goal: string;
  components: string[];
  dataModel: string[];
  pseudoCode: string;
  commonMistake: string;
  fdeLesson: string;
};

export const ROADMAP_LEVELS: RoadmapLevel[] = [
  { level: 1, title: "Text-only test runner", goal: "Validate dialog logic without audio", components: ["Scenario JSON", "Mock user turns", "Agent stub", "Transcript evaluator"], dataModel: ["Scenario", "Turn", "EvalResult"], pseudoCode: "for turn in scenario.turns:\n  reply = agent.respond(turn)\n  transcript.append(reply)\nassert evaluator.score(transcript)", commonMistake: "Assuming text tests prove voice quality", fdeLesson: "Fast inner loop for prompt iteration — not sufficient for launch sign-off" },
  { level: 2, title: "Voice wrapper", goal: "Add STT/TTS or mocked audio path", components: ["Audio fixtures", "STT/TTS adapters", "Artifact store"], dataModel: ["CallArtifact: audio_uri, transcript"], pseudoCode: "audio_in = load_fixture()\ntext = stt(audio_in)\nreply = agent(text)\naudio_out = tts(reply)", commonMistake: "Evaluating transcript only", fdeLesson: "Introduce latency and barge-in failures early" },
  { level: 3, title: "Stateful workflow runner", goal: "Multi-call chains with shared state", components: ["Context object", "Step scheduler", "Backend assertions"], dataModel: ["ScenarioContext", "CallJob", "StateSnapshot"], pseudoCode: "ctx = initial_state()\nfor step in scenario.steps:\n  run_call(step, ctx)\n  assert_backend(ctx)", commonMistake: "Resetting state between calls", fdeLesson: "Mia-style proof for enterprise workflows" },
  { level: 4, title: "Scenario generator", goal: "Compile config/prompt into suites", components: ["Intent parser", "Edge combinator", "Rubric generator"], dataModel: ["AgentConfig", "GeneratedScenario"], pseudoCode: "intents = parse(config)\nfor intent in intents:\n  emit(happy_path(intent))\n  emit(edge_cases(intent))", commonMistake: "Only happy paths generated", fdeLesson: "Basata-scale customer deployments need codegen" },
  { level: 5, title: "Evaluation dashboard", goal: "Trends, drill-down, ownership", components: ["Metrics aggregator", "UI", "Failure taxonomy"], dataModel: ["Run", "MetricRollup", "FailureCluster"], pseudoCode: "rollup = aggregate(run.results)\nif rollup.pass_rate < baseline: alert()", commonMistake: "Metrics without owners", fdeLesson: "Executives need trends; engineers need traces" },
  { level: 6, title: "CI/CD gate", goal: "Block bad deploys", components: ["Webhook API", "GitHub Action", "Baseline diff"], dataModel: ["GateRun", "BuildStatus"], pseudoCode: "on pr:\n  run(suite)\n  if fail: exit 1", commonMistake: "Flaky suite → team bypasses gate", fdeLesson: "Maven narrative: release confidence is the product" },
  { level: 7, title: "Production replay", goal: "Close the loop from prod failures", components: ["Call ingester", "PII redaction", "Scenario normalizer"], dataModel: ["ProdCall", "ReplayScenario"], pseudoCode: "failure = fetch_prod(call_id)\nscenario = normalize(failure)\nsuite.add(scenario)", commonMistake: "Overfitting to one caller", fdeLesson: "Shadow Mode story — every incident becomes coverage" },
  { level: 8, title: "Load testing", goal: "Prove scale before rollout", components: ["Worker pool", "Queue", "Sampled eval"], dataModel: ["LoadProfile", "WorkerMetrics"], pseudoCode: "enqueue(concurrency=N)\nwatch(p95, drop_rate, eval_backlog)", commonMistake: "Load test without eval backlog model", fdeLesson: "Podium question: survives Monday morning traffic" },
];
