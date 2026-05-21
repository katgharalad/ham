"use client";

import { ConfidenceBadge } from "@/components/ConfidenceBadge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { PrepTopic } from "@/lib/types";

export function PrepTopicCard({ topic }: { topic: PrepTopic }) {
  return (
    <Card>
      <CardContent className="pt-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-sm font-semibold">{topic.title}</h4>
              <ConfidenceBadge confidence={topic.confidence} />
            </div>
            {topic.tags && topic.tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {topic.tags.slice(0, 5).map((tag) => (
                  <Badge key={tag} variant="outline" className="text-[10px]">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>
          {topic.websiteRef && (
            <span className="rounded-md border border-primary/20 bg-primary/5 px-2 py-1 text-[10px] text-primary">
              Website: {topic.websiteRef}
            </span>
          )}
        </div>

        <Accordion type="single" collapsible className="mt-3">
          <AccordionItem value={topic.id} className="border-0">
            <AccordionTrigger className="py-2 text-xs">
              Study answer and likely follow-ups
            </AccordionTrigger>
            <AccordionContent className="space-y-3 text-sm text-muted-foreground">
              {topic.beginner && (
                <p>
                  <strong className="text-foreground">Beginner:</strong>{" "}
                  {topic.beginner}
                </p>
              )}
              <p>
                <strong className="text-foreground">Technical:</strong>{" "}
                {topic.technical}
              </p>
              <p className="rounded-md border border-primary/20 bg-primary/5 p-3 text-foreground">
                <strong>What to say:</strong> {topic.interviewAnswer}
              </p>
              {topic.fdeAngle && (
                <p>
                  <strong className="text-foreground">FDE angle:</strong>{" "}
                  {topic.fdeAngle}
                </p>
              )}
              {topic.followUps && topic.followUps.length > 0 && (
                <List title="Likely follow-ups" items={topic.followUps} />
              )}
              {topic.mistakesToAvoid && topic.mistakesToAvoid.length > 0 && (
                <List title="Mistakes to avoid" items={topic.mistakesToAvoid} />
              )}
              {(topic.relatedCaseIds?.length || topic.relatedPatternIds?.length) && (
                <div className="grid gap-2 md:grid-cols-2">
                  {topic.relatedCaseIds && (
                    <List title="Related cases" items={topic.relatedCaseIds} />
                  )}
                  {topic.relatedPatternIds && (
                    <List
                      title="Related patterns"
                      items={topic.relatedPatternIds}
                    />
                  )}
                </div>
              )}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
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
