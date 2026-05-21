"use client";

import { DASHBOARD_METRICS } from "@/data/metricsDashboard";
import { MetricCard } from "@/components/MetricCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function EvaluationDashboard() {
  const technical = DASHBOARD_METRICS.filter((m) => m.category === "technical");
  const business = DASHBOARD_METRICS.filter((m) => m.category === "business");

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <p className="text-sm text-muted-foreground">
        Illustrative metrics for interview discussion. Measurement approaches reflect industry patterns;
        exact Hamming metric names may differ in product UI.
      </p>
      <Tabs defaultValue="technical">
        <TabsList>
          <TabsTrigger value="technical">Technical ({technical.length})</TabsTrigger>
          <TabsTrigger value="business">Business ({business.length})</TabsTrigger>
          <TabsTrigger value="all">All</TabsTrigger>
        </TabsList>
        <TabsContent value="technical" className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {technical.map((m) => <MetricCard key={m.id} metric={m} />)}
        </TabsContent>
        <TabsContent value="business" className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {business.map((m) => <MetricCard key={m.id} metric={m} />)}
        </TabsContent>
        <TabsContent value="all" className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {DASHBOARD_METRICS.map((m) => <MetricCard key={m.id} metric={m} />)}
        </TabsContent>
      </Tabs>
    </div>
  );
}
