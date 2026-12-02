import { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Bookmark,
  CheckCircle2,
  Compass,
  Download,
  FolderGit2,
  Play,
  ShieldCheck,
  Target,
  Upload,
} from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore.ts';
import {
  buildLessonLookup,
  computeRecommendedQueue,
  computeWeakTopics,
  flattenCurriculum,
  getModuleCompletion,
} from '../../lib/curriculumUtils.ts';
import { ImportanceBadge } from '../common/ImportanceBadge.tsx';
import { StatusIcon } from '../common/StatusIcon.tsx';
import { api } from '../../api/client.ts';

export function DashboardView() {
  const curriculum = useStudioStore((s) => s.curriculum);
  const progress = useStudioStore((s) => s.progress);
  const activeLessonId = useStudioStore((s) => s.activeLessonId);
  const focusP0P1 = useStudioStore((s) => s.focusP0P1);
  const toggleFocusP0P1 = useStudioStore((s) => s.toggleFocusP0P1);
  const selectLesson = useStudioStore((s) => s.selectLesson);
  const setSettingsModalOpen = useStudioStore((s) => s.setSettingsModalOpen);
  const allNotesBookmarks = useStudioStore((s) => s.allNotesBookmarks);
  const notesByLesson = useStudioStore((s) => s.notesByLesson);
  const showToast = useStudioStore((s) => s.showToast);

  const entries = useMemo(() => flattenCurriculum(curriculum), [curriculum]);
  const lookup = useMemo(() => buildLessonLookup(entries), [entries]);
  const progressMap = useMemo(() => progress?.lessons ?? {}, [progress?.lessons]);
  const stats = progress?.stats;

  const totalLessons = stats?.totalLessons ?? curriculum?.totalLessons ?? 0;
  const completedLessons = stats
    ? stats.studiedCount + stats.practicedCount + stats.masteredCount
    : 0;
  const overallPercent =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const p0Total = stats?.p0Total ?? 0;
  const p0Mastered = stats?.p0Mastered ?? 0;
  const p0Percent = p0Total > 0 ? Math.round((p0Mastered / p0Total) * 100) : 0;

  const p1Total = stats?.p1Total ?? 0;
  const p1Mastered = stats?.p1Mastered ?? 0;
  const p1Percent = p1Total > 0 ? Math.round((p1Mastered / p1Total) * 100) : 0;

  const miniLabStats = useMemo(() => {
    const labs = entries.filter(
      (e) =>
        e.module.isMiniProject ||
        e.lesson.slug.endsWith('-lab') ||
        e.lesson.title.toLowerCase().includes('mini-lab'),
    );
    const completed = labs.filter((e) => {
      const st = progressMap[e.lesson.id]?.status;
      return st === 'practiced' || st === 'mastered';
    });
    return {
      completedCount: completed.length,
      totalCount: labs.length,
      completedItems: completed,
    };
  }, [entries, progressMap]);

  const currentEntry = useMemo(() => {
    const targetId = progress?.lastOpenedLessonId ?? activeLessonId;
    if (targetId && lookup.has(targetId)) {
      return lookup.get(targetId)!;
    }
    return entries.find((e) => e.lesson.hasContent) ?? entries[0] ?? null;
  }, [activeLessonId, entries, lookup, progress?.lastOpenedLessonId]);

  const currentModComp = currentEntry
    ? getModuleCompletion(currentEntry.module, progressMap)
    : null;

  const weakTopics = useMemo(
    () => computeWeakTopics(entries, progressMap),
    [entries, progressMap],
  );

  const recommendedQueue = useMemo(
    () => computeRecommendedQueue(entries, progressMap, 6),
    [entries, progressMap],
  );

  const bookmarkedList = useMemo(() => {
    const merged = new Map<string, { lessonId: string; note: string }>();
    for (const item of allNotesBookmarks) {
      if (item.bookmarked) {
        merged.set(item.lessonId, { lessonId: item.lessonId, note: item.note });
      }
    }
    for (const [lessonId, item] of Object.entries(notesByLesson)) {
      if (item.bookmarked) {
        merged.set(lessonId, { lessonId, note: item.note });
      } else {
        merged.delete(lessonId);
      }
    }
    return Array.from(merged.values())
      .map((item) => ({
        ...item,
        entry: lookup.get(item.lessonId),
      }))
      .filter((item) => Boolean(item.entry));
  }, [allNotesBookmarks, lookup, notesByLesson]);

  async function handleQuickExport() {
    try {
      const data = await api.exportBackup();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `nodejs-studio-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      showToast({
        kind: 'success',
        message: 'Đã tải xuống file sao lưu tiến độ JSON.',
      });
    } catch {
      showToast({
        kind: 'error',
        message: 'Không thể xuất file sao lưu.',
      });
    }
  }

  return (
    <main
      className="studio-scroll flex-1 overflow-y-auto px-4 py-6 sm:px-6"
      style={{ backgroundColor: 'var(--bg-app)' }}
    >
      <div className="mx-auto max-w-[1120px] space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[var(--text-primary)]">
              Learning Dashboard
            </h1>
            <p className="text-[13.5px] text-[var(--text-secondary)]">
              Theo dõi tiến độ P0/P1 mastery, các chủ đề cần ôn tập, mini-labs
              và sao lưu dữ liệu học tập cục bộ.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleQuickExport()}
              className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[12.5px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={() => setSettingsModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[12.5px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Import JSON</span>
            </button>
          </div>
        </div>

        {/* Row 1: 4 KPI Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Overall Progress */}
          <div
            className="rounded-xl border p-4 space-y-2.5"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-center justify-between text-[12px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">
              <span>Overall Progress</span>
              <Compass className="h-4 w-4 text-[var(--accent-nav)]" />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[24px] font-bold tabular-nums text-[var(--text-primary)]">
                {overallPercent}%
              </span>
              <span className="font-mono text-[12.5px] tabular-nums text-[var(--text-secondary)]">
                {completedLessons}/{totalLessons} lessons
              </span>
            </div>
            <div
              className="h-1.5 w-full rounded-full overflow-hidden"
              style={{ backgroundColor: 'var(--bg-surface-muted)' }}
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${overallPercent}%`,
                  backgroundColor: 'var(--accent-nav)',
                }}
              />
            </div>
            <div className="text-[11.5px] text-[var(--text-muted)] font-mono tabular-nums">
              Mastered: {stats?.masteredCount ?? 0} · Practiced:{' '}
              {stats?.practicedCount ?? 0}
            </div>
          </div>

          {/* Card 2: P0 Survival Mastery */}
          <div
            className="rounded-xl border p-4 space-y-2.5"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-center justify-between text-[12px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">
              <span>P0 Survival Mastery</span>
              <ShieldCheck className="h-4 w-4 text-[var(--tag-p0-text)]" />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[24px] font-bold tabular-nums text-[var(--text-primary)]">
                {p0Percent}%
              </span>
              <span className="font-mono text-[12.5px] tabular-nums text-[var(--text-secondary)]">
                {p0Mastered}/{p0Total} P0
              </span>
            </div>
            <div
              className="h-1.5 w-full rounded-full overflow-hidden"
              style={{ backgroundColor: 'var(--bg-surface-muted)' }}
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${p0Percent}%`,
                  backgroundColor: 'var(--status-success-text)',
                }}
              />
            </div>
            <div className="text-[11.5px] text-[var(--text-muted)]">
              Chuẩn bắt buộc: Mandatory Tests + Quiz ≥ 90%
            </div>
          </div>

          {/* Card 3: P1 Production Mastery */}
          <div
            className="rounded-xl border p-4 space-y-2.5"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-center justify-between text-[12px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">
              <span>P1 Production Mastery</span>
              <Award className="h-4 w-4 text-[var(--tag-p1-text)]" />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[24px] font-bold tabular-nums text-[var(--text-primary)]">
                {p1Percent}%
              </span>
              <span className="font-mono text-[12.5px] tabular-nums text-[var(--text-secondary)]">
                {p1Mastered}/{p1Total} P1
              </span>
            </div>
            <div
              className="h-1.5 w-full rounded-full overflow-hidden"
              style={{ backgroundColor: 'var(--bg-surface-muted)' }}
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${p1Percent}%`,
                  backgroundColor: 'var(--accent-run-brand)',
                }}
              />
            </div>
            <div className="text-[11.5px] text-[var(--text-muted)]">
              Chuẩn bắt buộc: Mandatory Tests + Quiz ≥ 80%
            </div>
          </div>

          {/* Card 4: Completed Mini-Projects & Labs */}
          <div
            className="rounded-xl border p-4 space-y-2.5"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-center justify-between text-[12px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">
              <span>Mini-Projects &amp; Labs</span>
              <FolderGit2 className="h-4 w-4 text-[var(--accent-nav)]" />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[24px] font-bold tabular-nums text-[var(--text-primary)]">
                {miniLabStats.completedCount}
              </span>
              <span className="font-mono text-[12.5px] tabular-nums text-[var(--text-secondary)]">
                / {miniLabStats.totalCount} labs &amp; capstone
              </span>
            </div>
            <div
              className="h-1.5 w-full rounded-full overflow-hidden"
              style={{ backgroundColor: 'var(--bg-surface-muted)' }}
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${
                    miniLabStats.totalCount > 0
                      ? Math.round(
                          (miniLabStats.completedCount /
                            miniLabStats.totalCount) *
                            100,
                        )
                      : 0
                  }%`,
                  backgroundColor: 'var(--accent-nav)',
                }}
              />
            </div>
            <div className="text-[11.5px] text-[var(--text-muted)]">
              Gồm Mini-Labs từng module &amp; Module 20 Capstone
            </div>
          </div>
        </div>

        {/* Row 2: Continue Learning & Focus P0+P1 Banner */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {currentEntry && (
            <div
              className="lg:col-span-2 rounded-xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-nav)]">
                    CURRENT MODULE &amp; LESSON
                  </span>
                  <ImportanceBadge importance={currentEntry.lesson.importance} />
                </div>
                <h2 className="text-[17px] font-bold text-[var(--text-primary)] truncate">
                  {currentEntry.lesson.title}
                </h2>
                <p className="text-[13px] text-[var(--text-secondary)]">
                  {currentEntry.module.title}
                  {currentModComp
                    ? ` · ${currentModComp.completed}/${currentModComp.total} hoàn thành (${currentModComp.percent}%)`
                    : ''}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  void selectLesson(currentEntry.lesson.id, {
                    switchToWorkspace: true,
                  })
                }
                className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-[13px] font-semibold shrink-0 cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent-run-bg)',
                  color: 'var(--accent-run-text)',
                }}
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Continue Learning</span>
              </button>
            </div>
          )}

          {/* Focus P0+P1 Toggle Card */}
          <div
            className="rounded-xl border p-5 flex flex-col justify-between gap-3"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: focusP0P1
                ? 'var(--accent-nav)'
                : 'var(--border-subtle)',
            }}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                  Focus Mode: P0 + P1 Only
                </span>
                <Target className="h-4 w-4 text-[var(--accent-nav)]" />
              </div>
              <p className="text-[12.5px] leading-[1.55] text-[var(--text-secondary)]">
                Ẩn các chủ đề P2/P3 để tập trung toàn lực vào các kỹ năng sống
                còn của backend Node.js.
              </p>
            </div>

            <button
              type="button"
              onClick={toggleFocusP0P1}
              aria-pressed={focusP0P1}
              className="w-full rounded-md border px-3 py-2 text-[12.5px] font-semibold cursor-pointer transition-colors"
              style={{
                backgroundColor: focusP0P1
                  ? 'var(--accent-nav)'
                  : 'var(--bg-surface-subtle)',
                borderColor: focusP0P1
                  ? 'var(--accent-nav)'
                  : 'var(--border-strong)',
                color: focusP0P1 ? '#ffffff' : 'var(--text-primary)',
              }}
            >
              {focusP0P1 ? 'Đang bật Focus P0+P1 ✓' : 'Bật lọc Focus P0+P1'}
            </button>
          </div>
        </div>

        {/* Row 3: Two-Column Actionable Review */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column: Weak Topics + Recommended Review Queue */}
          <div className="space-y-5">
            {/* Weak Topics */}
            <section
              className="rounded-xl border p-5 space-y-3"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-[var(--status-warning-text)]" />
                  <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                    Weak Topics &amp; Cần ôn lại
                  </h2>
                </div>
                <span className="font-mono text-[12px] text-[var(--text-muted)]">
                  {weakTopics.length}
                </span>
              </div>

              {weakTopics.length === 0 ? (
                <div
                  className="rounded-lg border p-3.5 flex items-center gap-2.5 text-[13px]"
                  style={{
                    backgroundColor: 'var(--status-success-bg)',
                    borderColor: 'var(--status-success-border)',
                    color: 'var(--status-success-text)',
                  }}
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    Chưa có chủ đề yếu — tất cả bài P0/P1 đã thử đều đang đạt
                    chuẩn.
                  </span>
                </div>
              ) : (
                <div className="space-y-2">
                  {weakTopics.map((item) => (
                    <div
                      key={item.entry.lesson.id}
                      className="rounded-lg border p-3 flex items-center justify-between gap-3"
                      style={{
                        backgroundColor: 'var(--bg-surface-subtle)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <ImportanceBadge
                            importance={item.entry.lesson.importance}
                          />
                          <span className="text-[13px] font-semibold text-[var(--text-primary)] truncate">
                            {item.entry.lesson.title}
                          </span>
                        </div>
                        <p className="text-[12px] text-[var(--status-warning-text)] mt-1">
                          {item.reason}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void selectLesson(item.entry.lesson.id, {
                            switchToWorkspace: true,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[12px] font-medium shrink-0 cursor-pointer hover:border-[var(--accent-nav)]"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-strong)',
                          color: 'var(--accent-nav)',
                        }}
                      >
                        <span>Review</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Recommended Next Queue */}
            <section
              className="rounded-xl border p-5 space-y-3"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                Đề xuất học tiếp (Đủ điều kiện Prerequisites)
              </h2>
              <div className="space-y-2">
                {recommendedQueue.map((entry) => {
                  const st = progressMap[entry.lesson.id]?.status ?? 'not_started';
                  return (
                    <button
                      key={entry.lesson.id}
                      type="button"
                      onClick={() =>
                        void selectLesson(entry.lesson.id, {
                          switchToWorkspace: true,
                        })
                      }
                      className="w-full rounded-lg border p-3 flex items-center justify-between gap-3 text-left cursor-pointer hover:border-[var(--accent-nav)]"
                      style={{
                        backgroundColor: 'var(--bg-surface-subtle)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <StatusIcon status={st} />
                        <div className="min-w-0">
                          <div className="text-[13px] font-semibold text-[var(--text-primary)] truncate">
                            {entry.lesson.title}
                          </div>
                          <div className="text-[11.5px] text-[var(--text-muted)] truncate">
                            {entry.module.title}
                            {entry.lesson.hasContent ? ' · Ready' : ' · Blueprint'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <ImportanceBadge importance={entry.lesson.importance} />
                        <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Column: Bookmarks + Completed Mini-Projects */}
          <div className="space-y-5">
            {/* Bookmarked Lessons */}
            <section
              className="rounded-xl border p-5 space-y-3"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bookmark className="h-4 w-4 text-[var(--status-warning-text)]" />
                  <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                    Bài học đã đánh dấu (Bookmarks)
                  </h2>
                </div>
                <span className="font-mono text-[12px] text-[var(--text-muted)]">
                  {bookmarkedList.length}
                </span>
              </div>

              {bookmarkedList.length === 0 ? (
                <p className="text-[13px] text-[var(--text-muted)]">
                  Chưa có bài học nào được bookmark. Bấm nút Bookmark trong bài
                  học để lưu lại ôn tập nhanh.
                </p>
              ) : (
                <div className="space-y-2">
                  {bookmarkedList.map(({ lessonId, note, entry }) => (
                    <button
                      key={lessonId}
                      type="button"
                      onClick={() =>
                        void selectLesson(lessonId, {
                          switchToWorkspace: true,
                        })
                      }
                      className="w-full rounded-lg border p-3 flex items-center justify-between gap-3 text-left cursor-pointer hover:border-[var(--accent-nav)]"
                      style={{
                        backgroundColor: 'var(--bg-surface-subtle)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold text-[var(--text-primary)] truncate">
                          {entry!.lesson.title}
                        </div>
                        {note ? (
                          <p className="text-[12px] text-[var(--text-secondary)] truncate mt-0.5">
                            {note}
                          </p>
                        ) : (
                          <p className="text-[11.5px] text-[var(--text-muted)] truncate mt-0.5">
                            {entry!.module.title}
                          </p>
                        )}
                      </div>
                      <ImportanceBadge importance={entry!.lesson.importance} />
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* Completed Mini-Projects / Labs */}
            <section
              className="rounded-xl border p-5 space-y-3"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FolderGit2 className="h-4 w-4 text-[var(--accent-nav)]" />
                  <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                    Mini-Projects &amp; Labs đã hoàn thành
                  </h2>
                </div>
                <span className="font-mono text-[12px] text-[var(--text-muted)]">
                  {miniLabStats.completedCount}/{miniLabStats.totalCount}
                </span>
              </div>

              {miniLabStats.completedItems.length === 0 ? (
                <p className="text-[13px] text-[var(--text-muted)]">
                  Hoàn thành các bài Mini-Lab cuối module hoặc Capstone ở Module
                  20 để ghi nhận thành tích thực chiến tại đây.
                </p>
              ) : (
                <div className="space-y-2">
                  {miniLabStats.completedItems.map((entry) => (
                    <button
                      key={entry.lesson.id}
                      type="button"
                      onClick={() =>
                        void selectLesson(entry.lesson.id, {
                          switchToWorkspace: true,
                        })
                      }
                      className="w-full rounded-lg border p-3 flex items-center justify-between gap-3 text-left cursor-pointer"
                      style={{
                        backgroundColor: 'var(--status-success-bg)',
                        borderColor: 'var(--status-success-border)',
                      }}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <CheckCircle2 className="h-4 w-4 text-[var(--status-success-text)] shrink-0" />
                        <span className="text-[13px] font-semibold text-[var(--text-primary)] truncate">
                          {entry.lesson.title}
                        </span>
                      </div>
                      <ImportanceBadge importance={entry.lesson.importance} />
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
