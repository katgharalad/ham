"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardMetric } from "@/lib/types";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export function MetricCard({ metric }: { metric: DashboardMetric }) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-sm">{metric.name}</CardTitle>
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
            {metric.category}
          </span>
        </div>
        <CardDescription className="text-xs">{metric.beginner}</CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible>
          <AccordionItem value="details" className="border-0">
            <AccordionTrigger className="py-2 text-xs">Technical & business depth</AccordionTrigger>
            <AccordionContent className="space-y-2 text-xs text-muted-foreground">
              <p><strong className="text-foreground">Technical:</strong> {metric.technical}</p>
              <p><strong className="text-foreground">Business:</strong> {metric.business}</p>
              <p><strong className="text-foreground">Measure:</strong> {metric.howToMeasure}</p>
              <p><strong className="text-foreground">Good range:</strong> {metric.goodRange}</p>
              <p><strong className="text-foreground">If failing:</strong> {metric.failureDiagnosis}</p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}
