"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useMemo, useState } from "react";

export function RoiCalculator() {
  const [manualCalls, setManualCalls] = useState([40]);
  const [minutesPerCall, setMinutesPerCall] = useState([12]);
  const [hourlyCost, setHourlyCost] = useState([45]);
  const [versionsPerMonth, setVersionsPerMonth] = useState([8]);
  const [failedDeployCost, setFailedDeployCost] = useState([15000]);
  const [automationPct, setAutomationPct] = useState([70]);

  const out = useMemo(() => {
    const weeklyHours = (manualCalls[0] * minutesPerCall[0]) / 60;
    const monthlyQaCost = weeklyHours * 4 * hourlyCost[0];
    const hoursSaved = weeklyHours * 4 * (automationPct[0] / 100);
    const costSaved = hoursSaved * hourlyCost[0];
    const riskReduction = versionsPerMonth[0] * failedDeployCost[0] * 0.15 * (automationPct[0] / 100);
    return { weeklyHours, monthlyQaCost, hoursSaved, costSaved, riskReduction };
  }, [manualCalls, minutesPerCall, hourlyCost, versionsPerMonth, failedDeployCost, automationPct]);

  return (
    <div className="space-y-6">
      <p className="text-xs text-muted-foreground">
        Directional estimates for FDE conversations — not financial guarantees.
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        <SliderBlock label="Manual QA calls / week" value={manualCalls} onChange={setManualCalls} min={5} max={200} />
        <SliderBlock label="Minutes per manual test call" value={minutesPerCall} onChange={setMinutesPerCall} min={5} max={45} />
        <SliderBlock label="QA hourly cost ($)" value={hourlyCost} onChange={setHourlyCost} min={25} max={120} />
        <SliderBlock label="Agent versions / month" value={versionsPerMonth} onChange={setVersionsPerMonth} min={1} max={30} />
        <SliderBlock label="Failed deploy cost ($)" value={failedDeployCost} onChange={setFailedDeployCost} min={1000} max={100000} step={1000} />
        <SliderBlock label="Automation %" value={automationPct} onChange={setAutomationPct} min={20} max={95} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <OutCard title="Weekly manual QA hours" value={out.weeklyHours.toFixed(1)} />
        <OutCard title="Monthly QA labor cost" value={`$${Math.round(out.monthlyQaCost).toLocaleString()}`} />
        <OutCard title="Est. monthly hours saved" value={out.hoursSaved.toFixed(1)} />
        <OutCard title="Est. monthly labor saved" value={`$${Math.round(out.costSaved).toLocaleString()}`} />
        <OutCard title="Directional risk reduction" value={`$${Math.round(out.riskReduction).toLocaleString()}/mo`} />
      </div>
    </div>
  );
}

function SliderBlock({ label, value, onChange, min, max, step = 1 }: { label: string; value: number[]; onChange: (v: number[]) => void; min: number; max: number; step?: number }) {
  return (
    <div>
      <Label className="text-xs">{label}: {step < 1 ? value[0] : label.includes("$") ? `$${value[0]}` : value[0]}</Label>
      <Slider className="mt-2" value={value} onValueChange={onChange} min={min} max={max} step={step} />
    </div>
  );
}

function OutCard({ title, value }: { title: string; value: string }) {
  return (
    <Card>
      <CardContent className="pt-4">
        <p className="text-[10px] text-muted-foreground">{title}</p>
        <p className="text-xl font-semibold">{value}</p>
      </CardContent>
    </Card>
  );
}
