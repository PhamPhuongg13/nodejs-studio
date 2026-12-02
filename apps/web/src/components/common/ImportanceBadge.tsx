import { useState, useRef, useEffect } from 'react';
import { HelpCircle, ShieldCheck, X } from 'lucide-react';
import type { ImportanceTag } from '@nodejs-studio/shared';

const TIER_META: Record<
  ImportanceTag,
  {
    shortLabel: string;
    fullLabel: string;
    masteryRule: string;
    bgVar: string;
    textVar: string;
    borderVar: string;
  }
> = {
  P0: {
    shortLabel: 'P0',
    fullLabel: 'P0 — MUST MASTER',
    masteryRule: 'Bắt buộc vượt qua Mandatory Tests + Quiz ≥ 90%.',
    bgVar: 'var(--tag-p0-bg)',
    textVar: 'var(--tag-p0-text)',
    borderVar: 'var(--tag-p0-border)',
  },
  P1: {
    shortLabel: 'P1',
    fullLabel: 'P1 — IMPORTANT',
    masteryRule: 'Bắt buộc vượt qua Mandatory Tests + Quiz ≥ 80%.',
    bgVar: 'var(--tag-p1-bg)',
    textVar: 'var(--tag-p1-text)',
    borderVar: 'var(--tag-p1-border)',
  },
  P2: {
    shortLabel: 'P2',
    fullLabel: 'P2 — GOOD TO KNOW',
    masteryRule: 'Hoàn thành bài thực hành (Mandatory Tests).',
    bgVar: 'var(--tag-p2-bg)',
    textVar: 'var(--tag-p2-text)',
    borderVar: 'var(--tag-p2-border)',
  },
  P3: {
    shortLabel: 'P3',
    fullLabel: 'P3 — OPTIONAL',
    masteryRule: 'Chủ đề mở rộng, không chặn tiến độ lộ trình chính.',
    bgVar: 'var(--tag-p3-bg)',
    textVar: 'var(--tag-p3-text)',
    borderVar: 'var(--tag-p3-border)',
  },
};

export function getImportanceMeta(importance: ImportanceTag) {
  return TIER_META[importance];
}

interface ImportanceBadgeProps {
  importance: ImportanceTag;
  compact?: boolean;
  importanceReason?: string;
}

export function ImportanceBadge({
  importance,
  compact = true,
  importanceReason,
}: ImportanceBadgeProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const meta = TIER_META[importance];

  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function onEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  if (!importanceReason) {
    return (
      <span
        className="inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider uppercase shrink-0"
        style={{
          backgroundColor: meta.bgVar,
          color: meta.textVar,
          borderColor: meta.borderVar,
        }}
        title={meta.fullLabel}
      >
        {compact ? meta.shortLabel : meta.fullLabel}
      </span>
    );
  }

  return (
    <div ref={containerRef} className="relative inline-flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={`Giải thích mức độ ưu tiên ${meta.fullLabel}`}
        className="inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wider uppercase cursor-pointer transition-opacity hover:opacity-90"
        style={{
          backgroundColor: meta.bgVar,
          color: meta.textVar,
          borderColor: meta.borderVar,
        }}
      >
        <span>{compact ? meta.shortLabel : meta.fullLabel}</span>
        <HelpCircle className="h-3 w-3 opacity-80" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={`Chi tiết ${meta.fullLabel}`}
          className="absolute left-0 top-full z-40 mt-2 w-80 max-w-[90vw] rounded-lg border p-3.5 text-left"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-strong)',
            boxShadow: 'var(--shadow-popover)',
          }}
        >
          <div className="flex items-start justify-between gap-2 mb-2">
            <span
              className="inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase"
              style={{
                backgroundColor: meta.bgVar,
                color: meta.textVar,
                borderColor: meta.borderVar,
              }}
            >
              {meta.fullLabel}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Đóng"
              className="rounded p-0.5 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="text-[13px] leading-[1.55] text-[var(--text-primary)] mb-2.5">
            {importanceReason}
          </p>
          <div
            className="flex items-start gap-1.5 rounded-md border px-2.5 py-2 text-[12px]"
            style={{
              backgroundColor: 'var(--bg-surface-subtle)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[var(--accent-nav)]" />
            <span>{meta.masteryRule}</span>
          </div>
        </div>
      )}
    </div>
  );
}
