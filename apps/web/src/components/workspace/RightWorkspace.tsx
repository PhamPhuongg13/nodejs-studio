import { lazy, Suspense, useMemo } from 'react';
import {
  CheckSquare,
  Code2,
  Compass,
  Maximize2,
  Minimize2,
  PanelLeftOpen,
  PlaySquare,
} from 'lucide-react';
import {
  makeDraftKey,
  useStudioStore,
  type RightTab,
} from '../../store/useStudioStore.ts';
import { flattenCurriculum } from '../../lib/curriculumUtils.ts';
import { ExecutionProfileBadge } from '../common/ExecutionProfileBadge.tsx';
import { VideoTab } from './VideoTab.tsx';
import { QuizTab } from './QuizTab.tsx';

const CodeTab = lazy(() =>
  import('./CodeTab.tsx').then((m) => ({ default: m.CodeTab })),
);

interface RightWorkspaceProps {
  showRoadmapTrigger?: boolean;
  onShowRoadmap?: () => void;
}

export function RightWorkspace({
  showRoadmapTrigger = false,
  onShowRoadmap,
}: RightWorkspaceProps) {
  const curriculum = useStudioStore((s) => s.curriculum);
  const activeLessonId = useStudioStore((s) => s.activeLessonId);
  const lessonCache = useStudioStore((s) => s.lessonCache);
  const lessonStatus = useStudioStore((s) => s.lessonStatus);
  const activeRightTab = useStudioStore((s) => s.activeRightTab);
  const setActiveRightTab = useStudioStore((s) => s.setActiveRightTab);
  const focusMode = useStudioStore((s) => s.focusMode);
  const toggleFocusMode = useStudioStore((s) => s.toggleFocusMode);
  const focusMaximize = useStudioStore((s) => s.focusMaximize);
  const setFocusMaximize = useStudioStore((s) => s.setFocusMaximize);
  const progress = useStudioStore((s) => s.progress?.lessons);
  const activeExerciseByLesson = useStudioStore(
    (s) => s.activeExerciseByLesson,
  );
  const draftSaveStatusByKey = useStudioStore((s) => s.draftSaveStatusByKey);

  const entries = useMemo(() => flattenCurriculum(curriculum), [curriculum]);
  const currentMeta = useMemo(
    () =>
      entries.find((e) => e.lesson.id === activeLessonId)?.lesson ?? null,
    [entries, activeLessonId],
  );

  const lesson = activeLessonId ? lessonCache[activeLessonId] : undefined;
  const lessonProgress = activeLessonId ? progress?.[activeLessonId] : undefined;

  const currentExerciseId =
    (lesson && activeExerciseByLesson[lesson.id]) ??
    lesson?.codeExercises[0]?.id ??
    'default';
  const draftStatus = lesson
    ? draftSaveStatusByKey[makeDraftKey(lesson.id, currentExerciseId)]
    : undefined;
  const hasDraftDot =
    draftStatus === 'dirty' ||
    draftStatus === 'saving' ||
    draftStatus === 'saved';

  const tabs: Array<{
    id: RightTab;
    label: string;
    icon: typeof PlaySquare;
    badge?: string;
    dotColor?: string;
  }> = [
    {
      id: 'video',
      label: 'Video',
      icon: PlaySquare,
      badge: lesson?.video?.duration ?? (lesson?.videoStatus === 'VIDEO_PENDING' ? 'Đang cập nhật' : undefined),
      dotColor: lessonProgress?.videoWatched
        ? 'var(--status-success-text)'
        : undefined,
    },
    {
      id: 'code',
      label: 'Code',
      icon: Code2,
      dotColor: hasDraftDot ? 'var(--accent-nav)' : undefined,
    },
    {
      id: 'quiz',
      label: 'Quiz',
      icon: CheckSquare,
      badge:
        lessonProgress?.bestQuizScore !== null &&
        lessonProgress?.bestQuizScore !== undefined
          ? `${lessonProgress.bestQuizScore}%`
          : lesson
            ? `${lesson.quiz.length}`
            : undefined,
      dotColor: lessonProgress?.quizPassed
        ? 'var(--status-success-text)'
        : undefined,
    },
  ];

  const activeProfile =
    lesson?.codeExercises.find((ex) => ex.id === currentExerciseId)
      ?.executionProfile ??
    lesson?.codeExercises[0]?.executionProfile ??
    currentMeta?.executionProfile ??
    'pure-js';

  return (
    <section
      aria-label="Workspace thực hành"
      className="h-full flex flex-col min-w-0 border-l"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Workspace Sub-header (44px) */}
      <div
        className="h-11 shrink-0 flex items-center justify-between gap-2 border-b px-3.5 select-none"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2 min-w-0">
          {showRoadmapTrigger && onShowRoadmap && (
            <button
              type="button"
              onClick={onShowRoadmap}
              className="inline-flex items-center gap-1 rounded border px-2 py-1 text-[11.5px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
              style={{
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              <PanelLeftOpen className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Roadmap</span>
            </button>
          )}
          <span
            className="h-2 w-2 rounded-full shrink-0"
            style={{ backgroundColor: 'var(--accent-run-brand)' }}
          />
          <span className="text-[13px] font-semibold text-[var(--text-primary)]">
            Workspace
          </span>
          <span className="hidden xl:inline text-[12px] text-[var(--text-muted)] truncate">
            Video, isolated code runner &amp; quiz
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {focusMode && (
            <button
              type="button"
              onClick={() =>
                setFocusMaximize(
                  focusMaximize === 'workspace' ? 'split' : 'workspace',
                )
              }
              className="hidden lg:inline-flex items-center gap-1 rounded border px-2 py-1 text-[11.5px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
              style={{
                borderColor: 'var(--border-strong)',
                color: 'var(--text-secondary)',
              }}
              title="Phóng to toàn màn hình Workspace"
            >
              {focusMaximize === 'workspace' ? (
                <span>50/50 Split</span>
              ) : (
                <span>Maximize Code</span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={toggleFocusMode}
            aria-pressed={focusMode}
            title="Chế độ tập trung Focus Mode (Phím tắt F)"
            className="hidden lg:inline-flex items-center gap-1 rounded border px-2 py-1 text-[11.5px] font-medium cursor-pointer transition-colors"
            style={{
              backgroundColor: focusMode
                ? 'var(--accent-nav-subtle)'
                : 'var(--bg-surface-subtle)',
              borderColor: focusMode
                ? 'var(--accent-nav)'
                : 'var(--border-strong)',
              color: focusMode
                ? 'var(--accent-nav)'
                : 'var(--text-primary)',
            }}
          >
            {focusMode ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
            <span>{focusMode ? 'Exit Focus' : 'Focus'}</span>
          </button>

          <ExecutionProfileBadge profile={activeProfile} />
        </div>
      </div>

      {/* Tab Bar (40px) */}
      <div
        role="tablist"
        aria-label="Tab thực hành"
        className="h-10 shrink-0 flex items-center gap-1 border-b px-3 select-none"
        style={{
          backgroundColor: 'var(--bg-surface-subtle)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {tabs.map((tab) => {
          const active = activeRightTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveRightTab(tab.id)}
              className="inline-flex items-center gap-1.5 h-full px-3 text-[13px] font-medium transition-colors cursor-pointer"
              style={{
                color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                borderBottom: active
                  ? '2px solid var(--accent-nav)'
                  : '2px solid transparent',
              }}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  className="rounded px-1.5 py-0.2 font-mono text-[10.5px] tabular-nums"
                  style={{
                    backgroundColor: 'var(--bg-surface-muted)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {tab.badge}
                </span>
              )}
              {tab.dotColor && (
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: tab.dotColor }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {lessonStatus === 'loading' && (
          <div className="p-5 space-y-4">
            <div className="skeleton-bar h-6 w-1/3" />
            <div className="skeleton-bar h-48 w-full" />
            <div className="skeleton-bar h-28 w-full" />
          </div>
        )}

        {lessonStatus === 'blueprint' && (
          <div className="h-full flex flex-col items-center justify-center p-6 text-center space-y-3">
            <div
              className="rounded-xl p-3 border"
              style={{
                backgroundColor: 'var(--bg-surface-subtle)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--accent-nav)',
              }}
            >
              <Compass className="h-6 w-6" />
            </div>
            <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">
              Workspace chưa khả dụng cho bài Blueprint
            </h3>
            <p className="max-w-sm text-[13px] leading-[1.6] text-[var(--text-secondary)]">
              Video walkthrough, bài tập code trong sandbox Node 24 và bộ câu hỏi
              Quiz sẽ hiển thị ngay khi bài học này được hoàn thiện nội dung.
            </p>
          </div>
        )}

        {lessonStatus === 'loaded' && lesson && (
          <>
            {activeRightTab === 'video' && <VideoTab lesson={lesson} />}
            {activeRightTab === 'code' && (
              <Suspense
                fallback={
                  <div className="h-full flex items-center justify-center font-mono text-[12.5px] text-[var(--text-muted)]">
                    Loading Code Editor...
                  </div>
                }
              >
                <CodeTab lesson={lesson} />
              </Suspense>
            )}
            {activeRightTab === 'quiz' && <QuizTab lesson={lesson} />}
          </>
        )}
      </div>
    </section>
  );
}
