import type { TraceSpan } from "@/lib/types";

export const DEFAULT_TRACE: TraceSpan[] = [
  { id: "audio", name: "receive_user_audio", durationMs: 80, description: "Inbound audio frames buffered from transport.", whyItMatters: "Packet loss here degrades STT before the LLM ever runs.", failureModes: ["UDP loss", "One-way audio", "Codec mismatch"], fdeDebug: "Ask for RTP stats and MOS scores from telephony provider.", logsToRequest: ["transport.jitter_ms", "packets_lost"] },
  { id: "stt", name: "speech_to_text", durationMs: 420, description: "Streaming ASR converts audio to partial/final transcripts.", whyItMatters: "Wrong text sends the LLM down the wrong path — unfixable with better prompts alone.", failureModes: ["Accent WER spike", "Crosstalk", "Premature endpointing"], fdeDebug: "Compare transcript to audio-native eval; check vendor changelog.", logsToRequest: ["stt.confidence", "stt.final_text", "stt.vendor"] },
  { id: "llm", name: "llm_response", durationMs: 1100, description: "LLM plans reply and optional tool calls from context.", whyItMatters: "Largest variable latency; drives p95 and user interruptions.", failureModes: ["Hallucination", "Wrong tool selection", "Timeout"], fdeDebug: "Inspect prompt version, tool schema, and token usage.", logsToRequest: ["llm.model", "llm.tokens", "llm.tool_calls"] },
  { id: "tool", name: "tool_call_check_availability", durationMs: 650, description: "External scheduling API round-trip.", whyItMatters: "Agent can sound confident while backend failed.", failureModes: ["HTTP 500", "Stale auth", "Wrong patient/VIN ID"], fdeDebug: "Verify API logs with trace_id correlation.", logsToRequest: ["http.status", "api.latency_ms", "request_id"] },
  { id: "tts", name: "text_to_speech", durationMs: 380, description: "Neural TTS streams audio back to transport.", whyItMatters: "Slow first byte feels like a 'dumb' agent even if LLM was fast.", failureModes: ["Queue backlog", "Voice profile error", "Non-streaming synthesis"], fdeDebug: "Check TTS queue depth during load tests.", logsToRequest: ["tts.first_byte_ms", "tts.vendor"] },
  { id: "stream", name: "stream_audio", durationMs: 90, description: "Audio playback to caller.", whyItMatters: "Barge-in must cancel this span promptly.", failureModes: ["Talk-over user", "Audio clip boundary bugs"], fdeDebug: "Test interruption scenarios explicitly.", logsToRequest: ["playback.interrupted"] },
  { id: "eval", name: "evaluator", durationMs: 900, description: "Post-call or inline evaluation scoring.", whyItMatters: "False positives erode trust in automation; false negatives ship bugs.", failureModes: ["Transcript-only blind spot", "Flaky LLM judge"], fdeDebug: "Review eval rationale + audio-native signals.", logsToRequest: ["eval.pass", "eval.rationale", "eval.version"] },
];

export const TRACE_FAILURES = [
  { id: "stt-fail", title: "STT failure", symptom: "Agent misheard date/name", fix: "Add accent scenarios; tune endpointing; consider vendor switch" },
  { id: "llm-hallucination", title: "LLM hallucination", symptom: "Confirmed booking that does not exist", fix: "Require tool verification step; outcome-based eval on API state" },
  { id: "tool-timeout", title: "Tool API timeout", symptom: "Long dead air then vague apology", fix: "Retries with idempotency; fallback script; alert on p95 tool latency" },
  { id: "tts-spike", title: "TTS latency spike", symptom: "Caller interrupts repeatedly", fix: "Streaming TTS; scale synthesis workers; reduce LLM output length" },
  { id: "transport-loss", title: "Transport packet loss", symptom: "Choppy audio, dropped call", fix: "SIP trunk capacity; WebRTC TURN; regional routing" },
  { id: "eval-fp", title: "Evaluator false positive", symptom: "Green dashboard, angry customer", fix: "Audio-native eval; backend assertions; human override loop" },
  { id: "state-mismatch", title: "Backend state mismatch", symptom: "Transcript pass, DMS empty", fix: "Sequential multi-call tests; deterministic tool post-conditions" },
];
