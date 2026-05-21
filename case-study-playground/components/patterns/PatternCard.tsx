"use client";

import { ConfidenceBadge } from "@/components/ConfidenceBadge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ExpandedPattern } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PatternCard({
  pattern,
  active,
  onSelect,
}: {
  pattern: ExpandedPattern;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button type="button" onClick={onSelect} className="block w-full text-left">
      <Card
        className={cn(
          "h-full transition-colors hover:border-primary/30",
          active && "border-primary/50 bg-primary/5"
        )}
      >
        <CardHeader className="space-y-2 pb-2">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-sm">{pattern.name}</CardTitle>
            <ConfidenceBadge confidence={pattern.confidence} />
          </div>
          <div className="flex flex-wrap gap-1">
            <Badge variant="outline" className="text-[10px] capitalize">
              {pattern.category}
            </Badge>
            {pattern.websiteFeature && (
              <Badge variant="default" className="text-[10px]">
                Website
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-2 text-xs text-muted-foreground">
          <p>{pattern.business}</p>
          <p>
            <strong className="text-foreground">Used in:</strong>{" "}
            {pattern.usedIn.join(", ")}
          </p>
        </CardContent>
      </Card>
    </button>
  );
}
