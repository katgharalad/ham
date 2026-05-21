"use client";

import { CASE_STUDIES } from "@/data/caseStudies";
import { CaseStudyTabs } from "@/components/CaseStudyTabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";

export function CaseStudyExplorer() {
  const [caseId, setCaseId] = useState(CASE_STUDIES[0].id);
  const cs = CASE_STUDIES.find((c) => c.id === caseId) ?? CASE_STUDIES[0];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold">{cs.name}</h3>
          <p className="text-sm text-muted-foreground">{cs.theme}</p>
        </div>
        <Select value={caseId} onValueChange={setCaseId}>
          <SelectTrigger className="w-full sm:w-64">
            <SelectValue placeholder="Select case" />
          </SelectTrigger>
          <SelectContent>
            {CASE_STUDIES.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground">One-line lesson</CardTitle>
          </CardHeader>
          <CardContent className="text-sm">{cs.oneLineLesson}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground">Industries & focus</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            <p>{cs.industry}</p>
            <p className="mt-1">Technical: {cs.technicalFocus.join(", ")}</p>
            <p className="mt-1">Business: {cs.businessFocus.join(", ")}</p>
          </CardContent>
        </Card>
      </div>

      <CaseStudyTabs caseStudy={cs} />
    </div>
  );
}
