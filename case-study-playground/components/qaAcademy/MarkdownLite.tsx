import React from "react";

function renderInline(text: string, keyBase: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let remaining = text;
  let i = 0;
  while (remaining.length) {
    const boldMatch = remaining.match(/^\*\*([^*]+)\*\*/);
    if (boldMatch) {
      out.push(
        <strong key={`${keyBase}-b-${i}`} className="font-semibold text-foreground">
          {boldMatch[1]}
        </strong>,
      );
      remaining = remaining.slice(boldMatch[0].length);
      i++;
      continue;
    }
    const codeMatch = remaining.match(/^`([^`]+)`/);
    if (codeMatch) {
      out.push(
        <code
          key={`${keyBase}-c-${i}`}
          className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-primary"
        >
          {codeMatch[1]}
        </code>,
      );
      remaining = remaining.slice(codeMatch[0].length);
      i++;
      continue;
    }
    const next = remaining.search(/[*`]/);
    if (next === -1) {
      out.push(<React.Fragment key={`${keyBase}-t-${i}`}>{remaining}</React.Fragment>);
      break;
    }
    out.push(<React.Fragment key={`${keyBase}-t-${i}`}>{remaining.slice(0, next)}</React.Fragment>);
    remaining = remaining.slice(next);
    if (next === 0) {
      out.push(<React.Fragment key={`${keyBase}-x-${i}`}>{remaining[0]}</React.Fragment>);
      remaining = remaining.slice(1);
    }
    i++;
  }
  return out;
}

export function MarkdownLite({ source }: { source: string }) {
  const blocks = source.split(/\n\n+/);
  const rendered: React.ReactNode[] = [];

  blocks.forEach((block, bi) => {
    const trimmed = block.trim();
    if (!trimmed) return;

    if (trimmed.startsWith("```")) {
      const inner = trimmed.replace(/^```[a-zA-Z]*\n?/, "").replace(/```$/, "");
      rendered.push(
        <pre
          key={`b-${bi}`}
          className="overflow-x-auto rounded-md border border-border bg-muted p-3 font-mono text-xs whitespace-pre"
        >
          {inner}
        </pre>,
      );
      return;
    }

    const lines = trimmed.split("\n");
    if (lines.every(l => l.trim().startsWith("- "))) {
      rendered.push(
        <ul key={`b-${bi}`} className="ml-5 list-disc space-y-1.5 text-muted-foreground">
          {lines.map((l, li) => (
            <li key={`b-${bi}-l-${li}`}>{renderInline(l.trim().slice(2), `b-${bi}-l-${li}`)}</li>
          ))}
        </ul>,
      );
      return;
    }

    if (trimmed.startsWith("|")) {
      const rows = lines.filter(l => l.includes("|"));
      rendered.push(
        <div key={`b-${bi}`} className="overflow-x-auto rounded-md border border-border">
          <table className="w-full text-sm">
            <tbody>
              {rows.map((row, ri) => {
                if (row.replace(/[|\-\s]/g, "") === "") return null;
                const cells = row
                  .split("|")
                  .map(c => c.trim())
                  .filter((_, i, arr) => i > 0 && i < arr.length - 1);
                const Tag = ri === 0 ? "th" : "td";
                return (
                  <tr key={ri} className="border-b border-border">
                    {cells.map((cell, ci) => (
                      <Tag key={ci} className="px-3 py-2 text-left">
                        {renderInline(cell, `b-${bi}-r-${ri}-c-${ci}`)}
                      </Tag>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>,
      );
      return;
    }

    rendered.push(
      <p key={`b-${bi}`} className="leading-relaxed text-muted-foreground">
        {renderInline(trimmed.replace(/\n/g, " "), `b-${bi}`)}
      </p>,
    );
  });

  return <div className="space-y-4">{rendered}</div>;
}
