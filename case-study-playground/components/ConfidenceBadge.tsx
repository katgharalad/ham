import { Badge } from "@/components/ui/badge";
import type { SourceConfidence } from "@/lib/types";

const LABELS: Record<SourceConfidence, string> = {
  documented: "Documented",
  inferred: "Inferred",
  "industry-pattern": "Industry Pattern",
  "fde-assumption": "FDE Assumption",
};

export function ConfidenceBadge({ confidence }: { confidence: SourceConfidence }) {
  return <Badge variant={confidence}>{LABELS[confidence]}</Badge>;
}
