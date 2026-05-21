"use client";

import { ConfidenceBadge } from "@/components/ConfidenceBadge";
import { PrepModuleNav } from "@/components/prep/PrepModuleNav";
import { PrepSearch } from "@/components/prep/PrepSearch";
import { PrepTopicCard } from "@/components/prep/PrepTopicCard";
import { SystemDesignCard } from "@/components/prep/SystemDesignCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  EXPANDED_FLASHCARDS,
  EXPANDED_RED_FLAGS,
  HAMMING_30_SECOND,
  PREP_MODULES,
  SYSTEM_DESIGN_PROMPTS,
  searchPrep,
} from "@/data/interviewPrep";
import type { PrepModuleId } from "@/lib/types";
import { useMemo, useState } from "react";

export function InterviewPrepMode() {
  const [activeModule, setActiveModule] =
    useState<PrepModuleId>("company-product");
  const [query, setQuery] = useState("");
  const module = PREP_MODULES.find((item) => item.id === activeModule) ?? PREP_MODULES[0];

  const displayedTopics = useMemo(() => {
    if (query.trim()) return searchPrep(query);
    return module.topics;
  }, [module, query]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Card className="border-primary/20">
        <CardHeader className="flex flex-row flex-wrap items-center gap-2">
          <CardTitle>Explain Hamming in 30 seconds</CardTitle>
          <ConfidenceBadge confidence="documented" />
        </CardHeader>
        <CardContent className="text-sm leading-relaxed text-muted-foreground">
          {HAMMING_30_SECOND}
        </CardContent>
      </Card>

      <Tabs defaultValue="modules">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="modules">Modular prep</TabsTrigger>
          <TabsTrigger value="system-design">System design</TabsTrigger>
          <TabsTrigger value="flashcards">Flashcards</TabsTrigger>
          <TabsTrigger value="redflags">Red flags</TabsTrigger>
        </TabsList>

        <TabsContent value="modules" className="space-y-4">
          <PrepSearch value={query} onChange={setQuery} />
          <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
            <PrepModuleNav
              modules={PREP_MODULES}
              active={activeModule}
              onSelect={(id) => {
                setActiveModule(id);
                setQuery("");
              }}
            />
            <div className="space-y-4">
              {!query.trim() && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">{module.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    {module.description}
                  </CardContent>
                </Card>
              )}
              {query.trim() && (
                <p className="text-sm text-muted-foreground">
                  Showing {displayedTopics.length} result
                  {displayedTopics.length === 1 ? "" : "s"} across all modules.
                </p>
              )}
              <div className="space-y-3">
                {displayedTopics.map((topic) => (
                  <PrepTopicCard key={`${topic.id}-${topic.title}`} topic={topic} />
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="system-design" className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Practice these as full 45-minute mocks. They are grounded in public
            Hamming positioning plus general industry architecture patterns.
          </p>
          {SYSTEM_DESIGN_PROMPTS.map((prompt) => (
            <SystemDesignCard key={prompt.id} prompt={prompt} />
          ))}
        </TabsContent>

        <TabsContent value="flashcards" className="grid gap-3 md:grid-cols-2">
          {EXPANDED_FLASHCARDS.map((f) => (
            <Card key={f.caseId}>
              <CardHeader>
                <CardTitle className="text-sm capitalize">{f.caseId.replace(/-/g, " ")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs text-muted-foreground">
                <p>{f.oneLine}</p>
                <p><strong className="text-foreground">Technical:</strong> {f.technicalPattern}</p>
                <p><strong className="text-foreground">Business:</strong> {f.businessPattern}</p>
                <p><strong className="text-foreground">Metric:</strong> {f.metricToMention}</p>
                <p className="text-primary/90 italic">{f.interviewInsight}</p>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="redflags">
          <Card>
            <CardHeader><CardTitle className="text-sm">Mistakes to avoid in FDE interviews</CardTitle></CardHeader>
            <CardContent>
              <ul className="list-disc pl-4 text-sm text-muted-foreground space-y-2">
                {EXPANDED_RED_FLAGS.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
