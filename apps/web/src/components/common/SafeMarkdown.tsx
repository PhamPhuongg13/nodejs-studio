import type { ReactNode } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { CodeBlock } from './CodeBlock.tsx';
import { MermaidDiagram } from '../learn/MermaidDiagram.tsx';
import { parseStackSteps, StackDiagram } from '../learn/StackDiagram.tsx';

function inline(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const pattern = /(\`[^\`\n]+\`|\*\*[^*\n]+\*\*|\*[^*\n]+\*|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const value = match[0];
    if (match.index > last) parts.push(text.slice(last, match.index));
    const key = parts.length;
    if (value.startsWith('\`')) parts.push(<code key={key} className="rounded-md bg-[var(--bg-surface-muted)] px-1.5 py-0.5 font-mono text-[0.9em]">{value.slice(1, -1)}</code>);
    else if (value.startsWith('**')) parts.push(<strong key={key} className="font-semibold">{value.slice(2, -2)}</strong>);
    else if (value.startsWith('*')) parts.push(<em key={key}>{value.slice(1, -1)}</em>);
    else {
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(value);
      let safe = false;
      try { safe = ['http:', 'https:'].includes(new URL(link?.[2] ?? '', 'https://nodejs-studio.invalid').protocol); } catch { /* invalid link */ }
      parts.push(link && safe ? <a key={key} href={link[2]} target="_blank" rel="noopener noreferrer" className="text-[var(--accent-nav)] underline">{link[1]}</a> : link?.[1] ?? value);
    }
    last = match.index + value.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

const cells = (line: string) => line.trim().replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim());
const isDivider = (line: string) => /^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
const isStart = (line: string) => /^(?:\s*\`\`\`|#{1,4}\s|\s*[-*+]\s+|\s*\d+[.)]\s+|\s*>|\s*([-*_])\1\1+\s*$)/.test(line);

export function SafeMarkdown({ text, className = '' }: { text: string; className?: string }) {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let summary: ReactNode[] | null = null;
  let previousCode = false;
  let i = 0;
  const add = (node: ReactNode) => (summary ?? blocks).push(node);
  const closeSummary = () => {
    if (!summary) return;
    blocks.push(<section key={blocks.length} className="learn-summary rounded-lg border p-4" style={{ backgroundColor: 'var(--status-success-bg)', borderColor: 'var(--status-success-border)' }}>{summary}</section>);
    summary = null;
  };
  while (i < lines.length) {
    const line = lines[i] ?? '';
    if (!line.trim()) { i++; continue; }
    const fence = /^\`\`\`([^\`]*)$/.exec(line.trim());
    if (fence) {
      const language = (fence[1]?.trim().split(/\s+/)[0] || 'text').toLowerCase();
      const content: string[] = [];
      i++;
      while (i < lines.length && !/^\s*\`\`\`\s*$/.test(lines[i] ?? '')) content.push(lines[i++] ?? '');
      if (i < lines.length) i++;
      const code = content.join('\n');
      const key = blocks.length + (summary?.length ?? 0);
      if (language === 'output' || (language === 'text' && previousCode)) {
        add(<div key={key} className="overflow-hidden rounded-lg border" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="border-b px-3.5 py-2 font-mono text-[10.5px] font-semibold tracking-wider text-[var(--text-muted)]" style={{ backgroundColor: 'var(--bg-surface-subtle)', borderColor: 'var(--border-subtle)' }}>OUTPUT</div>
          <pre className="studio-scroll m-0 overflow-x-auto whitespace-pre p-3.5 font-mono text-[13px] leading-[1.6]" style={{ backgroundColor: 'var(--bg-surface-muted)' }}><code>{code}</code></pre>
        </div>);
        previousCode = false;
      } else if (language === 'stack') {
        const steps = parseStackSteps(code);
        add(steps ? <StackDiagram key={key} steps={steps} /> : <CodeBlock key={key} code={code} language="stack" />);
        previousCode = false;
      } else if (language === 'mermaid') {
        add(<MermaidDiagram key={key} code={code} />);
        previousCode = false;
      } else if (language === 'diagram') {
        add(<div key={key} className="overflow-hidden rounded-lg border" style={{ backgroundColor: 'var(--bg-surface-subtle)', borderColor: 'var(--border-subtle)' }}>
          <div className="border-b px-3.5 py-2 font-mono text-[10.5px] font-semibold tracking-wider text-[var(--text-muted)]" style={{ borderColor: 'var(--border-subtle)' }}>DIAGRAM</div>
          <pre className="studio-scroll m-0 overflow-x-auto whitespace-pre p-4 text-center font-mono text-[12.5px] leading-[1.25]"><code className="inline-block text-left">{code}</code></pre>
        </div>);
        previousCode = false;
      } else {
        add(<CodeBlock key={key} code={code} language={language} />);
        previousCode = true;
      }
      continue;
    }
    const heading = /^(#{1,4})\s+(.+?)\s*#*$/.exec(line);
    if (heading) {
      const level = heading[1]?.length ?? 1;
      const title = heading[2] ?? '';
      if (level === 2) {
        closeSummary();
        if (/^Chốt kiến thức\s*[–—-]\s*Ghi vào vở$/i.test(title)) {
          summary = [];
          add(<h2 key="summary-heading" className="mb-3 flex items-center gap-2 text-[18px] font-semibold"><CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--status-success-text)]" />{inline(title)}</h2>);
          i++; previousCode = false; continue;
        }
      }
      const content = inline(title);
      const key = blocks.length;
      const style = level === 1 ? 'text-[26px] font-bold leading-[1.3]' : level === 2 ? 'text-[20px] font-semibold leading-[1.4]' : 'text-[16px] font-semibold leading-[1.45]';
      add(level === 1 ? <h1 key={key} className={style}>{content}</h1> : level === 2 ? <h2 key={key} className={style}>{content}</h2> : level === 3 ? <h3 key={key} className={style}>{content}</h3> : <h4 key={key} className={style}>{content}</h4>);
      i++; previousCode = false; continue;
    }
    if (/^\s*([-*_])\1\1+\s*$/.test(line)) { add(<hr key={blocks.length} className="border-[var(--border-subtle)]" />); i++; previousCode = false; continue; }
    if (line.includes('|') && isDivider(lines[i + 1] ?? '')) {
      const headers = cells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && (lines[i] ?? '').trim().startsWith('|')) rows.push(cells(lines[i++] ?? ''));
      add(<div key={blocks.length} className="studio-scroll overflow-x-auto rounded-lg border" style={{ borderColor: 'var(--border-subtle)' }}>
        <table className="w-full border-collapse text-left text-[12.5px] leading-[1.55]">
          <thead style={{ backgroundColor: 'var(--bg-surface-subtle)' }}><tr>{headers.map((cell, index) => <th key={index} className="border-b px-3 py-2 font-semibold" style={{ borderColor: 'var(--border-subtle)' }}>{inline(cell)}</th>)}</tr></thead>
          <tbody>{rows.map((row, rowIndex) => <tr key={rowIndex} className="border-b last:border-b-0" style={{ borderColor: 'var(--border-subtle)' }}>{headers.map((_, cellIndex) => <td key={cellIndex} className="px-3 py-2 align-top">{inline(row[cellIndex] ?? '')}</td>)}</tr>)}</tbody>
        </table>
      </div>);
      previousCode = false; continue;
    }
    if (/^\s*>/.test(line)) {
      const quote: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i] ?? '')) quote.push((lines[i++] ?? '').replace(/^\s*>\s?/, ''));
      add(<blockquote key={blocks.length} className="m-0 rounded-r-lg border-l-[3px] p-4 leading-[1.75]" style={{ backgroundColor: 'var(--bg-surface-subtle)', borderColor: 'var(--accent-nav)', color: 'var(--text-secondary)' }}>{quote.map((part, index) => <span key={index}>{index > 0 && <br />}{inline(part)}</span>)}</blockquote>);
      previousCode = false; continue;
    }
    const unordered = /^\s*[-*+]\s+/.test(line);
    const ordered = /^\s*\d+[.)]\s+/.test(line);
    if (unordered || ordered) {
      const items: ReactNode[] = [];
      while (i < lines.length && (unordered ? /^\s*[-*+]\s+/.test(lines[i] ?? '') : /^\s*\d+[.)]\s+/.test(lines[i] ?? ''))) {
        items.push(<li key={items.length}>{inline((lines[i] ?? '').replace(unordered ? /^\s*[-*+]\s+/ : /^\s*\d+[.)]\s+/, ''))}</li>);
        i++;
      }
      add(unordered ? <ul key={blocks.length} className="list-disc space-y-2 pl-6 leading-[1.75]">{items}</ul> : <ol key={blocks.length} className="list-decimal space-y-2 pl-6 leading-[1.75]">{items}</ol>);
      previousCode = false; continue;
    }
    const paragraph: string[] = [];
    while (i < lines.length && (lines[i] ?? '').trim() && !isStart(lines[i] ?? '') && !(lines[i] ?? '').includes('|') && !isDivider(lines[i + 1] ?? '')) paragraph.push(lines[i++] ?? '');
    if (!paragraph.length) paragraph.push(lines[i++] ?? '');
    const reading = /^\*\*Đọc thêm:\*\*/.test(paragraph[0] ?? '');
    if (reading) closeSummary();
    add(<p key={blocks.length} className={reading ? 'rounded-lg border p-3.5 leading-[1.75] text-[var(--text-secondary)]' : 'm-0 leading-[1.75]'} style={reading ? { backgroundColor: 'var(--bg-surface-subtle)', borderColor: 'var(--border-subtle)' } : undefined}>{paragraph.map((part, index) => <span key={index}>{index > 0 && <br />}{inline(part)}</span>)}</p>);
    previousCode = false;
  }
  closeSummary();
  return <div className={'safe-markdown min-w-0 text-[15px] text-[var(--text-primary)] ' + className}>{blocks}</div>;
}
