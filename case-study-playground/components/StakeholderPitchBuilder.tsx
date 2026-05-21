"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useMemo, useState } from "react";

const PITCHES: Record<string, { thirtySec: string; technical: string; business: string; objection: string; response: string }> = {
  CTO: {
    thirtySec: "Hamming is regression infrastructure for voice agents — simulated calls, hybrid evals, traces, and CI gates so prompt changes do not silently break production.",
    technical: "1,000+ concurrent simulation, OTel-native traces, outcome-based evals with ~95–96% human agreement (public claim), production replay into regression suites.",
    business: "Fewer prod incidents discovered by customers; faster safe deploy cadence.",
    objection: "We already log transcripts in Datadog.",
    response: "Transcripts miss audio, latency, and compliance tone. Hamming complements APM with voice-native evals and executable regression scenarios.",
  },
  "VP Engineering": {
    thirtySec: "Treat voice agents like services with test suites, load tests, and release gates — not demo-driven QA.",
    technical: "Sequential multi-call workflows, API state assertions, load testing with evaluator backlog modeling.",
    business: "Engineering time shifts from manual call review to fixing clustered failure modes.",
    objection: "LLM evals will be flaky.",
    response: "Hybrid eval: deterministic tool/state checks for CI stability, LLM judge for goal accomplishment, human override loop.",
  },
  "Head of CX": {
    thirtySec: "Catch bad caller experiences before real customers — accents, noise, interruptions, not just happy-path demos.",
    technical: "Persona library across 65+ languages/accents (public claim), audio-native scoring.",
    business: "Containment and CSAT improve when tail latency and misunderstanding are caught pre-launch.",
    objection: "Our agents already sound good in demos.",
    response: "Demos are not Monday morning traffic or angry callers with background noise.",
  },
  "Compliance Officer": {
    thirtySec: "Prove policy adherence per call with auditable eval evidence — not spot-checking recordings.",
    technical: "Compliance rubrics, HIPAA-aligned deployment options (public), exportable audit logs.",
    business: "Lower regulatory and patient-safety risk; faster compliance sign-off.",
    objection: "We cannot send PHI to a vendor.",
    response: "Discuss BAA, single-tenant, US/EU residency, redaction — align architecture to your compliance team requirements.",
  },
  Founder: {
    thirtySec: "Voice agents will be unreliable; testing is the math. Hamming is the flight simulator so you ship trust, not demos.",
    technical: "Closed loop: prod failure → replay scenario → CI gate → monitor heartbeats.",
    business: "Avoid brand-defining incidents; increase deployment velocity with confidence.",
    objection: "We are still building MVP.",
    response: "Start with top 10 failure-intent scenarios; each prod bug becomes permanent coverage — compounding moat.",
  },
  "QA Lead": {
    thirtySec: "Replace repetitive manual calling with generated scenarios and repeatable eval rubrics.",
    technical: "Scenario generation from prompt/config; dashboards with failure taxonomy.",
    business: "More coverage per hour; QA focuses on novel edge cases not re-calling the same flows.",
    objection: "QA team will not trust AI scores.",
    response: "Override scores, tune rubrics, keep deterministic checks for must-pass rules; build trust with side-by-side audio review on failures only.",
  },
  "Product Manager": {
    thirtySec: "Define success metrics per workflow and enforce them on every agent version.",
    technical: "Goal-oriented evals tied to product events (booked, enrolled, resolved).",
    business: "Ship features faster with explicit pass/fail on user outcomes.",
    objection: "Too many metrics to maintain.",
    response: "Start with 3–5 outcome metrics per top workflow; expand as prod replay feeds new scenarios.",
  },
};

export function StakeholderPitchBuilder() {
  const [stakeholder, setStakeholder] = useState("CTO");
  const pitch = useMemo(() => PITCHES[stakeholder], [stakeholder]);

  return (
    <div className="space-y-4">
      <div className="max-w-xs">
        <Label>Stakeholder</Label>
        <Select value={stakeholder} onValueChange={setStakeholder}>
          <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
          <SelectContent>
            {Object.keys(PITCHES).map((k) => (
              <SelectItem key={k} value={k}>{k}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-sm">30-second explanation</CardTitle></CardHeader>
        <CardContent className="text-sm">{pitch.thirtySec}</CardContent>
      </Card>
      <div className="grid gap-3 md:grid-cols-2">
        <Card><CardHeader><CardTitle className="text-xs">Technical proof</CardTitle></CardHeader><CardContent className="text-sm text-muted-foreground">{pitch.technical}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-xs">Business proof</CardTitle></CardHeader><CardContent className="text-sm text-muted-foreground">{pitch.business}</CardContent></Card>
      </div>
      <Card>
        <CardContent className="pt-5 text-sm">
          <p className="text-amber-400/90 font-medium">Likely objection: {pitch.objection}</p>
          <p className="mt-2 text-muted-foreground">Response: {pitch.response}</p>
        </CardContent>
      </Card>
    </div>
  );
}
