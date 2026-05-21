import type { PrepModule } from "@/lib/types";

export const voiceAiModule: PrepModule = {
  id: "voice-ai",
  title: "Voice AI and Telephony",
  description:
    "Voice-agent fundamentals interviewers can probe: SIP, WebRTC, STT, TTS, barge-in, IVR, accents, noise, and why realtime QA is harder than chat QA.",
  topics: [
    {
      id: "voice-agent-pipeline",
      title: "End-to-end voice agent pipeline",
      confidence: "industry-pattern",
      tags: ["pipeline", "fundamentals"],
      beginner:
        "A caller speaks, the system turns audio into text, an LLM decides what to do, tools may run, then speech is generated back.",
      technical:
        "Transport receives audio frames, VAD/endpointing detects turn completion, STT emits transcript, the LLM plans text or tool calls, the tool layer mutates state, TTS streams audio, and the orchestrator manages interruptions.",
      interviewAnswer:
        "I think of a voice agent as a realtime pipeline: transport, VAD/endpointing, STT, LLM, tools, TTS, and orchestration. Hamming has to test the complete chain because a failure in any layer creates a bad call.",
      fdeAngle:
        "When a customer says 'the agent is bad', the FDE has to localize whether it was audio, transcription, reasoning, API, voice synthesis, or transport.",
      followUps: ["Where do you put tracing?", "What is the hardest span to debug?"],
      relatedPatternIds: ["observability-first", "latency-breakdown"],
    },
    {
      id: "sip-vs-webrtc",
      title: "SIP vs WebRTC",
      confidence: "industry-pattern",
      tags: ["transport", "telephony"],
      beginner:
        "SIP connects traditional phone networks; WebRTC connects realtime internet audio.",
      technical:
        "SIP handles call signaling and phone-number routing, usually with RTP media. WebRTC handles low-latency browser/app audio with ICE, STUN/TURN, and often an SFU like LiveKit.",
      interviewAnswer:
        "SIP matters when the customer wants test calls to hit the same phone path as production. WebRTC matters when the agent stack is native realtime audio, for example LiveKit or Pipecat. The right test path depends on what fidelity the customer needs.",
      fdeAngle:
        "Ask whether the customer wants to test the telephony provider too, or only the agent logic.",
      followUps: ["When is SIP dial-in required?", "What bugs only show up in transport?"],
      relatedPatternIds: ["sip-webrtc-fidelity", "agent-import"],
      websiteRef: "Dial your SIP number or connect straight to LiveKit / Pipecat",
    },
    {
      id: "barge-in",
      title: "Barge-in and interruption handling",
      confidence: "documented",
      tags: ["turn-taking", "latency"],
      beginner:
        "Barge-in is when the caller interrupts and the agent should stop speaking.",
      technical:
        "The orchestrator must detect user speech during TTS playback, cancel outbound audio, cancel or ignore in-flight LLM work, and start a new turn without losing context.",
      interviewAnswer:
        "Barge-in is a great example of why voice QA is not transcript QA. The transcript can look fine, but if the agent talks over the caller, the experience failed.",
      fdeAngle:
        "For customer support and healthcare, poor interruption handling quickly makes the agent feel unsafe or rude.",
      followUps: ["How would you test barge-in?", "What metrics capture it?"],
      relatedPatternIds: ["persona-variation", "audio-native-eval"],
      websiteRef: "interruptions, barging in mid-sentence",
    },
    {
      id: "endpointing",
      title: "Endpointing and silence",
      confidence: "industry-pattern",
      tags: ["stt", "latency"],
      beginner:
        "Endpointing decides when the user is done speaking.",
      technical:
        "Endpointing combines silence thresholds, VAD, partial STT stability, and sometimes semantic turn detection. Too early cuts users off; too late creates dead air.",
      interviewAnswer:
        "Endpointing is a latency-quality tradeoff. If we wait too long, the caller feels ignored; if we respond too early, we interrupt or miss required information.",
      fdeAngle:
        "Long silences and elderly callers are practical test personas because they reveal whether endpointing is tuned for real users.",
      followUps: ["How would you set thresholds?", "What data would you collect?"],
      relatedPatternIds: ["persona-variation", "latency-breakdown"],
    },
    {
      id: "stt-failure-modes",
      title: "STT failure modes",
      confidence: "industry-pattern",
      tags: ["stt", "debugging"],
      beginner:
        "Speech recognition may mishear names, dates, accents, or noisy audio.",
      technical:
        "Important signals include word error rate, confidence, partial vs final transcript divergence, language model bias, crosstalk, and endpointing artifacts.",
      interviewAnswer:
        "If the agent books the wrong date, I would not immediately blame the LLM. First I would compare audio to STT output and check whether the slot value was already wrong before reasoning started.",
      fdeAngle:
        "This is how you avoid giving generic 'prompt' advice when the true root cause is speech recognition.",
      followUps: ["How do accents affect STT?", "How would you regression test STT drift?"],
      relatedPatternIds: ["multilingual-accent-matrix", "observability-first"],
    },
    {
      id: "tts-quality",
      title: "TTS quality and first audio latency",
      confidence: "industry-pattern",
      tags: ["tts", "latency"],
      beginner:
        "TTS turns the agent reply into speech; if it starts slowly or sounds unnatural, callers lose trust.",
      technical:
        "Watch first-byte latency, streaming chunk cadence, queue depth, voice profile errors, prosody, and interruption cancellation.",
      interviewAnswer:
        "TTS is not just polish. Time to first audio and prosody affect whether a caller perceives the agent as responsive and trustworthy.",
      fdeAngle:
        "For healthcare calls, tone and pacing can be as important as factual correctness.",
      followUps: ["How would you instrument TTS?", "What can audio-native eval catch?"],
      relatedPatternIds: ["audio-native-eval", "latency-breakdown"],
    },
    {
      id: "dtmf-ivr",
      title: "DTMF and IVR emulation",
      confidence: "documented",
      tags: ["telephony", "legacy"],
      beginner:
        "DTMF is the keypad tones callers use in phone menus.",
      technical:
        "Testing legacy phone trees may require sending DTMF tones, navigating IVR state, detecting prompts, and asserting transfer or menu outcomes.",
      interviewAnswer:
        "DTMF/IVR support matters because many enterprise workflows still sit behind legacy phone systems. A testing platform has to simulate those paths, not only modern WebRTC agents.",
      fdeAngle:
        "Ask whether the customer's agent must interact with IVR menus, transfer trees, or legacy call-center routing.",
      followUps: ["How would you model IVR state?", "How do you assert success?"],
      relatedPatternIds: ["dtmf-ivr-emulation"],
      websiteRef: "DTMF & IVR emulation",
    },
    {
      id: "languages-accents",
      title: "65+ languages and regional accents",
      confidence: "documented",
      tags: ["language", "persona"],
      beginner:
        "Hamming publicly emphasizes testing many languages and regional accents.",
      technical:
        "A robust matrix varies language, accent, speaking rate, background noise, interruption behavior, and workflow. Sampling strategy matters because full Cartesian testing can explode.",
      interviewAnswer:
        "Language and accent variation is both a model-quality problem and a product-readiness problem. I would design a representative matrix tied to customer traffic, then track failures by language and accent.",
      fdeAngle:
        "This is how you turn diversity of callers into explicit QA coverage instead of hoping demos generalize.",
      followUps: ["How do you avoid combinatorial explosion?", "What metrics do you segment?"],
      relatedPatternIds: ["multilingual-accent-matrix", "persona-variation"],
      websiteRef: "Test in 65+ languages and regional accents",
    },
    {
      id: "noise-rush-hour",
      title: "Background noise and rush-hour conditions",
      confidence: "documented",
      tags: ["simulation", "environment"],
      beginner:
        "Real calls happen in cars, stores, hospitals, and noisy rooms.",
      technical:
        "Simulation can mix background audio, vary SNR, insert crosstalk, and test whether STT and turn-taking remain acceptable.",
      interviewAnswer:
        "A perfect lab call is not enough. If Podium or a drive-thru customer cares about production reliability, we need to test background noise, emotional callers, interruptions, and traffic spikes.",
      fdeAngle:
        "This is a strong buyer point for drive-thru, customer support, and high-volume call centers.",
      followUps: ["How do you pick noise levels?", "How do you debug noise failures?"],
      relatedPatternIds: ["persona-variation", "load-concurrency"],
      websiteRef: "Simulate rush hour, accents, and dietary restrictions",
    },
    {
      id: "voice-harder-than-chat",
      title: "Why voice QA is harder than chat QA",
      confidence: "industry-pattern",
      tags: ["fundamentals", "evals"],
      beginner:
        "Voice adds audio, timing, interruptions, phone networks, and emotion.",
      technical:
        "Compared with chat, voice has realtime latency budgets, STT/TTS errors, endpointing, barge-in, packet loss, prosody, and stateful spoken repair loops.",
      interviewAnswer:
        "Chat QA can often evaluate text after the fact. Voice QA has to evaluate an experience: did the system hear correctly, respond fast enough, stop when interrupted, use tools correctly, and sound safe?",
      fdeAngle:
        "This explains why a generic LLM eval stack is not enough for voice-agent buyers.",
      followUps: ["What does transcript-only miss?", "What would an audio-native metric be?"],
      relatedPatternIds: ["audio-native-eval", "outcome-based-eval"],
    },
  ],
};
