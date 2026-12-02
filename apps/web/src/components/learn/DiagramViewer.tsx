import { useMemo } from 'react';
import { Network } from 'lucide-react';
import type { Diagram } from '@nodejs-studio/shared';

interface DiagramViewerProps {
  diagram: Diagram;
}

function sanitizeSvgMarkup(rawSvg: string): string | null {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawSvg, 'image/svg+xml');
    const parseError = doc.querySelector('parsererror');
    const svg = doc.documentElement;
    if (parseError || svg.tagName.toLowerCase() !== 'svg') {
      return null;
    }

    const forbiddenTags = new Set([
      'script',
      'foreignobject',
      'iframe',
      'object',
      'embed',
      'style',
      'link',
      'meta',
    ]);

    const walk = (el: Element) => {
      const children = Array.from(el.children);
      for (const child of children) {
        if (forbiddenTags.has(child.tagName.toLowerCase())) {
          child.remove();
          continue;
        }
        for (const attr of Array.from(child.attributes)) {
          const name = attr.name.toLowerCase();
          const val = attr.value.trim().toLowerCase();
          if (
            name.startsWith('on') ||
            ((name === 'href' || name === 'xlink:href') &&
              (val.startsWith('javascript:') || val.startsWith('data:')))
          ) {
            child.removeAttribute(attr.name);
          }
        }
        walk(child);
      }
    };

    for (const attr of Array.from(svg.attributes)) {
      if (attr.name.toLowerCase().startsWith('on')) {
        svg.removeAttribute(attr.name);
      }
    }
    walk(svg);
    svg.setAttribute('style', 'max-width: 100%; height: auto; display: block;');
    return svg.outerHTML;
  } catch {
    return null;
  }
}

export function DiagramViewer({ diagram }: DiagramViewerProps) {
  const safeSvg = useMemo(() => {
    if (diagram.kind !== 'svg') return null;
    return sanitizeSvgMarkup(diagram.content);
  }, [diagram.content, diagram.kind]);

  return (
    <section
      className="my-6 rounded-lg border overflow-hidden"
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor: 'var(--bg-surface-subtle)',
      }}
    >
      <div
        className="flex items-center justify-between gap-2 border-b px-4 py-2.5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-2">
          <Network className="h-4 w-4 text-[var(--accent-nav)]" />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            VISUAL DIAGRAM
          </span>
          <span className="text-[var(--border-strong)]">·</span>
          <span className="text-[13px] font-semibold text-[var(--text-primary)]">
            {diagram.title}
          </span>
        </div>
        <span
          className="rounded px-1.5 py-0.5 font-mono text-[10.5px] uppercase"
          style={{
            backgroundColor: 'var(--bg-surface-muted)',
            color: 'var(--text-secondary)',
          }}
        >
          {diagram.kind}
        </span>
      </div>

      <div
        className="p-4"
        style={{ backgroundColor: 'var(--bg-canvas)' }}
      >
        {diagram.kind === 'svg' && safeSvg ? (
          <div
            className="w-full overflow-x-auto flex justify-center rounded-md p-2"
            style={{ backgroundColor: 'var(--bg-surface-subtle)' }}
            dangerouslySetInnerHTML={{ __html: safeSvg }}
          />
        ) : (
          <pre
            className="studio-scroll overflow-x-auto rounded-md border p-3.5 font-mono text-[12.5px] leading-[1.55] m-0"
            style={{
              backgroundColor: 'var(--bg-surface-subtle)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <code>{diagram.content}</code>
          </pre>
        )}

        {diagram.caption && (
          <p className="mt-2.5 text-[12.5px] text-[var(--text-secondary)]">
            {diagram.caption}
          </p>
        )}
      </div>
    </section>
  );
}
