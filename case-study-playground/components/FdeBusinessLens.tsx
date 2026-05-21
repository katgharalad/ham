"use client";

import { RoiCalculator } from "@/components/RoiCalculator";
import { StakeholderPitchBuilder } from "@/components/StakeholderPitchBuilder";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const DISCOVERY: Record<string, string[]> = {
  "CTO / VP Engineering": [
    "What parts of your voice agent stack are hardest to test?",
    "How often do prompt or tool changes break previously working flows?",
    "Do you have release gates for voice-agent deployments?",
    "What logs and traces do you collect per call?",
    "How do you reproduce failed production calls today?",
  ],
  "Head of Support / Operations": [
    "Which call types are highest volume?",
    "Where do agents fail most often in production?",
    "How much manual QA happens before each launch?",
    "What happens operationally when the agent gives a wrong answer?",
    "What metrics define whether automation is successful?",
  ],
  "Compliance / Healthcare": [
    "Which statements are agents not allowed to make?",
    "What needs to be audited and for how long?",
    "How do you prove the agent followed policy on a given call?",
    "What escalation rules are mandatory vs optional?",
    "What data retention and PHI constraints exist?",
  ],
  Product: [
    "What are the top three workflows that must never break?",
    "Which edge cases hurt users or revenue most?",
    "How do you define a successful call vs a failed call?",
    "Which customer segments have different agent configurations?",
  ],
};

export function FdeBusinessLens() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <Card>
        <CardHeader><CardTitle className="text-base">What an FDE does here</CardTitle></CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>Forward Deployed Engineers sit at the intersection of customer workflow, technical integration, and proof-of-value:</p>
          <ul className="list-disc pl-4 space-y-1">
            <li>Map real workflows into test scenarios and success metrics</li>
            <li>Identify integration points (CRM, EHR, DMS, telephony)</li>
            <li>Build proof-of-value on the customer&apos;s highest-risk flows first</li>
            <li>Debug blockers with traces — not generic &quot;retrain the model&quot; advice</li>
            <li>Communicate ROI to technical and nontechnical stakeholders</li>
            <li>Translate recurring failures into product feedback and permanent regression coverage</li>
          </ul>
        </CardContent>
      </Card>

      <Tabs defaultValue="discovery">
        <TabsList>
          <TabsTrigger value="discovery">Discovery</TabsTrigger>
          <TabsTrigger value="roi">ROI Calculator</TabsTrigger>
          <TabsTrigger value="pitch">Pitch Builder</TabsTrigger>
        </TabsList>
        <TabsContent value="discovery" className="space-y-4">
          {Object.entries(DISCOVERY).map(([role, questions]) => (
            <Card key={role}>
              <CardHeader><CardTitle className="text-sm">{role}</CardTitle></CardHeader>
              <CardContent>
                <ul className="list-disc pl-4 text-sm text-muted-foreground space-y-1">
                  {questions.map((q) => <li key={q}>{q}</li>)}
                </ul>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
        <TabsContent value="roi"><RoiCalculator /></TabsContent>
        <TabsContent value="pitch"><StakeholderPitchBuilder /></TabsContent>
      </Tabs>
    </div>
  );
}
