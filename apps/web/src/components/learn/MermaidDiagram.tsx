import { useEffect, useId, useState } from 'react';
import { useStudioStore } from '../../store/useStudioStore.ts';
import { CodeBlock } from '../common/CodeBlock.tsx';

export function MermaidDiagram({ code }: { code: string }) {
  const theme = useStudioStore((state) => state.theme);
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setSvg(null);
    setFailed(false);
    async function render() {
      try {
        const { default: mermaid } = await import('mermaid');
        const styles = getComputedStyle(document.documentElement);
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'base',
          fontFamily: styles.getPropertyValue('--font-sans').trim(),
          themeVariables: {
            darkMode: theme === 'dark',
            background: styles.getPropertyValue('--bg-canvas').trim(),
            primaryColor: styles.getPropertyValue('--bg-surface-subtle').trim(),
            primaryBorderColor: styles.getPropertyValue('--border-subtle').trim(),
            primaryTextColor: styles.getPropertyValue('--text-primary').trim(),
            lineColor: styles.getPropertyValue('--accent-nav').trim(),
            fontFamily: styles.getPropertyValue('--font-sans').trim(),
          },
        });
        const result = await mermaid.render(`mermaid-${id}-${theme}`, code);
        if (active) setSvg(result.svg);
      } catch {
        if (active) setFailed(true);
      }
    }
    void render();
    return () => { active = false; };
  }, [code, id, theme]);

  if (failed) return <CodeBlock code={code} language="mermaid" />;
  return <figure className="m-0 min-w-0 overflow-hidden rounded-lg border" style={{ backgroundColor: 'var(--bg-surface-subtle)', borderColor: 'var(--border-subtle)' }} aria-label="Mermaid diagram">
    <figcaption className="border-b px-3.5 py-2 font-mono text-[10.5px] font-semibold tracking-wider text-[var(--text-muted)]" style={{ borderColor: 'var(--border-subtle)' }}>DIAGRAM</figcaption>
    <div className="min-w-0 p-3" style={{ backgroundColor: 'var(--bg-canvas)' }}>
      {svg ? <img className="block h-auto max-w-full" src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`} alt="Mermaid diagram" /> : <span className="text-[12px] text-[var(--text-muted)]">Đang tải sơ đồ…</span>}
    </div>
  </figure>;
}
