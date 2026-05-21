"use client";

import { Glossary } from "@/components/Glossary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Mic, Brain, Wrench, Volume2, Radio, GitBranch, ShieldCheck } from "lucide-react";

const COMPONENTS = [
  { icon: Radio, title: "Telephony / transport", beginner: "How the phone call connects — traditional phone lines (SIP) or internet audio (WebRTC).", technical: "SIP signaling + RTP media, or WebRTC via SFU (LiveKit). Quality affects STT input.", failures: ["Dropped calls", "One-way audio", "Jitter"] },
  { icon: Mic, title: "STT (speech-to-text)", beginner: "Turns speech into text for the LLM.", technical: "Streaming ASR with endpointing; WER varies by accent and noise.", failures: ["Misheard dates", "Crosstalk", "Early cutoff"] },
  { icon: Brain, title: "LLM / agent brain", beginner: "Decides what to say and whether to use tools.", technical: "Prompt + context + function calling; nondeterministic paths.", failures: ["Hallucination", "Wrong tool", "Policy drift"] },
  { icon: Wrench, title: "Tool / API layer", beginner: "Books appointments, looks up CRM/EHR records.", technical: "REST/FHIR with auth, idempotency, post-condition checks.", failures: ["500 errors", "Wrong record", "Silent no-op"] },
  { icon: Volume2, title: "TTS (text-to-speech)", beginner: "Speaks the reply to the caller.", technical: "Neural streaming TTS; first-byte latency drives perceived intelligence.", failures: ["Slow start", "Robotic prosody", "Queue backlog"] },
  { icon: GitBranch, title: "Orchestrator", beginner: "Manages turn-taking and conversation flow.", technical: "VAD, barge-in cancel, retries, state machine optional.", failures: ["Talk-over user", "Infinite loop", "Lost context"] },
  { icon: ShieldCheck, title: "Evaluator", beginner: "Scores if the call succeeded.", technical: "Rules + LLM judge + audio metrics + compliance.", failures: ["False pass on transcript only", "Flaky judge"] },
];

export function VoiceAgentFundamentals() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <Tabs defaultValue="overview">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="components">Components</TabsTrigger>
          <TabsTrigger value="harder">Why voice is harder</TabsTrigger>
          <TabsTrigger value="glossary">Glossary</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader><CardTitle>What is a voice agent?</CardTitle></CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              <div>
                <p className="font-medium text-foreground">Beginner</p>
                <p>A voice agent is like a phone-based chatbot that listens, reasons, uses tools, and speaks back.</p>
              </div>
              <div>
                <p className="font-medium text-foreground">Technical</p>
                <p>The runtime streams caller audio into STT, passes text/context to an LLM, optionally executes tools, then sends generated text to TTS for low-latency audio playback.</p>
              </div>
              <div>
                <p className="font-medium text-foreground">System design</p>
                <p>Each call is a trace with spans: audio ingestion → STT → LLM → tool → TTS → streaming. Failures localize to spans.</p>
              </div>
              <div>
                <p className="font-medium text-foreground">FDE angle</p>
                <p>If a customer complains about dropped calls or slow responses, decompose whether failure came from telephony, STT, LLM, tool latency, TTS, or orchestration.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="components">
          <div className="grid gap-3 md:grid-cols-2">
            {COMPONENTS.map((c) => (
              <Card key={c.title}>
                <CardHeader className="flex flex-row items-center gap-2 pb-2">
                  <c.icon className="h-4 w-4 text-primary" />
                  <CardTitle className="text-sm">{c.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs text-muted-foreground">
                  <p><strong className="text-foreground">Beginner:</strong> {c.beginner}</p>
                  <p><strong className="text-foreground">Technical:</strong> {c.technical}</p>
                  <p><strong className="text-foreground">Failures:</strong> {c.failures.join(" · ")}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="harder">
          <Card>
            <CardContent className="pt-5 space-y-3 text-sm text-muted-foreground">
              {[
                ["Latency is visible", "Users perceive dead air; p95 tail matters as much as median."],
                ["Users interrupt (barge-in)", "TTS and LLM in-flight must cancel cleanly."],
                ["Background noise", "STT quality drops; needs persona/noise testing (Podium pattern)."],
                ["Transcription errors", "Wrong slot values break bookings and healthcare flows."],
                ["Realtime recovery", "No time to 'think' like async chat; errors compound in one call."],
                ["Stateful workflows", "Multi-call chains (Mia) require backend assertions."],
                ["Trust impact", "One bad call is a public failure — Air Canada / Chevy narrative in founder story."],
              ].map(([t, d]) => (
                <div key={t}>
                  <p className="font-medium text-foreground">{t}</p>
                  <p>{d}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="glossary">
          <Glossary embedded />
        </TabsContent>
      </Tabs>
    </div>
  );
}
