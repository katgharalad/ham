"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import { ConfidenceBadge } from "@/components/ConfidenceBadge";

export function LoadTestingVisualizer() {
  const [concurrency, setConcurrency] = useState([100]);
  const [callDuration, setCallDuration] = useState([180]);
  const [llmMultiplier, setLlmMultiplier] = useState([1]);
  const [toolFailRate, setToolFailRate] = useState([2]);
  const [noiseLevel, setNoiseLevel] = useState([30]);
  const [languageCount, setLanguageCount] = useState([5]);
  const [evalMode, setEvalMode] = useState("post-call");

  const results = useMemo(() => {
    const c = concurrency[0];
    const dur = callDuration[0];
    const llm = llmMultiplier[0];
    const toolFail = toolFailRate[0] / 100;
    const noise = noiseLevel[0] / 100;
    const langs = languageCount[0];

    const evaluatorPressure = Math.round(c * (evalMode === "real-time" ? 1 : evalMode === "sampled" ? 0.2 : 0.6));
    const workersNeeded = Math.ceil(c / 25);
    const baseP95 = 1200 * llm * (1 + noise * 0.4);
    const p95 = Math.round(baseP95 + c * 2 + langs * 50);
    const failRate = Math.min(35, (toolFail * 100 + c * 0.01 + noise * 8 + langs * 0.3));
    const costPer1k = Math.round((c * dur * 0.002 + evaluatorPressure * 0.05) * 10) / 10;

    const trend = Array.from({ length: 10 }, (_, i) => {
      const load = Math.round((c / 10) * (i + 1));
      return {
        load,
        p95: Math.round(baseP95 + load * 3 + noise * 400),
        failRate: Math.min(40, failRate * (0.5 + i * 0.06)),
      };
    });

    let bottleneck = "Within modeled capacity";
    if (p95 > 2500) bottleneck = "LLM/TTS tail latency — check synthesis queue";
    if (evaluatorPressure > c * 0.8) bottleneck = "Evaluator backlog — switch to sampled or batch eval";
    if (failRate > 15) bottleneck = "Tool/API failures under load — rate limits or sandbox instability";

    return { evaluatorPressure, workersNeeded, p95, failRate, costPer1k, trend, bottleneck };
  }, [concurrency, callDuration, llmMultiplier, toolFailRate, noiseLevel, languageCount, evalMode]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Card>
        <CardContent className="pt-5 text-sm text-muted-foreground">
          <strong className="text-foreground">FDE angle:</strong> Enterprise customers ask whether the system survives
          Monday morning traffic — not whether one demo call works. Architecture: orchestrator → queue → call workers →
          telephony → agent → artifacts → evaluators → dashboard.
          <span className="ml-2"><ConfidenceBadge confidence="industry-pattern" /></span>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-5">
          <SliderField label={`Concurrent calls: ${concurrency[0]}`} value={concurrency} onChange={setConcurrency} min={1} max={1000} />
          <SliderField label={`Avg call duration (sec): ${callDuration[0]}`} value={callDuration} onChange={setCallDuration} min={60} max={600} />
          <SliderField label={`LLM latency multiplier: ${llmMultiplier[0]}x`} value={llmMultiplier} onChange={setLlmMultiplier} min={0.5} max={3} step={0.1} />
          <SliderField label={`Tool failure rate: ${toolFailRate[0]}%`} value={toolFailRate} onChange={setToolFailRate} min={0} max={20} />
          <SliderField label={`Noise level: ${noiseLevel[0]}%`} value={noiseLevel} onChange={setNoiseLevel} min={0} max={100} />
          <SliderField label={`Languages: ${languageCount[0]}`} value={languageCount} onChange={setLanguageCount} min={1} max={65} />
          <div>
            <Label>Evaluation mode</Label>
            <Select value={evalMode} onValueChange={setEvalMode}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="real-time">Real-time</SelectItem>
                <SelectItem value="post-call">Post-call batch</SelectItem>
                <SelectItem value="sampled">Sampled evaluation</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <StatCard title="Evaluator queue pressure" value={String(results.evaluatorPressure)} sub="jobs/min (illustrative)" />
          <StatCard title="p95 latency" value={`${results.p95} ms`} sub="modeled tail" />
          <StatCard title="Failure rate" value={`${results.failRate.toFixed(1)}%`} sub="composite model" />
          <StatCard title="Workers needed" value={String(results.workersNeeded)} sub="~25 calls/worker" />
          <StatCard title="Cost estimate" value={`$${results.costPer1k}/1k calls`} sub="placeholder — not a quote" />
          <StatCard title="Bottleneck" value={results.bottleneck} sub="rule-based warning" wide />
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-sm">p95 & failure rate vs load</CardTitle></CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={results.trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#232836" />
              <XAxis dataKey="load" tick={{ fontSize: 10 }} stroke="#8b92a5" />
              <YAxis yAxisId="left" tick={{ fontSize: 10 }} stroke="#8b92a5" />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} stroke="#8b92a5" />
              <Tooltip contentStyle={{ background: "#12141c", border: "1px solid #232836", fontSize: 12 }} />
              <Line yAxisId="left" type="monotone" dataKey="p95" stroke="#6ee7b7" dot={false} name="p95 ms" />
              <Line yAxisId="right" type="monotone" dataKey="failRate" stroke="#f87171" dot={false} name="fail %" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm">Evaluator backlog (illustrative)</CardTitle></CardHeader>
        <CardContent className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={results.trend.map((t) => ({ ...t, backlog: Math.round(t.load * (evalMode === "real-time" ? 0.9 : 0.3)) }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#232836" />
              <XAxis dataKey="load" tick={{ fontSize: 10 }} stroke="#8b92a5" />
              <YAxis tick={{ fontSize: 10 }} stroke="#8b92a5" />
              <Area type="monotone" dataKey="backlog" stroke="#818cf8" fill="#818cf820" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}

function SliderField({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
}: {
  label: string;
  value: number[];
  onChange: (v: number[]) => void;
  min: number;
  max: number;
  step?: number;
}) {
  return (
    <div>
      <Label className="text-xs">{label}</Label>
      <Slider className="mt-2" value={value} onValueChange={onChange} min={min} max={max} step={step} />
    </div>
  );
}

function StatCard({ title, value, sub, wide }: { title: string; value: string; sub: string; wide?: boolean }) {
  return (
    <Card className={wide ? "sm:col-span-2" : ""}>
      <CardContent className="pt-4">
        <p className="text-[10px] text-muted-foreground">{title}</p>
        <p className="text-lg font-semibold text-foreground">{value}</p>
        <p className="text-[10px] text-muted-foreground">{sub}</p>
      </CardContent>
    </Card>
  );
}
