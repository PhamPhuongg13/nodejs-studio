type StackStep = {
  action: 'push' | 'pop';
  label: string;
  frames: string[]; // Bottom frame first; the last frame is the active top.
  note?: string;
};

export function StackDiagram({ steps }: { steps: StackStep[] }) {
  return (
    <figure className="m-0 min-w-0 overflow-hidden rounded-lg border font-[family-name:var(--font-sans)]" style={{ backgroundColor: 'var(--bg-surface-subtle)', borderColor: 'var(--border-subtle)' }} aria-label="Call Stack: các bước push và pop theo quy tắc LIFO">
      <figcaption className="border-b px-3.5 py-2 font-mono text-[10.5px] font-semibold tracking-wider text-[var(--text-muted)]" style={{ borderColor: 'var(--border-subtle)' }}>CALL STACK · LIFO</figcaption>
      <ol className="m-0 grid list-none gap-2.5 p-3 sm:grid-cols-2">
        {steps.map((step, index) => (
          <li key={index} className="min-w-0 rounded-md border p-3" style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}>
            <div className="mb-2 flex min-w-0 items-start gap-2 text-[12px] leading-5">
              <span className="shrink-0 font-mono font-semibold text-[var(--accent-nav)]">{index + 1}.</span>
              <span className="min-w-0 break-words font-semibold text-[var(--text-primary)]">{step.label}</span>
            </div>
            <div className="mb-2 flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-wide text-[var(--accent-nav)]">
              <span className="rounded border px-1.5 py-0.5" style={{ borderColor: 'var(--border-subtle)' }}>{step.action}</span>
              {step.frames.length > 0 && <span>↑ đỉnh stack</span>}
            </div>
            <div className="flex min-h-12 flex-col gap-1">
              {step.frames.length ? [...step.frames].reverse().map((frame, frameIndex) => (
                <div key={frameIndex} className="min-w-0 break-all rounded border px-2 py-1.5 font-[family-name:var(--font-mono)] text-[11px] leading-4 text-[var(--text-primary)]" style={{ backgroundColor: frameIndex === 0 ? 'var(--bg-surface-subtle)' : 'var(--bg-canvas)', borderColor: frameIndex === 0 ? 'var(--accent-nav)' : 'var(--border-subtle)' }}>{frame}</div>
              )) : <div className="rounded border border-dashed px-2 py-2 text-center font-mono text-[11px] text-[var(--text-muted)]" style={{ borderColor: 'var(--border-subtle)' }}>Stack trống</div>}
            </div>
            {step.note && <p className="mb-0 mt-2 break-words text-[11px] leading-4 text-[var(--text-secondary)]">{step.note}</p>}
          </li>
        ))}
      </ol>
    </figure>
  );
}

export function parseStackSteps(code: string): StackStep[] | null {
  try {
    const value: unknown = JSON.parse(code);
    if (!Array.isArray(value) || !value.length) return null;
    return value.every((step) => step && typeof step === 'object'
      && (step.action === 'push' || step.action === 'pop')
      && typeof step.label === 'string'
      && Array.isArray(step.frames)
      && step.frames.every((frame: unknown) => typeof frame === 'string')
      && (step.note === undefined || typeof step.note === 'string')) ? value as StackStep[] : null;
  } catch {
    return null;
  }
}
