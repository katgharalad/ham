import type { ModuleContent } from "@/lib/types";

export const livekit: ModuleContent = {
  slug: "livekit",
  title: "LiveKit & WebRTC",
  emoji: "🔌",
  oneLineWhy: "The realtime media layer Hamming's customers and Hamming's own test agents both run on.",
  estimatedMinutes: 30,
  role: "both",
  theory: [
    {
      heading: "What LiveKit actually is",
      body: `LiveKit is three things bundled:

1. **livekit-server** — an open-source WebRTC SFU (Selective Forwarding Unit) written in Go. It receives audio/video tracks from participants and forwards them to other participants.
2. **livekit-agents** — a Python/Node framework for building AI agents that join a room as a participant, subscribe to audio, run STT/LLM/TTS, and publish their own audio back.
3. **LiveKit SIP** — a separate bridge that connects LiveKit rooms to telephony (SIP trunks). Inbound calls land in a room; outbound dials a phone number from a room.

LiveKit Cloud is the hosted version. Self-host is free (Apache 2.0).

Why this matters for Hamming: customers' agents run on LiveKit, so Hamming's test agents join the same rooms (or call the customer's SIP number) to perform end-to-end testing.`,
    },
    {
      heading: "WebRTC primitives you must know",
      body: `LiveKit is built on WebRTC. The vocabulary:

- **PeerConnection** — the main WebRTC object that carries media and data between two endpoints.
- **ICE** (Interactive Connectivity Establishment) — figures out the network path between endpoints across NATs and firewalls.
- **STUN server** — used during ICE to discover your public IP/port.
- **TURN server** — relays media when peer-to-peer is blocked by symmetric NATs or restrictive firewalls. ~5–10% of connections need TURN.
- **SDP** (Session Description Protocol) — text format describing offered/answered media (codecs, ports, capabilities). Exchanged via an Offer/Answer dance.
- **DTLS-SRTP** — encryption for media streams.
- **SFU** (Selective Forwarding Unit) — the server architecture LiveKit uses. Each participant uploads their stream **once**; the SFU forwards copies to N subscribers. Scales much better than mixing.
- **MCU** (Multipoint Control Unit) — older alternative: server *mixes* incoming streams into one outgoing stream. CPU-expensive.
- **Tracks** — discrete audio or video streams within a PeerConnection. Voice agents typically deal with a single AudioTrack.
- **Data channels** — bidirectional bytes alongside media. Used for control messages, transcripts, metadata.`,
    },
    {
      heading: "LiveKit's core primitives",
      body: `Memorize these — they will come up in any LiveKit-related question.

- **Room** — a logical call container, identified by name. Has participants and tracks.
- **Participant** — anyone in the room (a human user, a bot, or an AI agent). Has an identity, metadata, and attributes.
- **Track** — a single audio or video stream produced by a participant. Published by the producer; subscribed to by others.
- **Publish / subscribe** — participants publish their tracks; other participants subscribe to receive them. The SFU mediates.
- **Job dispatch** — how LiveKit decides which agent worker should handle a new room. Two patterns:
  - *Automatic*: agent workers subscribe to a dispatch queue; any new room triggers a worker.
  - *Explicit*: your backend POSTs a job to LiveKit; the next available worker picks it up.

Server SDKs: Go (canonical), Node, Python, Ruby. Client SDKs: JS, React, iOS, Android, Flutter, Unity.`,
    },
    {
      heading: "livekit-agents — the framework",
      body: `Long-running Python (or Node) process. The agent connects to a LiveKit server as a participant, subscribes to the human's audio, pipes it through STT → LLM → TTS, and publishes its own audio.

Common plugins you'd mention:

- \`livekit.plugins.openai\` — STT, LLM, TTS, Realtime API.
- \`livekit.plugins.anthropic\` — LLM (via Claude).
- \`livekit.plugins.deepgram\` — STT (Nova).
- \`livekit.plugins.elevenlabs\` — TTS.
- \`livekit.plugins.cartesia\` — TTS (low latency).
- \`livekit.plugins.silero\` — VAD.
- \`livekit.plugins.turn_detector\` — semantic endpointing.

The core class evolved: older API was \`VoiceAssistant\`; current is \`Agent\` + \`AgentSession\`. You provide a VAD, STT, LLM, TTS, an initial \`ChatContext\`, and optional tools (function calls).

The \`AgentSession\` handles barge-in for you — when VAD detects new caller speech during TTS playback, the session interrupts the TTS, cancels the in-flight LLM, and resets the STT.`,
    },
    {
      heading: "LiveKit SIP — telephony bridging",
      body: `Hamming's product touches PSTN. LiveKit SIP is how an open WebRTC stack talks to phone networks.

- **Inbound SIP trunk**: phone calls dial a number; your SIP provider (Twilio / Telnyx / Bandwidth) sends a SIP INVITE to LiveKit SIP; LiveKit SIP joins the caller's audio as a participant in a designated room. Your agent worker, already in or about to join that room, talks to the caller.
- **Outbound SIP**: from within a room, your code can ask LiveKit SIP to dial a phone number. The dialed party becomes a participant.
- **DTMF**: when a caller presses a digit, LiveKit SIP emits a DTMF event over the room's data channel. Your agent reads the event and responds (typically via tool call).
- **Codec negotiation**: SIP trunks usually want PCMU/G.711 at 8 kHz; LiveKit will resample to/from 16 kHz for STT.

This stack is exactly why Hamming integrates with LiveKit natively — they can run thousands of simulated caller agents in LiveKit rooms or dial customers' SIP numbers without owning telephony infra.`,
    },
    {
      heading: "Scaling LiveKit agents to N concurrent calls",
      body: `Each agent worker process handles one call (or a small number; usually one for clarity). For 10K concurrent calls:

- **Pool of agent worker processes** running in k8s. Each pod runs N workers (limited by CPU; STT/TTS audio decoding + Python GIL means usually 1–4 per pod).
- **Job dispatch queue** between LiveKit server and workers. Workers poll for jobs.
- **HPA (Horizontal Pod Autoscaler)** scales pod count based on queue depth or custom metric (e.g. active jobs).
- **Provider rate limits** are the real cap — OpenAI, Deepgram, Cartesia all have per-key QPS. Use multiple keys / providers, route via a rate limiter (token bucket in Redis).
- **Failure isolation** — one bad call shouldn't kill the worker. Crash isolation per call (each call in its own asyncio task, exceptions caught and logged).
- **Cost shape** — k8s nodes for workers (spot instances OK if you can checkpoint state), plus paid SFU bandwidth, plus paid STT/LLM/TTS. Voice is bandwidth- and inference-expensive.`,
    },
  ],
  analogies: [
    {
      title: "SFU vs MCU = group video call vs conference operator",
      analogy: "An SFU is like a smart switchboard: each person speaks once, and the switchboard forwards a copy to each listener. An MCU is like an old-school conference operator who mixes everyone into one stream — you can't tell who's talking, and they're doing all the work.",
      technicalMap: "SFU: each participant uploads 1 stream, SFU forwards N copies. CPU-light. MCU: server-side mixing, CPU-heavy, can't preserve per-speaker streams.",
    },
    {
      title: "TURN server = phone relay for a guy with no signal",
      analogy: "If two people can't talk to each other directly because of bad reception, a relay station picks up one side and re-broadcasts it to the other. That's TURN — your media gets relayed through a public server because peer-to-peer is blocked by NATs/firewalls.",
      technicalMap: "TURN forwards media when ICE peer-to-peer fails. ~5–10% of connections. Doubles your bandwidth bill for those calls.",
    },
    {
      title: "LiveKit Room = group chat room, but for audio",
      analogy: "A Room is just a named space where people show up and start talking. Like Discord voice channels: you join by name, you bring your audio/video, you hear what others bring. The SFU is the channel server.",
      technicalMap: "Room → Participants → Tracks. Publish to share, subscribe to receive. SFU forwards.",
    },
    {
      title: "Agent dispatch = restaurant host seating you at a table",
      analogy: "When a new room is created, the dispatch system assigns an available agent worker the way a host seats you at the next open table. Automatic dispatch is the host who just sees the next walk-in. Explicit dispatch is your boss calling ahead and saying 'put this guest at table 12'.",
      technicalMap: "Automatic: workers poll a queue, FIFO. Explicit: backend POSTs a JobRequest to LiveKit pointing at a specific room.",
    },
  ],
  examples: [
    {
      title: "Minimal LiveKit Agents Python entrypoint",
      description: "Skeleton of a voice agent worker that joins a room, transcribes the caller, gets a response from an LLM, and speaks it back.",
      code: `from livekit import agents
from livekit.agents import AgentSession, Agent
from livekit.plugins import openai, deepgram, cartesia, silero

async def entrypoint(ctx: agents.JobContext):
    await ctx.connect()

    agent = Agent(
        instructions="You are a helpful voice assistant. Be concise.",
    )

    session = AgentSession(
        vad=silero.VAD.load(),
        stt=deepgram.STT(model="nova-2"),
        llm=openai.LLM(model="gpt-4o-mini"),
        tts=cartesia.TTS(voice="...voice-id..."),
    )

    await session.start(agent=agent, room=ctx.room)
    await session.say("Hi, how can I help you today?")

if __name__ == "__main__":
    agents.cli.run_app(agents.WorkerOptions(entrypoint_fnc=entrypoint))`,
      language: "python",
    },
    {
      title: "Client subscribing to a LiveKit room (JS)",
      description: "Browser-side: join a room, render incoming audio tracks.",
      code: `import { Room, RoomEvent } from "livekit-client";

const room = new Room();
room.on(RoomEvent.TrackSubscribed, (track, publication, participant) => {
  if (track.kind === "audio") {
    const audioElement = track.attach();
    document.body.appendChild(audioElement);
  }
});

await room.connect("wss://your-livekit-server", token);
await room.localParticipant.setMicrophoneEnabled(true);`,
      language: "typescript",
    },
    {
      title: "SIP inbound flow",
      description: "How a phone call lands inside a LiveKit room.",
      code: `Caller dials +1-555-123 (Twilio number)
            │
            ▼
     Twilio SIP trunk
            │  SIP INVITE
            ▼
     LiveKit SIP service
            │  joins as participant
            ▼
       LiveKit Room "call-9f3a"
            │
            ├── caller participant (audio track)
            └── agent worker participant (audio track)
                       │
                       ├── subscribes to caller audio
                       ├── runs STT → LLM → TTS
                       └── publishes its own audio track`,
      language: "text",
    },
  ],
  quiz: [
    {
      id: "lk-q1",
      question: "What kind of server architecture does LiveKit use?",
      options: [
        "MCU (Multipoint Control Unit)",
        "SFU (Selective Forwarding Unit)",
        "P2P mesh only",
        "Star topology with central mixing",
      ],
      correctIndex: 1,
      explanation: "LiveKit is an SFU. Each participant uploads their stream once, and the SFU forwards copies to subscribers. Lower CPU than MCU mixing, scales well.",
      difficulty: "easy",
    },
    {
      id: "lk-q2",
      question: "When does a WebRTC connection need a TURN server?",
      options: [
        "Always, for every connection",
        "Only for video calls",
        "When peer-to-peer (via ICE/STUN) is blocked by symmetric NATs or restrictive firewalls",
        "When using SIP",
      ],
      correctIndex: 2,
      explanation: "TURN relays media when direct P2P fails. ~5–10% of connections. Doubles bandwidth cost for those calls.",
      difficulty: "medium",
    },
    {
      id: "lk-q3",
      question: "How does DTMF (keypad tones) get delivered when using LiveKit SIP?",
      options: [
        "As in-band audio that the agent has to transcribe",
        "As DTMF events over the LiveKit data channel",
        "Only via SIP INFO messages outside the room",
        "DTMF is not supported",
      ],
      correctIndex: 1,
      explanation: "LiveKit SIP normalizes DTMF (regardless of whether the carrier uses RFC 2833, in-band, or SIP INFO) and emits events over the room data channel. Your agent reads the events and reacts.",
      difficulty: "hard",
    },
    {
      id: "lk-q4",
      question: "What's the role of AgentSession in livekit-agents?",
      options: [
        "Database session for storing call transcripts",
        "Orchestrator that manages VAD/STT/LLM/TTS lifecycle and barge-in handling for one agent in one room",
        "HTTP session for API calls",
        "Cache session for embeddings",
      ],
      correctIndex: 1,
      explanation: "AgentSession is the per-call orchestrator. You give it a VAD, STT, LLM, TTS, and an Agent (with instructions and tools); it manages turn-taking, barge-in, the chat context, and tool calls.",
      difficulty: "medium",
    },
    {
      id: "lk-q5",
      question: "Why would Hamming integrate with LiveKit natively rather than only via SIP?",
      options: [
        "SIP is more reliable than WebRTC",
        "LiveKit-native integration avoids the PSTN latency tax and gives access to higher-fidelity audio, plus a customer-grade test environment that mirrors how the customer's own agent runs",
        "LiveKit is cheaper than SIP for inbound calls",
        "Only LiveKit supports DTMF",
      ],
      correctIndex: 1,
      explanation: "PSTN adds 150–700 ms of transport latency and reduces audio to 8 kHz PCMU. Going LiveKit-native preserves full-fidelity audio and matches the production environment closely. SIP-via-Hamming is still supported for any agent.",
      difficulty: "medium",
    },
    {
      id: "lk-q6",
      question: "Approximate per-pod concurrency limit for a Python LiveKit agent worker?",
      options: [
        "1 per pod due to GIL — never more",
        "Usually 1–4 calls per pod; bounded by CPU for audio decoding and Python GIL",
        "Hundreds per pod with asyncio",
        "Depends entirely on RAM, not CPU",
      ],
      correctIndex: 1,
      explanation: "Audio frame processing + STT/TTS encode/decode dominate. Most teams run 1 call per worker process for crash isolation; 1–4 per pod is typical. Scale horizontally with HPA on queue depth.",
      difficulty: "hard",
    },
  ],
  systemDesigns: [
    {
      id: "lk-sd-1",
      title: "Design Hamming's load-test runner using LiveKit",
      prompt: "Hamming runs 10,000 simulated voice calls against a customer's voice agent in parallel. The customer's agent is exposed via SIP. Each simulated caller is itself a small AI agent driven by a 'character' persona. Design the system using LiveKit + agent workers.",
      constraints: [
        "10,000 concurrent calls",
        "Customer agent reachable via SIP only",
        "Each simulated caller has its own persona/script",
        "Need recordings + transcripts + tool events for every call",
      ],
      hints: [
        "Where do simulated callers run? LiveKit rooms? Or direct SIP dial?",
        "How do you isolate one call's failure from another's?",
        "How do you keep per-provider QPS under control?",
      ],
      scaffold: [
        "Test orchestrator (Node API + Temporal): accepts a test-run spec (N scenarios × M concurrency × language mix). Records the spec in Postgres and starts a parent Temporal workflow.",
        "Parent workflow fans out to child workflows — one per simulated call. Concurrency limited by Temporal task-queue worker count and customer-per-second dialing rate (compliance with TCPA and the customer's own load tolerance).",
        "Each child workflow: (1) allocates a 'caller character' (LiveKit agent worker with a persona prompt), (2) dials the customer's SIP number via LiveKit SIP outbound, (3) caller-character agent talks to the customer agent over the SIP audio path, (4) records audio + transcript + tool events to S3 and Postgres, (5) on hangup, runs LLM-as-judge eval, (6) writes pass/fail + score.",
        "Worker fleet: k8s deployment of caller-character agent pods. Each pod runs 1–2 caller agents. HPA scales on Temporal task queue depth.",
        "Per-provider rate limiting: token bucket in Redis keyed by (provider, key). All STT/TTS/LLM calls pass through the limiter; on 429, requeue with backoff. Multiple keys/providers rotated for higher ceilings.",
        "Failure isolation: each call is its own Temporal child workflow → activity-level retries; if a worker pod dies mid-call, the workflow resumes on another pod (the call is lost but the workflow records the failure correctly).",
        "Observability: OpenTelemetry traces with `trace_id = workflow_id`. Each STT/LLM/TTS span tagged with `provider`, `model`, `latency_ms`, `customer_id`. Exported to SigNoz. Errors sampled at 100%; success at 1%.",
        "Cost discipline: spot k8s nodes for caller agents; aggressive pod packing on CPU; recordings tiered to S3 Infrequent Access after 7 days.",
        "Result aggregation: parent workflow awaits all children → computes pass rate, per-scenario breakdowns, latency percentiles → writes a TestRun summary; fires customer webhook (signed HMAC) to their CI/CD if integration is configured.",
      ],
      followups: [
        "How do you handle the customer's SIP trunk rate-limiting your concurrent inbound calls?",
        "What does the customer see in the UI while 10K calls are running?",
        "How would you support a customer whose agent is on LiveKit (not SIP)? Do you skip SIP entirely?",
      ],
    },
  ],
  readAloud: [
    "LiveKit is an open-source WebRTC SFU plus an agents framework plus a SIP gateway.",
    "An SFU forwards each participant's stream to subscribers without mixing. MCUs mix server-side and are CPU-heavy. LiveKit is an SFU.",
    "The core LiveKit primitives are room, participant, and track. Participants publish tracks; other participants subscribe.",
    "LiveKit Agents is the framework for building AI participants that subscribe to audio, run a VAD, STT, LLM, TTS pipeline, and publish synthesized audio back.",
    "AgentSession handles barge-in, turn-taking, and tool calls for you. You provide the VAD, STT, LLM, TTS plugins.",
    "LiveKit SIP bridges WebRTC rooms to telephony. Inbound calls land in a room; outbound dials a number from a room. DTMF events arrive over the data channel.",
    "Hamming integrates natively with LiveKit because its customers run agents on LiveKit. Hamming's test agents join the same rooms or call the customer's SIP number.",
  ],
  flashcards: [
    { id: "lk-fc-1", module: "livekit", front: "What does SFU stand for and what does it do?", back: "Selective Forwarding Unit. Each participant uploads their media stream once; the SFU forwards copies to subscribers without mixing. Scales much better than MCU." },
    { id: "lk-fc-2", module: "livekit", front: "Three LiveKit core primitives?", back: "Room, Participant, Track. Participants publish tracks; others subscribe. The room is the named container." },
    { id: "lk-fc-3", module: "livekit", front: "When does a WebRTC call need TURN?", back: "When direct peer-to-peer (via ICE/STUN) is blocked by symmetric NATs or restrictive firewalls. Roughly 5–10% of connections. TURN relays media at the cost of doubling bandwidth." },
    { id: "lk-fc-4", module: "livekit", front: "How does Hamming integrate with LiveKit?", back: "Native: simulated caller agents join the customer's LiveKit room, or Hamming dials the customer's SIP number via LiveKit SIP outbound. Audio + transcripts + tool events captured for eval." },
    { id: "lk-fc-5", module: "livekit", front: "Per-pod LiveKit agent concurrency rule of thumb?", back: "1–4 calls per pod. Bounded by CPU for audio decoding and Python GIL. Crash isolation usually favors 1 per worker. Horizontal scale via k8s HPA on queue depth." },
    { id: "lk-fc-6", module: "livekit", front: "What's AgentSession?", back: "Per-call orchestrator in livekit-agents. Manages VAD → STT → LLM → TTS, handles barge-in, maintains chat context, dispatches tool calls. You configure plugins; it manages the loop." },
  ],
};
