import type { ModuleContent } from "@/lib/types";

export const pipecat: ModuleContent = {
  slug: "pipecat",
  title: "Pipecat & Daily",
  emoji: "🧱",
  oneLineWhy: "The other voice agent framework Hamming integrates with. Pipe-based model — frames flow through processors.",
  estimatedMinutes: 20,
  role: "both",
  theory: [
    {
      heading: "What Pipecat is",
      body: `Pipecat is an open-source Python framework for real-time voice (and multimodal) AI pipelines. Built by Daily — a WebRTC infrastructure company.

The mental model is Unix pipes for audio AI: a Pipeline is an ordered list of FrameProcessors. Frames (audio chunks, transcriptions, LLM messages, TTS audio, control frames) flow through processors. Each processor either passes a frame downstream unchanged, transforms it, or emits new frames.

This is more granular than LiveKit Agents — where AgentSession does many things for you, Pipecat asks you to wire it up frame-by-frame. Trade-off: more control, more responsibility.`,
    },
    {
      heading: "Core abstractions",
      body: `- **Frame** — the unit of data. \`AudioRawFrame\`, \`TextFrame\`, \`TranscriptionFrame\`, \`LLMMessagesFrame\`, \`TTSAudioRawFrame\`, \`EndFrame\`, \`StartInterruptionFrame\`, custom frames you can subclass.
- **FrameProcessor** — a node in the pipeline. Implements \`process_frame(frame, direction)\`. Can emit frames downstream (or upstream).
- **Pipeline** — ordered list of FrameProcessors. Frames flow forward by default. Some processors (like interruption handlers) emit upstream frames.
- **PipelineTask + PipelineRunner** — manages the pipeline's lifecycle and async event loop.
- **Transport** — brings audio in and out. \`DailyTransport\`, \`WebsocketTransport\`, \`LivekitTransport\`, \`LocalAudioTransport\`. The transport publishes audio frames into the pipeline and consumes outgoing audio frames.
- **Service** — a FrameProcessor that wraps a third-party API: \`OpenAILLMService\`, \`DeepgramSTTService\`, \`ElevenLabsTTSService\`, \`CartesiaTTSService\`, \`SileroVAD\`.
- **Aggregator** — a special processor that buffers frames into a meaningful unit. \`LLMUserResponseAggregator\` collects \`TranscriptionFrame\`s until the user finishes speaking, then emits one \`LLMMessagesFrame\`.`,
    },
    {
      heading: "A typical Pipecat pipeline",
      body: `\`\`\`
Transport (incoming audio)
    │
    ▼
VAD (Silero)
    │
    ▼
STT Service (Deepgram)
    │
    ▼
LLMUserResponseAggregator   # buffer transcription frames into a user message
    │
    ▼
LLM Service (OpenAI)
    │
    ▼
LLMAssistantResponseAggregator  # collect tokens into assistant message
    │
    ▼
TTS Service (Cartesia)
    │
    ▼
Transport (outgoing audio)
\`\`\`

Each arrow is frames flowing. When VAD emits \`UserStartedSpeakingFrame\`, downstream processors react (TTS pauses; LLM aborts; aggregator clears its assistant message). This event-driven control plane is how barge-in works.`,
    },
    {
      heading: "Pipecat vs LiveKit Agents — when do you choose which?",
      body: `Both are real, both are alive, both are growing. Hamming integrates with both because customers use both.

**Pipecat strengths**:
- Python-first, pipeline-oriented mental model.
- Transport-agnostic (works with Daily, LiveKit, WebSocket, local audio).
- More explicit control over every frame and event.
- Strong VAD/turn-detector ecosystem; SmartTurnDetector is a Pipecat-native classifier.

**LiveKit Agents strengths**:
- Tighter integration with the LiveKit SFU + SIP stack.
- Higher-level abstractions (AgentSession does turn-taking, tools, context).
- First-class Node SDK as well as Python.
- Pre-built integration with LiveKit Cloud.

**Heuristic**: if your transport is already LiveKit, use LiveKit Agents. If you want maximum control or use Daily, choose Pipecat. Hamming meets customers where they are.`,
    },
    {
      heading: "Pipecat Cloud and observability",
      body: `Daily also offers a managed runtime called **Pipecat Cloud** — same OSS framework, hosted. Useful for customers who don't want to run their own k8s.

Observability: Pipecat doesn't ship with OpenTelemetry by default (as of recent versions you have to instrument manually). Hamming likely:
- Wraps each Service in a custom FrameProcessor that emits OTel spans on every LLM/STT/TTS call.
- Captures all frames into a structured trace alongside the spans.
- Ingests them via OTLP into SigNoz.

This is exactly the kind of "trace-everything in 30 seconds" work the BE role JD calls out.`,
    },
  ],
  analogies: [
    {
      title: "Pipecat pipeline = factory assembly line",
      analogy: "Each station does one job: bolt on the wheels, paint the body, install the seats. Frames are the cars moving down the line. Some stations transform what's on the car; some pull it off the line for special handling. The whole line is a Pipeline; each station is a FrameProcessor.",
      technicalMap: "FrameProcessor.process_frame() = a station's job. Frames moving downstream = cars on the belt. Upstream frames = pulling a car back to fix a defect (e.g. StartInterruptionFrame).",
    },
    {
      title: "Aggregator = mailroom collating letters into a packet",
      analogy: "Letters arrive one at a time. The mailroom waits until a batch is ready (end of day, end of user speech) and bundles them into one packet to ship downstream. That's an aggregator.",
      technicalMap: "LLMUserResponseAggregator collects TranscriptionFrames until UserStoppedSpeaking, then emits one LLMMessagesFrame with the full utterance.",
    },
    {
      title: "Transport = the loading dock of the factory",
      analogy: "Trucks back up to the loading dock to bring in raw materials and to take away finished goods. The factory line doesn't care which truck (Daily? LiveKit? Twilio?). It just consumes raw audio frames at one end and ships audio frames out the other.",
      technicalMap: "Transport publishes incoming audio as AudioRawFrames into the pipeline and consumes outgoing TTSAudioRawFrames. The pipeline is transport-agnostic.",
    },
  ],
  examples: [
    {
      title: "Minimal Pipecat pipeline (Python)",
      description: "A small voice agent: Daily transport → VAD → STT → LLM → TTS → back to Daily.",
      code: `from pipecat.pipeline.pipeline import Pipeline
from pipecat.pipeline.task import PipelineTask
from pipecat.pipeline.runner import PipelineRunner
from pipecat.transports.services.daily import DailyTransport, DailyParams
from pipecat.services.deepgram import DeepgramSTTService
from pipecat.services.openai import OpenAILLMService
from pipecat.services.cartesia import CartesiaTTSService
from pipecat.audio.vad.silero import SileroVADAnalyzer
from pipecat.processors.aggregators.openai_llm_context import (
    OpenAILLMContext, OpenAILLMContextAggregator,
)

async def main():
    transport = DailyTransport(
        room_url, token, "Bot",
        DailyParams(audio_out_enabled=True, vad_analyzer=SileroVADAnalyzer()),
    )

    stt = DeepgramSTTService(api_key=...)
    llm = OpenAILLMService(api_key=..., model="gpt-4o-mini")
    tts = CartesiaTTSService(api_key=..., voice_id="...")

    ctx = OpenAILLMContext([{"role": "system", "content": "You are a friendly assistant."}])
    ctx_aggregator = OpenAILLMContextAggregator(ctx)

    pipeline = Pipeline([
        transport.input(),
        stt,
        ctx_aggregator.user(),
        llm,
        tts,
        transport.output(),
        ctx_aggregator.assistant(),
    ])

    task = PipelineTask(pipeline)
    runner = PipelineRunner()
    await runner.run(task)`,
      language: "python",
    },
    {
      title: "Custom FrameProcessor for OTel tracing",
      description: "Sketch of a processor that wraps LLM service calls in an OTel span.",
      code: `from opentelemetry import trace

class TracingProcessor(FrameProcessor):
    def __init__(self, inner: FrameProcessor, name: str):
        super().__init__()
        self.inner = inner
        self.tracer = trace.get_tracer("hamming.pipecat")
        self.name = name

    async def process_frame(self, frame, direction):
        if isinstance(frame, LLMMessagesFrame):
            with self.tracer.start_as_current_span(f"{self.name}.llm") as span:
                span.set_attribute("gen_ai.system", "openai")
                span.set_attribute("gen_ai.request.model", "gpt-4o-mini")
                await self.inner.process_frame(frame, direction)
        else:
            await self.inner.process_frame(frame, direction)`,
      language: "python",
    },
  ],
  quiz: [
    {
      id: "pc-q1",
      question: "What is the unit of data flowing through a Pipecat pipeline called?",
      options: ["Packet", "Message", "Frame", "Token"],
      correctIndex: 2,
      explanation: "A Frame. Subtypes include AudioRawFrame, TranscriptionFrame, LLMMessagesFrame, TTSAudioRawFrame, EndFrame, and control frames like StartInterruptionFrame.",
      difficulty: "easy",
    },
    {
      id: "pc-q2",
      question: "What does an LLMUserResponseAggregator do?",
      options: [
        "Aggregates multiple LLM responses into one",
        "Buffers TranscriptionFrames until the user finishes speaking, then emits one LLMMessagesFrame",
        "Aggregates user metrics for analytics",
        "Combines audio and video frames",
      ],
      correctIndex: 1,
      explanation: "It's a buffering processor: collect partial transcriptions, wait for end-of-user-speech (signaled by VAD/endpointing), then emit a single user-message frame to the LLM.",
      difficulty: "medium",
    },
    {
      id: "pc-q3",
      question: "When would you choose Pipecat over LiveKit Agents?",
      options: [
        "Always — Pipecat is newer",
        "When you want maximum control over every frame and event, or when your transport is Daily / WebSocket / local audio rather than LiveKit",
        "When you need SIP integration",
        "When you only care about cost",
      ],
      correctIndex: 1,
      explanation: "Pipecat is more explicit and transport-agnostic. LiveKit Agents is higher-level and tighter to LiveKit infra. Pick based on transport and control needs. Hamming supports both because customers use both.",
      difficulty: "medium",
    },
    {
      id: "pc-q4",
      question: "How does barge-in propagate in a Pipecat pipeline?",
      options: [
        "Each FrameProcessor independently detects the user is talking",
        "A StartInterruptionFrame is emitted (typically by VAD or transport) and flows upstream/downstream so processors can react — TTS pauses, LLM aborts, aggregator clears assistant message",
        "Pipecat doesn't support barge-in",
        "The transport restarts the entire pipeline",
      ],
      correctIndex: 1,
      explanation: "Control frames like StartInterruptionFrame propagate through the pipeline. Each processor decides what to do — TTS stops playback, the LLM call is cancelled, the assistant aggregator clears its buffer.",
      difficulty: "hard",
    },
  ],
  systemDesigns: [
    {
      id: "pc-sd-1",
      title: "Instrument a Pipecat pipeline with full OTel coverage",
      prompt: "A customer's voice agent runs on Pipecat and they're complaining that 'sometimes calls are slow' but can't pinpoint why. Design an OTel-based instrumentation that gives them a 30-second answer.",
      hints: [
        "Where do you put instrumentation in a pipeline?",
        "What attributes do you want on every span?",
        "How do you correlate audio frames to LLM spans to TTS spans?",
      ],
      scaffold: [
        "Create a Pipecat-side wrapper FrameProcessor that emits OTel spans for each Service (STT, LLM, TTS) and for VAD/endpointing decisions. Wrap the existing services rather than modifying them.",
        "Span hierarchy per turn: parent span = `voice.turn`. Children: `vad.endpoint`, `stt.transcribe`, `llm.generate`, `tts.synthesize`. Each gets start/end timestamps; `gen_ai.*` attributes per OTel GenAI conventions on the LLM span.",
        "Correlation: assign a `turn_id` UUID on UserStartedSpeakingFrame; propagate it as a span attribute on every span in that turn. `call_id` and `customer_id` resource attributes on every span.",
        "Latency attributes: `latency.ttfw_ms`, `latency.stt_finalize_ms`, `latency.llm_ttft_ms`, `latency.tts_ttfb_ms`. Set on the parent `voice.turn` span after the agent finishes speaking.",
        "Exporter: OTLP-HTTP to a local OTel Collector DaemonSet → SigNoz. Sampling: 100% on `error=true` spans, 10% on success. Tail sampling for high-latency calls (latency > p95 → 100%).",
        "UI in Hamming product: per-call timeline view that reads the trace tree and lays it out as horizontal lanes (audio waveform, transcript, span Gantt chart). Click any span for details.",
        "Result: the customer asks 'why was call X slow?', clicks it, sees one big bar — say, `tts.synthesize 1200 ms` — and the answer is obvious in seconds.",
      ],
      followups: [
        "How do you avoid blowing up your trace storage costs?",
        "What if the slow thing is a tool call (HTTP request)? How does that show up?",
      ],
    },
  ],
  readAloud: [
    "Pipecat is an open-source Python framework for real-time voice AI pipelines, built by Daily.",
    "The mental model is Unix pipes for audio AI. A Pipeline is an ordered list of FrameProcessors. Frames flow through processors.",
    "Frames include AudioRawFrame, TranscriptionFrame, LLMMessagesFrame, TTSAudioRawFrame, and control frames like StartInterruptionFrame.",
    "An aggregator buffers frames into a meaningful unit. LLMUserResponseAggregator collects transcription frames until the user finishes speaking, then emits one LLM messages frame.",
    "Pipecat is transport-agnostic. It works with Daily, LiveKit, WebSocket, or local audio. The transport publishes audio in and consumes audio out.",
    "Compared to LiveKit Agents, Pipecat is lower-level: more control, more responsibility. Hamming integrates with both because customers use both.",
  ],
  flashcards: [
    { id: "pc-fc-1", module: "pipecat", front: "What is a Pipecat Frame?", back: "The unit of data flowing through a pipeline. Subtypes: AudioRawFrame, TranscriptionFrame, LLMMessagesFrame, TTSAudioRawFrame, EndFrame, StartInterruptionFrame, etc." },
    { id: "pc-fc-2", module: "pipecat", front: "What's a FrameProcessor?", back: "A node in the pipeline. Implements process_frame(frame, direction). Either passes a frame downstream, transforms it, or emits new frames." },
    { id: "pc-fc-3", module: "pipecat", front: "When choose Pipecat over LiveKit Agents?", back: "When you want frame-level control, when your transport is Daily/WebSocket/local audio (not LiveKit), or when you want explicit OTel-style instrumentation around each service." },
    { id: "pc-fc-4", module: "pipecat", front: "How does barge-in propagate in Pipecat?", back: "VAD or transport emits a StartInterruptionFrame. It flows through the pipeline; TTS stops playback, LLM call is cancelled, aggregator clears assistant message buffer, STT resumes on new audio." },
  ],
};
