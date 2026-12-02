import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Compass,
  Layers,
} from 'lucide-react';
import type { LessonIndexItem, ModuleSummary } from '@nodejs-studio/shared';
import { useStudioStore } from '../../store/useStudioStore.ts';
import {
  buildLessonLookup,
  flattenCurriculum,
} from '../../lib/curriculumUtils.ts';
import { ImportanceBadge } from '../common/ImportanceBadge.tsx';
import { ExecutionProfileBadge } from '../common/ExecutionProfileBadge.tsx';
import { NotesBookmarkBar } from './NotesBookmarkBar.tsx';

interface BlueprintLessonViewProps {
  lesson: LessonIndexItem;
  module: ModuleSummary;
  lessonOrderIndex: number;
  moduleLessonCount: number;
}

export function BlueprintLessonView({
  lesson,
  module,
  lessonOrderIndex,
  moduleLessonCount,
}: BlueprintLessonViewProps) {
  const curriculum = useStudioStore((s) => s.curriculum);
  const progress = useStudioStore((s) => s.progress);
  const noteBookmark = useStudioStore((s) => s.notesByLesson[lesson.id]);
  const toggleBookmark = useStudioStore((s) => s.toggleBookmark);
  const selectLesson = useStudioStore((s) => s.selectLesson);

  const entries = flattenCurriculum(curriculum);
  const lookup = buildLessonLookup(entries);
  const authoredEntries = entries.filter((e) => e.lesson.hasContent);

  const isBookmarked = Boolean(noteBookmark?.bookmarked);
  const moduleCode = `MODULE ${String(module.number).padStart(2, '0')}`;

  return (
    <div className="prose-learn mx-auto min-w-0 overflow-x-hidden px-5 py-6 sm:px-7 sm:py-7">
      {/* Breadcrumb & Top Metadata */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="font-mono text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--accent-nav)' }}
          >
            {moduleCode} · LESSON {lessonOrderIndex} OF {moduleLessonCount}
          </span>
          <ImportanceBadge importance={lesson.importance} compact={false} />
          <ExecutionProfileBadge profile={lesson.executionProfile} />
        </div>

        <button
          type="button"
          onClick={() => void toggleBookmark(lesson.id)}
          aria-pressed={isBookmarked}
          className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[12px] font-medium cursor-pointer transition-colors"
          style={{
            backgroundColor: isBookmarked
              ? 'var(--status-warning-bg)'
              : 'var(--bg-surface-subtle)',
            borderColor: isBookmarked
              ? 'var(--status-warning-border)'
              : 'var(--border-subtle)',
            color: isBookmarked
              ? 'var(--status-warning-text)'
              : 'var(--text-secondary)',
          }}
        >
          <Bookmark
            className="h-3.5 w-3.5"
            fill={isBookmarked ? 'currentColor' : 'none'}
          />
          <span>{isBookmarked ? 'Đã lưu' : 'Bookmark'}</span>
        </button>
      </div>

      {/* Title & Description */}
      <h1 className="text-[26px] font-bold leading-[1.3] tracking-[-0.02em] text-[var(--text-primary)] mb-2">
        {lesson.title}
      </h1>
      <p className="text-[15px] leading-[1.65] text-[var(--text-secondary)] mb-5">
        {lesson.description}
      </p>

      <div className="flex flex-wrap items-center gap-3 text-[12.5px] text-[var(--text-muted)] mb-6">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" />
          <span>~{lesson.estimatedStudyMinutes} phút học</span>
        </span>
        <span>·</span>
        <span className="inline-flex items-center gap-1.5">
          <Layers className="h-3.5 w-3.5" />
          <span>{module.title}</span>
        </span>
      </div>

      {/* Prerequisites */}
      {lesson.prerequisites.length > 0 && (
        <div
          className="rounded-lg border-l-2 border p-4 mb-6"
          style={{
            backgroundColor: 'var(--bg-surface-subtle)',
            borderColor: 'var(--border-subtle)',
            borderLeftColor: 'var(--accent-nav)',
          }}
        >
          <h2 className="text-[13px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
            Kiến thức nền tảng (Prerequisites)
          </h2>
          <div className="flex flex-wrap gap-2">
            {lesson.prerequisites.map((prereqId) => {
              const found = lookup.get(prereqId);
              const prog = progress?.lessons[prereqId];
              const done =
                prog?.status === 'mastered' ||
                prog?.status === 'practiced' ||
                prog?.status === 'studied';
              return (
                <button
                  key={prereqId}
                  type="button"
                  onClick={() => void selectLesson(prereqId)}
                  className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[12.5px] font-medium cursor-pointer hover:border-[var(--accent-nav)]"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {done && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success-text)]" />
                  )}
                  <span>{found?.lesson.title ?? prereqId}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Blueprint Notice Card */}
      <div
        className="rounded-xl border p-5 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface-subtle)',
          borderColor: 'var(--border-strong)',
        }}
      >
        <div className="flex items-start gap-3">
          <div
            className="rounded-lg p-2 shrink-0 border"
            style={{
              backgroundColor: 'var(--accent-nav-subtle)',
              borderColor: 'var(--accent-nav-border)',
              color: 'var(--accent-nav)',
            }}
          >
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
              Bài học thuộc Lộ trình Blueprint (Sắp hoàn thiện)
            </h2>
            <p className="text-[13.5px] leading-[1.6] text-[var(--text-secondary)] mt-1">
              Chủ đề này đã được khóa vị trí trong đồ thị phụ thuộc (DAG) của{' '}
              <strong>Node.js Studio</strong> và đang chờ biên soạn đầy đủ 4
              phần (Learn tiếng Việt, Video tuyển chọn, Sandbox Code Exercises và
              Quiz đánh giá).
            </p>
          </div>
        </div>

        {authoredEntries.length > 0 && (
          <div
            className="border-t pt-4 space-y-2.5"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="text-[12px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Chuyển nhanh đến các bài học đã có nội dung đầy đủ:
            </div>
            <div className="grid grid-cols-1 min-w-0 gap-2">
              {authoredEntries.map((entry) => (
                <button
                  key={entry.lesson.id}
                  type="button"
                  onClick={() => void selectLesson(entry.lesson.id)}
                  className="w-full min-w-0 flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer hover:border-[var(--accent-nav)]"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-[var(--text-primary)] truncate">
                      {entry.lesson.title}
                    </div>
                    <div className="text-[11.5px] text-[var(--text-muted)] truncate">
                      {entry.module.title}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <ImportanceBadge importance={entry.lesson.importance} />
                    <ArrowRight className="h-4 w-4 text-[var(--accent-nav)]" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <NotesBookmarkBar lessonId={lesson.id} />
    </div>
  );
}
