"use client";

import { ConfidenceBadge } from "@/components/ConfidenceBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ExpandedPattern } from "@/lib/types";

export function PatternDetail({ pattern }: { pattern: ExpandedPattern }) {
  return (
    <Card className="sticky top-4">
      <CardHeader className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>{pattern.name}</CardTitle>
          <ConfidenceBadge confidence={pattern.confidence} />
        </div>
        <p className="text-xs capitalize text-muted-foreground">
          {pattern.category} pattern
        </p>
        {pattern.websiteFeature && (
          <p className="rounded-md border border-primary/20 bg-primary/5 px-3 py-2 text-xs text-primary">
            Website feature: {pattern.websiteFeature}
          </p>
        )}
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="overview">
          <TabsList className="h-auto flex-wrap">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="interview">Interview</TabsTrigger>
            <TabsTrigger value="system">System design</TabsTrigger>
            <TabsTrigger value="anti">Anti-patterns</TabsTrigger>
            <TabsTrigger value="cases">Cases</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-3 text-sm text-muted-foreground">
            <p>
              <strong className="text-foreground">Technical:</strong>{" "}
              {pattern.technical}
            </p>
            <p>
              <strong className="text-foreground">Business:</strong>{" "}
              {pattern.business}
            </p>
            <List title="Implementation hints" items={pattern.implementationHints} />
            <p>
              <strong className="text-foreground">When to use:</strong>{" "}
              {pattern.deepDive.whenToUse}
            </p>
            <p>
              <strong className="text-foreground">When not to use:</strong>{" "}
              {pattern.deepDive.whenNotToUse}
            </p>
          </TabsContent>

          <TabsContent value="interview" className="space-y-3">
            <List title="Likely interview questions" items={pattern.interviewQuestions} />
            <List title="Metrics to cite" items={pattern.deepDive.metricsToCite} />
            <List title="Failure stories to mention" items={pattern.deepDive.failureStories} />
          </TabsContent>

          <TabsContent value="system" className="space-y-3">
            <List title="System-design notes" items={pattern.systemDesignNotes} />
            <List title="Related prep modules" items={pattern.relatedModuleIds} />
          </TabsContent>

          <TabsContent value="anti">
            <List title="Anti-patterns" items={pattern.antiPatterns} />
          </TabsContent>

          <TabsContent value="cases" className="space-y-3">
            <List title="Used in" items={pattern.usedIn} />
            <List title="Case study IDs" items={pattern.caseStudyIds} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <p className="mb-1 text-xs font-medium text-foreground">{title}</p>
      <ul className="list-disc space-y-1 pl-4 text-xs text-muted-foreground">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
