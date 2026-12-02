import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, FileCheck2, Search, X } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore.ts';
import { flattenCurriculum } from '../../lib/curriculumUtils.ts';
import { ImportanceBadge } from '../common/ImportanceBadge.tsx';
import { StatusIcon } from '../common/StatusIcon.tsx';

type ModalFilter = 'ALL' | 'AUTHORED' | 'P0' | 'P1';

export function SearchCommandModal() {
  const open = useStudioStore((s) => s.searchModalOpen);
  const setOpen = useStudioStore((s) => s.setSearchModalOpen);
  const curriculum = useStudioStore((s) => s.curriculum);
  const progress = useStudioStore((s) => s.progress);
  const selectLesson = useStudioStore((s) => s.selectLesson);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ModalFilter>('ALL');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const entries = useMemo(() => flattenCurriculum(curriculum), [curriculum]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = entries.filter((entry) => {
      if (filter === 'AUTHORED' && !entry.lesson.hasContent) return false;
      if (filter === 'P0' && entry.lesson.importance !== 'P0') return false;
      if (filter === 'P1' && entry.lesson.importance !== 'P1') return false;
      if (!q) return true;
      return (
        entry.lesson.title.toLowerCase().includes(q) ||
        entry.lesson.slug.toLowerCase().includes(q) ||
        entry.module.title.toLowerCase().includes(q) ||
        entry.lesson.importance.toLowerCase().includes(q) ||
        entry.lesson.description.toLowerCase().includes(q)
      );
    });
    return filtered.slice(0, 50);
  }, [entries, filter, query]);

  useEffect(() => {
    if (open) {
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query, filter]);

  if (!open) return null;

  function handleSelect(lessonId: string) {
    setOpen(false);
    void selectLesson(lessonId, { switchToWorkspace: true });
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((idx) =>
        results.length > 0 ? Math.min(results.length - 1, idx + 1) : 0,
      );
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((idx) => Math.max(0, idx - 1));
      return;
    }
    if (e.key === 'Enter' && results[selectedIdx]) {
      e.preventDefault();
      handleSelect(results[selectedIdx].lesson.id);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm bài học"
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-black/55"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div
        className="w-full max-w-2xl rounded-xl border overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-strong)',
          boxShadow: 'var(--shadow-popover)',
        }}
        onKeyDown={handleKeyDown}
      >
        {/* Search Header */}
        <div
          className="flex items-center gap-2.5 border-b px-4 py-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <Search className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm theo tên bài, slug, module hoặc P0/P1/P2/P3..."
            className="flex-1 bg-transparent text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:shadow-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Đóng tìm kiếm"
            className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Filter Chips */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2 text-[12px]"
          style={{
            backgroundColor: 'var(--bg-surface-subtle)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'ALL', label: `All (${entries.length})` },
                { id: 'AUTHORED', label: 'Ready Content' },
                { id: 'P0', label: 'P0 Must Master' },
                { id: 'P1', label: 'P1 Important' },
              ] as const
            ).map((chip) => {
              const active = filter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setFilter(chip.id)}
                  className="whitespace-nowrap rounded-md border px-2.5 py-0.5 font-medium transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active
                      ? 'var(--accent-nav-subtle)'
                      : 'var(--bg-canvas)',
                    borderColor: active
                      ? 'var(--accent-nav)'
                      : 'var(--border-subtle)',
                    color: active
                      ? 'var(--accent-nav)'
                      : 'var(--text-secondary)',
                  }}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
          <span className="hidden sm:inline whitespace-nowrap font-mono text-[11px] text-[var(--text-muted)]">
            ↑↓ · Enter · Esc
          </span>
        </div>

        {/* Results */}
        <div className="studio-scroll max-h-[54vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-10 text-center text-[13px] text-[var(--text-muted)]">
              Không tìm thấy bài học phù hợp với &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((entry, idx) => {
              const prog = progress?.lessons[entry.lesson.id];
              const isSelected = idx === selectedIdx;
              return (
                <button
                  key={entry.lesson.id}
                  type="button"
                  onClick={() => handleSelect(entry.lesson.id)}
                  onMouseEnter={() => setSelectedIdx(idx)}
                  className="w-full flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors cursor-pointer"
                  style={{
                    backgroundColor: isSelected
                      ? 'var(--bg-active-row)'
                      : 'transparent',
                  }}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="mt-0.5">
                      <StatusIcon status={prog?.status ?? 'not_started'} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-[13.5px] font-medium text-[var(--text-primary)]">
                          {entry.lesson.title}
                        </span>
                        {entry.lesson.hasContent && (
                          <span
                            title="Bài học đã hoàn thiện 4 phần"
                            className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-medium shrink-0"
                            style={{
                              backgroundColor: 'var(--status-success-bg)',
                              color: 'var(--status-success-text)',
                            }}
                          >
                            <FileCheck2 className="h-2.5 w-2.5" />
                            Ready
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[11.5px] text-[var(--text-muted)] truncate mt-0.5">
                        <span className="truncate">{entry.module.title}</span>
                        <span>·</span>
                        <span className="font-mono">{entry.lesson.slug}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <ImportanceBadge importance={entry.lesson.importance} />
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
