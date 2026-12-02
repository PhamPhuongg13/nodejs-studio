import { useMemo, useRef } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  Search,
  SearchX,
  X,
} from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore.ts';
import {
  buildLessonLookup,
  flattenCurriculum,
  getModuleCompletion,
  matchesLessonFilter,
  type RoadmapFilterImportance,
} from '../../lib/curriculumUtils.ts';
import { ImportanceBadge } from '../common/ImportanceBadge.tsx';
import { StatusIcon } from '../common/StatusIcon.tsx';

interface RoadmapSidebarProps {
  onCollapse?: () => void;
  isDrawer?: boolean;
}

const FILTER_CHIPS: Array<{
  id: RoadmapFilterImportance;
  label: string;
  title: string;
}> = [
  { id: 'ALL', label: 'All', title: 'Tất cả bài học' },
  { id: 'P0_P1', label: 'P0+P1', title: 'Focus P0+P1 quan trọng' },
  { id: 'P0', label: 'P0', title: 'P0 Must Master' },
  { id: 'P1', label: 'P1', title: 'P1 Important' },
  { id: 'P2', label: 'P2', title: 'P2 Good to Know' },
  { id: 'P3', label: 'P3', title: 'P3 Optional' },
];

export function RoadmapSidebar({
  onCollapse,
  isDrawer = false,
}: RoadmapSidebarProps) {
  const curriculum = useStudioStore((s) => s.curriculum);
  const progress = useStudioStore((s) => s.progress);
  const activeLessonId = useStudioStore((s) => s.activeLessonId);
  const selectLesson = useStudioStore((s) => s.selectLesson);
  const sidebarSearch = useStudioStore((s) => s.sidebarSearch);
  const setSidebarSearch = useStudioStore((s) => s.setSidebarSearch);
  const importanceFilter = useStudioStore((s) => s.importanceFilter);
  const setImportanceFilter = useStudioStore((s) => s.setImportanceFilter);
  const expandedModules = useStudioStore((s) => s.expandedModules);
  const toggleModuleExpanded = useStudioStore((s) => s.toggleModuleExpanded);
  const setMobileDrawerOpen = useStudioStore((s) => s.setMobileDrawerOpen);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const entries = useMemo(() => flattenCurriculum(curriculum), [curriculum]);
  const lookup = useMemo(() => buildLessonLookup(entries), [entries]);
  const progressMap = progress?.lessons ?? {};

  const stats = progress?.stats;
  const totalLessons = stats?.totalLessons ?? curriculum?.totalLessons ?? 0;
  const completedLessons = stats
    ? stats.studiedCount + stats.practicedCount + stats.masteredCount
    : 0;
  const overallPercent =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const continueEntry = useMemo(() => {
    const preferredId = progress?.lastOpenedLessonId ?? activeLessonId;
    if (preferredId && lookup.has(preferredId)) {
      return lookup.get(preferredId)!;
    }
    return entries.find((e) => e.lesson.hasContent) ?? entries[0] ?? null;
  }, [activeLessonId, entries, lookup, progress?.lastOpenedLessonId]);

  const filteredModules = useMemo(() => {
    if (!curriculum) return [];
    const hasFilter =
      sidebarSearch.trim().length > 0 || importanceFilter !== 'ALL';

    return curriculum.modules
      .map((mod) => {
        const filteredLessons = mod.lessons.filter((lesson) => {
          const entry = lookup.get(lesson.id);
          if (!entry) return false;
          return matchesLessonFilter(entry, sidebarSearch, importanceFilter);
        });
        return {
          module: mod,
          lessons: filteredLessons,
          forceExpand: hasFilter && filteredLessons.length > 0,
        };
      })
      .filter((item) => item.lessons.length > 0);
  }, [curriculum, importanceFilter, lookup, sidebarSearch]);

  function handleResetFilters() {
    setSidebarSearch('');
    setImportanceFilter('ALL');
  }

  return (
    <aside
      aria-label="Lộ trình học tập"
      className="h-full flex flex-col border-r select-none"
      style={{
        backgroundColor: 'var(--bg-sidebar)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Top Header + Progress + Continue Learning */}
      <div
        className="shrink-0 p-3 space-y-2.5 border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--text-muted)' }}
          >
            Learning Roadmap
          </span>
          {onCollapse && (
            <button
              type="button"
              onClick={onCollapse}
              aria-label={isDrawer ? 'Đóng lộ trình' : 'Thu gọn sidebar'}
              title={isDrawer ? 'Đóng lộ trình' : 'Thu gọn sidebar'}
              className="inline-flex items-center justify-center rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {isDrawer ? (
                <X className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Overall Progress Bar */}
        <div
          className="rounded-lg border p-2.5"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center justify-between text-[12px] mb-1.5">
            <span className="font-medium text-[var(--text-secondary)]">
              Tiến độ tổng thể
            </span>
            <span className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
              {completedLessons}/{totalLessons} ({overallPercent}%)
            </span>
          </div>
          <div
            className="h-1.5 w-full rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--bg-surface-muted)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${overallPercent}%`,
                backgroundColor:
                  overallPercent === 100
                    ? 'var(--status-success-text)'
                    : 'var(--accent-nav)',
              }}
            />
          </div>
        </div>

        {/* Continue Learning Jump Card */}
        {continueEntry && (
          <button
            type="button"
            onClick={() => {
              void selectLesson(continueEntry.lesson.id);
              if (isDrawer) setMobileDrawerOpen(false);
            }}
            className="w-full rounded-lg border p-2.5 text-left transition-colors cursor-pointer hover:border-[var(--accent-nav)]"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <span
                className="text-[10px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--accent-nav)' }}
              >
                Continue Learning
              </span>
              <ImportanceBadge importance={continueEntry.lesson.importance} />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-[12.5px] font-medium text-[var(--text-primary)]">
                {continueEntry.lesson.title}
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--accent-nav)]" />
            </div>
          </button>
        )}

        {/* Quick Search Input */}
        <div
          className="flex items-center gap-2 rounded-md border px-2.5 py-1.5"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-strong)',
          }}
        >
          <Search className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
          <input
            ref={searchInputRef}
            data-roadmap-search-input="true"
            type="text"
            value={sidebarSearch}
            onChange={(e) => setSidebarSearch(e.target.value)}
            placeholder="Lọc bài học..."
            className="w-full bg-transparent text-[12.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:shadow-none"
          />
          {sidebarSearch ? (
            <button
              type="button"
              onClick={() => setSidebarSearch('')}
              aria-label="Xóa từ khóa lọc"
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          ) : (
            <kbd
              className="rounded border px-1 py-0.2 font-mono text-[10px]"
              style={{
                backgroundColor: 'var(--bg-surface-muted)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              /
            </kbd>
          )}
        </div>

        {/* Importance Filter Chips */}
        <div className="flex flex-wrap items-center gap-1">
          {FILTER_CHIPS.map((chip) => {
            const active = importanceFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                title={chip.title}
                onClick={() => setImportanceFilter(chip.id)}
                aria-pressed={active}
                className="rounded border px-1.5 py-0.5 text-[10.5px] font-medium transition-colors cursor-pointer"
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
      </div>

      {/* Module Accordions List */}
      <div className="studio-scroll flex-1 overflow-y-auto p-2.5 space-y-2">
        {filteredModules.length === 0 ? (
          <div
            className="rounded-lg border p-5 text-center space-y-2.5"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <SearchX className="h-6 w-6 mx-auto text-[var(--text-muted)]" />
            <p className="text-[12.5px] text-[var(--text-secondary)]">
              Không có bài học nào khớp với bộ lọc hiện tại.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="rounded-md border px-3 py-1 text-[12px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
              style={{
                borderColor: 'var(--border-strong)',
                color: 'var(--accent-nav)',
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          filteredModules.map(({ module: mod, lessons, forceExpand }) => {
            const isExpanded = forceExpand || Boolean(expandedModules[mod.id]);
            const comp = getModuleCompletion(mod, progressMap);
            const moduleCode = `MODULE ${String(mod.number).padStart(2, '0')}`;

            return (
              <div
                key={mod.id}
                className="rounded-lg border overflow-hidden"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <button
                  type="button"
                  onClick={() => toggleModuleExpanded(mod.id)}
                  aria-expanded={isExpanded}
                  className="w-full p-2.5 text-left transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {isExpanded ? (
                        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                      )}
                      <span
                        className="font-mono text-[10.5px] font-semibold uppercase tracking-wider"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {moduleCode}
                      </span>
                      {mod.isMiniProject && (
                        <span
                          className="font-mono text-[10px] uppercase"
                          style={{ color: 'var(--accent-nav)' }}
                        >
                          · CAPSTONE
                        </span>
                      )}
                    </div>
                    <span
                      className="font-mono text-[11px] font-medium tabular-nums shrink-0"
                      style={{
                        color: comp.isComplete
                          ? 'var(--status-success-text)'
                          : 'var(--text-muted)',
                      }}
                    >
                      {comp.completed}/{comp.total}
                    </span>
                  </div>
                  <div className="pl-5 pr-1">
                    <div className="text-[12.5px] font-semibold text-[var(--text-primary)] leading-snug line-clamp-2 mb-1.5">
                      {mod.title.replace(/^Module\s+\d+:\s*/i, '')}
                    </div>
                    <div
                      className="h-[3px] w-full rounded-full overflow-hidden"
                      style={{ backgroundColor: 'var(--bg-surface-muted)' }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${comp.percent}%`,
                          backgroundColor: comp.isComplete
                            ? 'var(--status-success-text)'
                            : 'var(--accent-nav)',
                        }}
                      />
                    </div>
                  </div>
                </button>

                {isExpanded && (
                  <div
                    className="border-t p-1.5 space-y-0.5"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    {lessons.map((lesson) => {
                      const isActive = lesson.id === activeLessonId;
                      const prog = progressMap[lesson.id];
                      const status = prog?.status ?? 'not_started';

                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => {
                            void selectLesson(lesson.id);
                            if (isDrawer) setMobileDrawerOpen(false);
                          }}
                          className="w-full flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left transition-colors cursor-pointer"
                          style={{
                            backgroundColor: isActive
                              ? 'var(--bg-active-row)'
                              : 'transparent',
                            borderLeft: isActive
                              ? '2px solid var(--accent-nav)'
                              : '2px solid transparent',
                          }}
                        >
                          <div className="flex items-start gap-2 min-w-0">
                            <div className="mt-0.5">
                              <StatusIcon status={status} size={14} />
                            </div>
                            <div className="min-w-0">
                              <div
                                className={`text-[12.5px] leading-snug line-clamp-2 ${
                                  isActive ? 'font-semibold' : 'font-medium'
                                }`}
                                style={{
                                  color: lesson.hasContent
                                    ? 'var(--text-primary)'
                                    : 'var(--text-secondary)',
                                }}
                              >
                                {lesson.title}
                              </div>
                              {!lesson.hasContent && (
                                <span
                                  className="text-[10.5px] font-mono"
                                  style={{ color: 'var(--text-muted)' }}
                                >
                                  Blueprint
                                </span>
                              )}
                            </div>
                          </div>
                          <ImportanceBadge importance={lesson.importance} />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
