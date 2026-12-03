import type { ReactNode } from 'react';

function safeHref(value: string): string | null {
  try {
    const url = new URL(value, 'https://nodejs-studio.invalid');
    return url.protocol === 'https:' || url.protocol === 'http:' ? value : null;
  } catch {
    return null;
  }
}

function inline(text: string): ReactNode[] {
  const result: ReactNode[] = [];
  const token = /(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\n]+\*|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = token.exec(text))) {
    if (match.index > last) result.push(text.slice(last, match.index));
    const value = match[0];
    if (value.startsWith('`')) {
      result.push(<code key={key++} className="rounded border px-1 py-0.5 font-mono text-[0.9em]">{value.slice(1, -1)}</code>);
    } else if (value.startsWith('**')) {
      result.push(<strong key={key++}>{value.slice(2, -2)}</strong>);
    } else if (value.startsWith('*')) {
      result.push(<em key={key++}>{value.slice(1, -1)}</em>);
    } else {
      const parsed = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(value);
      const href = parsed?.[2] ? safeHref(parsed[2]) : null;
      result.push(href && parsed ? <a key={key++} href={href} target="_blank" rel="noopener noreferrer" className="underline text-[var(--accent-nav)]">{parsed[1]}</a> : parsed?.[1] ?? value);
    }
    last = match.index + value.length;
  }
  if (last < text.length) result.push(text.slice(last));
  return result;
}

export function SafeMarkdown({ text, className = '' }: { text: string; className?: string }) {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i] ?? '';
    if (!line.trim()) { i += 1; continue; }
    const fence = /^```([^`]*)$/.exec(line.trim());
    if (fence) {
      const code: string[] = [];
      i += 1;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i] ?? '')) code.push(lines[i++] ?? '');
      if (i < lines.length) i += 1;
      blocks.push(<pre key={blocks.length} className="overflow-x-auto rounded-lg border p-4 text-[13px] leading-[1.6]" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface-muted)' }}><code className="font-mono" data-language={fence[1]?.trim() || undefined}>{code.join('\n')}</code></pre>);
      continue;
    }
    const heading = /^(#{1,4})\s+(.+?)\s*#*$/.exec(line);
    if (heading) {
      const level = heading[1]?.length ?? 1;
      const className = level === 1 ? 'text-[24px] font-bold' : level === 2 ? 'text-[19px] font-semibold' : 'text-[16px] font-semibold';
      const content = inline(heading[2] ?? '');
      const key = blocks.length;
      blocks.push(level === 1 ? <h1 key={key} className={className}>{content}</h1> : level === 2 ? <h2 key={key} className={className}>{content}</h2> : level === 3 ? <h3 key={key} className={className}>{content}</h3> : <h4 key={key} className={className}>{content}</h4>);
      i += 1;
      continue;
    }
    if (/^\s*([-*_])\1\1+\s*$/.test(line)) { blocks.push(<hr key={blocks.length} />); i += 1; continue; }
    const unordered = /^\s*[-*+]\s+/.test(line);
    const ordered = /^\s*\d+[.)]\s+/.test(line);
    if (unordered || ordered) {
      const items: ReactNode[] = [];
      while (i < lines.length && (unordered ? /^\s*[-*+]\s+/.test(lines[i] ?? '') : /^\s*\d+[.)]\s+/.test(lines[i] ?? ''))) {
        items.push(<li key={items.length}>{inline((lines[i] ?? '').replace(unordered ? /^\s*[-*+]\s+/ : /^\s*\d+[.)]\s+/, ''))}</li>);
        i += 1;
      }
      blocks.push(unordered ? <ul key={blocks.length} className="list-disc space-y-1 pl-6">{items}</ul> : <ol key={blocks.length} className="list-decimal space-y-1 pl-6">{items}</ol>);
      continue;
    }
    const paragraph: string[] = [];
    while (i < lines.length && (lines[i] ?? '').trim() && !/^#{1,4}\s/.test(lines[i] ?? '') && !/^```/.test(lines[i] ?? '') && !/^\s*([-*+]\s+|\d+[.)]\s+)/.test(lines[i] ?? '')) paragraph.push(lines[i++] ?? '');
    blocks.push(<p key={blocks.length} className="m-0 leading-[1.75]">{paragraph.map((part, idx) => <span key={idx}>{idx > 0 && <br />}{inline(part)}</span>)}</p>);
  }
  return <div className={`safe-markdown space-y-4 text-[15px] text-[var(--text-primary)] ${className}`}>{blocks}</div>;
}
