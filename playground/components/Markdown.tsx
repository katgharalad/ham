import React from "react";

function renderInline(text: string, keyBase: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let remaining = text;
  let i = 0;
  while (remaining.length) {
    const boldMatch = remaining.match(/^\*\*([^*]+)\*\*/);
    if (boldMatch) {
      out.push(<strong key={`${keyBase}-b-${i}`} className="text-ink-50 font-semibold">{boldMatch[1]}</strong>);
      remaining = remaining.slice(boldMatch[0].length);
      i++;
      continue;
    }
    const italicMatch = remaining.match(/^\*([^*]+)\*/);
    if (italicMatch) {
      out.push(<em key={`${keyBase}-i-${i}`}>{italicMatch[1]}</em>);
      remaining = remaining.slice(italicMatch[0].length);
      i++;
      continue;
    }
    const codeMatch = remaining.match(/^`([^`]+)`/);
    if (codeMatch) {
      out.push(
        <code key={`${keyBase}-c-${i}`} className="text-accent bg-ink-900 px-1.5 py-0.5 rounded border border-ink-800 text-[0.85em]">
          {codeMatch[1]}
        </code>,
      );
      remaining = remaining.slice(codeMatch[0].length);
      i++;
      continue;
    }
    // find next special char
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

export function Markdown({ source }: { source: string }) {
  const blocks = source.split(/\n\n+/);
  const rendered: React.ReactNode[] = [];

  blocks.forEach((block, bi) => {
    const trimmed = block.trim();
    if (!trimmed) return;

    if (trimmed.startsWith("```")) {
      const inner = trimmed.replace(/^```[a-zA-Z]*\n?/, "").replace(/```$/, "");
      rendered.push(
        <pre key={`b-${bi}`} className="bg-ink-900 border border-ink-800 rounded-md p-3 overflow-x-auto text-xs font-mono whitespace-pre">
          {inner}
        </pre>,
      );
      return;
    }

    const lines = trimmed.split("\n");
    if (lines.every(l => l.trim().startsWith("- "))) {
      rendered.push(
        <ul key={`b-${bi}`} className="list-disc list-outside ml-5 space-y-1.5 text-ink-200">
          {lines.map((l, li) => (
            <li key={`b-${bi}-l-${li}`}>{renderInline(l.trim().slice(2), `b-${bi}-l-${li}`)}</li>
          ))}
        </ul>,
      );
      return;
    }

    if (trimmed.startsWith("> ")) {
      rendered.push(
        <blockquote key={`b-${bi}`} className="border-l-2 border-accent pl-4 italic text-ink-200">
          {renderInline(trimmed.slice(2), `b-${bi}`)}
        </blockquote>,
      );
      return;
    }

    rendered.push(
      <p key={`b-${bi}`} className="text-ink-200 leading-relaxed">
        {renderInline(trimmed, `b-${bi}`)}
      </p>,
    );
  });

  return <div className="space-y-4 prose-card">{rendered}</div>;
}
