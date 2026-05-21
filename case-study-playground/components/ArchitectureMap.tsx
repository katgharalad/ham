"use client";

import { ARCHITECTURE_NODES } from "@/data/architectureNodes";
import { ConfidenceBadge } from "@/components/ConfidenceBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";

export function ArchitectureMap() {
  const [nodeId, setNodeId] = useState(ARCHITECTURE_NODES[0].id);
  const node = ARCHITECTURE_NODES.find((n) => n.id === nodeId) ?? ARCHITECTURE_NODES[0];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <p className="text-sm text-muted-foreground">
        Click a node to explore function, implementation choices, and FDE discovery questions. Technologies listed are
        <strong className="text-foreground"> possible industry choices</strong>, not confirmed Hamming internals.
      </p>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader><CardTitle className="text-sm">Platform map</CardTitle></CardHeader>
          <CardContent className="space-y-1 max-h-[480px] overflow-y-auto">
            {ARCHITECTURE_NODES.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => setNodeId(n.id)}
                className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs ${nodeId === n.id ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"}`}
              >
                <span className="font-mono text-[10px] text-muted-foreground">L{n.layer}</span>
                {n.name}
              </button>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle>{node.name}</CardTitle>
            <ConfidenceBadge confidence={node.confidence} />
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p><strong className="text-foreground">Beginner:</strong> {node.beginnerExplanation}</p>
            <p><strong className="text-foreground">Technical:</strong> {node.technicalFunction}</p>
            <div>
              <p className="font-medium text-foreground mb-1">Implementation choices</p>
              <ul className="list-disc pl-4">{node.implementationChoices.map((c) => <li key={c}>{c}</li>)}</ul>
            </div>
            <div>
              <p className="font-medium text-foreground mb-1">Possible technologies</p>
              <p>{node.possibleTechnologies.join(" · ")}</p>
            </div>
            <div>
              <p className="font-medium text-foreground mb-1">Data stored / passed</p>
              <p>{node.dataStored.join(" · ")}</p>
            </div>
            <div>
              <p className="font-medium text-foreground mb-1">Common bugs</p>
              <p>{node.commonBugs.join(" · ")}</p>
            </div>
            <p className="rounded-md border border-primary/20 bg-primary/5 p-3 italic">
              <strong className="text-foreground not-italic">FDE question:</strong> {node.fdeQuestion}
            </p>
            {node.connections.length > 0 && (
              <p className="text-xs">Connects to: {node.connections.join(", ")}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
