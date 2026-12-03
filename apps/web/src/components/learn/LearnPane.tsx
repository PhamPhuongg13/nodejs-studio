import { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  Cpu,
  ExternalLink,
  Lightbulb,
  NotebookText,
  Sparkles,
  Target,
} from 'lucide-react';
import type { LearnSection } from '@nodejs-studio/shared';
import { useStudioStore } from '../../store/useStudioStore.ts';
import {
  buildLessonLookup,
  flattenCurriculum,
  getAdjacentLessons,
  getModuleCompletion,
} from '../../lib/curriculumUtils.ts';
import { ImportanceBadge } from '../common/ImportanceBadge.tsx';
import { CodeBlock } from '../common/CodeBlock.tsx';
import { RichInline, RichProse } from '../common/RichProse.tsx';
import { SafeMarkdown } from '../common/SafeMarkdown.tsx';
import { DiagramViewer } from './DiagramViewer.tsx';
import { NotesBookmarkBar } from './NotesBookmarkBar.tsx';
import { BlueprintLessonView } from './BlueprintLessonView.tsx';

const markdownArticles = import.meta.glob<string>(
  '../../../../../curriculum/articles/**/*.md',
  { query: '?raw', import: 'default', eager: true },
);

function extractLearnMarkdown(markdown: string): string {
  const lines = markdown.replace(/\r\n?/g, '\n').replace(/^# .+\n/, '').split('\n');
  while (lines.length && !lines[0]?.trim()) lines.shift();
  while (/^\*\*(?:Bài\s|Nên học trước:)/i.test(lines[0] ?? '')) {
    lines.shift();
    while (lines.length && !lines[0]?.trim()) lines.shift();
  }
  let inFence = false;
  let cutAt = -1;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? '';
    if (/^\s*\x60\x60\x60/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (!inFence && /^##\s+(?:Bài Code|Bài tập|Code(?:\s|—|$)|Video(?:\s|—|$)|Quiz(?:\s|—|$)|Tài liệu video)\b/i.test(line)) {
      cutAt = i;
      break;
    }
  }

  if (cutAt < 0) return lines.join('\n').trim();

  const learn = lines.slice(0, cutAt);
  let inLaterFence = false;
  for (let i = cutAt; i < lines.length; i += 1) {
    const line = lines[i] ?? '';
    if (/^\s*\x60\x60\x60/.test(line)) {
      inLaterFence = !inLaterFence;
      continue;
    }
    if (inLaterFence || !/^##\s+/.test(line)) continue;
    const heading = line.replace(/^##\s+/, '').toLocaleLowerCase('vi');
    if (!heading.startsWith('chốt kiến thức') && !heading.startsWith('đọc thêm')) continue;
    const section = [line];
    for (let j = i + 1; j < lines.length && !/^##\s+/.test(lines[j] ?? ''); j += 1) section.push(lines[j] ?? '');
    learn.push('', ...section);
  }

  return learn.join('\n').trim();
}

function renderSectionCallout(section: LearnSection) {
  const type = section.calloutType ?? 'concept';

  if (type === 'modern-update') {
    return (
      <section
        key={section.id}
        className="my-5 rounded-lg border-l-[3px] border p-4"
        style={{
          backgroundColor: 'var(--accent-nav-subtle)',
          borderColor: 'var(--accent-nav-border)',
          borderLeftColor: 'var(--accent-nav)',
        }}
      >
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="h-4 w-4 text-[var(--accent-nav)]" />
          <span
            className="font-mono text-[10.5px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--accent-nav)' }}
          >
            MODERN NODE.JS UPDATE
          </span>
        </div>
        <h2 className="text-[17px] font-semibold text-[var(--text-primary)] mb-2">
          {section.title}
        </h2>
        <RichProse text={section.content} />
      </section>
    );
  }

  if (type === 'tip') {
    return (
      <section
        key={section.id}
        className="my-5 rounded-lg border-l-[3px] border p-4"
        style={{
          backgroundColor: 'var(--status-success-bg)',
          borderColor: 'var(--status-success-border)',
          borderLeftColor: 'var(--status-success-text)',
        }}
      >
        <div className="flex items-center gap-2 mb-2">
          <Lightbulb className="h-4 w-4 text-[var(--status-success-text)]" />
          <span
            className="font-mono text-[10.5px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--status-success-text)' }}
          >
            PRO TIP
          </span>
        </div>
        <h2 className="text-[17px] font-semibold text-[var(--text-primary)] mb-2">
          {section.title}
        </h2>
        <RichProse text={section.content} />
      </section>
    );
  }

  if (type === 'note') {
    return (
      <section
        key={section.id}
        className="my-5 rounded-lg border-l-[3px] border p-4"
        style={{
          backgroundColor: 'var(--bg-surface-subtle)',
          borderColor: 'var(--border-subtle)',
          borderLeftColor: 'var(--text-secondary)',
        }}
      >
        <div className="flex items-center gap-2 mb-2">
          <NotebookText className="h-4 w-4 text-[var(--text-secondary)]" />
          <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            NOTE
          </span>
        </div>
        <h2 className="text-[17px] font-semibold text-[var(--text-primary)] mb-2">
          {section.title}
        </h2>
        <RichProse text={section.content} />
      </section>
    );
  }

  return (
    <section key={section.id} className="my-6">
      <h2 className="text-[18px] font-semibold leading-[1.4] tracking-[-0.015em] text-[var(--text-primary)] mb-2.5">
        {section.title}
      </h2>
      <RichProse text={section.content} />
    </section>
  );
}

export function LearnPane() {
  const curriculum = useStudioStore((s) => s.curriculum);
  const progress = useStudioStore((s) => s.progress);
  const activeLessonId = useStudioStore((s) => s.activeLessonId);
  const lessonCache = useStudioStore((s) => s.lessonCache);
  const lessonStatus = useStudioStore((s) => s.lessonStatus);
  const lessonError = useStudioStore((s) => s.lessonError);
  const notesByLesson = useStudioStore((s) => s.notesByLesson);
  const selectLesson = useStudioStore((s) => s.selectLesson);
  const goToAdjacentLesson = useStudioStore((s) => s.goToAdjacentLesson);
  const toggleBookmark = useStudioStore((s) => s.toggleBookmark);

  const entries = useMemo(() => flattenCurriculum(curriculum), [curriculum]);
  const lookup = useMemo(() => buildLessonLookup(entries), [entries]);
  const { current, prev, next } = useMemo(
    () => getAdjacentLessons(entries, activeLessonId),
    [entries, activeLessonId],
  );

  const lesson = activeLessonId ? lessonCache[activeLessonId] : undefined;
  const progressMap = progress?.lessons ?? {};
  const markdownArticle = current && lesson
    ? Object.entries(markdownArticles).find(([file]) => file.endsWith(`/${current.module.dirName}/${lesson.id}.md`))?.[1]
    : undefined;

  return (
    <div
      className="h-full w-full flex flex-col min-w-0"
      style={{ backgroundColor: 'var(--bg-canvas)' }}
    >
      {/* Independent Scrollable Reading Area */}
      <div className="studio-scroll min-w-0 w-full flex-1 overflow-y-auto">
        {lessonStatus === 'loading' && (
          <div className="prose-learn mx-auto px-6 py-7 space-y-5">
            <div className="skeleton-bar h-4 w-48" />
            <div className="skeleton-bar h-8 w-4/5" />
            <div className="skeleton-bar h-4 w-full" />
            <div className="skeleton-bar h-24 w-full" />
            <div className="skeleton-bar h-40 w-full" />
          </div>
        )}

        {lessonStatus === 'error' && (
          <div className="prose-learn mx-auto px-6 py-10">
            <div
              className="rounded-lg border p-4 space-y-2"
              style={{
                backgroundColor: 'var(--status-error-bg)',
                borderColor: 'var(--status-error-border)',
                color: 'var(--status-error-text)',
              }}
            >
              <h2 className="text-[15px] font-semibold">
                Không thể tải bài học
              </h2>
              <p className="text-[13px]">{lessonError}</p>
              {current && (
                <button
                  type="button"
                  onClick={() => void selectLesson(current.lesson.id)}
                  className="rounded border px-3 py-1 text-[12px] font-medium cursor-pointer"
                  style={{ borderColor: 'currentColor' }}
                >
                  Thử lại
                </button>
              )}
            </div>
          </div>
        )}

        {lessonStatus === 'blueprint' && current && (
          <BlueprintLessonView
            lesson={current.lesson}
            module={current.module}
            lessonOrderIndex={current.lesson.order}
            moduleLessonCount={current.moduleLessonCount}
          />
        )}

        {lessonStatus === 'loaded' && lesson && current && (
          <article className="prose-learn mx-auto w-full min-w-0 px-5 py-6 sm:px-7 sm:py-7">
            {/* Breadcrumb & Importance & Bookmark */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="font-mono text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--accent-nav)' }}
                >
                  MODULE {String(current.module.number).padStart(2, '0')} /
                  LESSON {lesson.order} OF {current.moduleLessonCount}
                </span>
                <ImportanceBadge
                  importance={lesson.importance}
                  compact={false}
                  importanceReason={lesson.importanceReason}
                />
              </div>

              <button
                type="button"
                onClick={() => void toggleBookmark(lesson.id)}
                aria-pressed={Boolean(notesByLesson[lesson.id]?.bookmarked)}
                className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[12px] font-medium cursor-pointer transition-colors"
                style={{
                  backgroundColor: notesByLesson[lesson.id]?.bookmarked
                    ? 'var(--status-warning-bg)'
                    : 'var(--bg-surface-subtle)',
                  borderColor: notesByLesson[lesson.id]?.bookmarked
                    ? 'var(--status-warning-border)'
                    : 'var(--border-subtle)',
                  color: notesByLesson[lesson.id]?.bookmarked
                    ? 'var(--status-warning-text)'
                    : 'var(--text-secondary)',
                }}
              >
                <Bookmark
                  className="h-3.5 w-3.5"
                  fill={
                    notesByLesson[lesson.id]?.bookmarked
                      ? 'currentColor'
                      : 'none'
                  }
                />
                <span>
                  {notesByLesson[lesson.id]?.bookmarked ? 'Đã lưu' : 'Bookmark'}
                </span>
              </button>
            </div>

            {/* H1 Title & Description */}
            <h1 className="min-w-0 text-[26px] font-bold leading-[1.3] tracking-[-0.02em] text-[var(--text-primary)] mb-2.5">
              {lesson.title}
            </h1>
            <p className="text-[15px] leading-[1.65] text-[var(--text-secondary)] mb-4">
              {lesson.description}
            </p>

            {/* Metadata Pills: Time + Tech Versions */}
            <div className="flex flex-wrap items-center gap-2 mb-5">
              <span
                className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[12px] font-medium"
                style={{
                  backgroundColor: 'var(--bg-surface-subtle)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                <Clock className="h-3.5 w-3.5" />
                <span>~{lesson.estimatedStudyMinutes} phút</span>
              </span>

              {Object.entries(lesson.technologyVersions).map(([tech, ver]) => (
                <span
                  key={tech}
                  className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11.5px]"
                  style={{
                    backgroundColor: 'var(--bg-surface-muted)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span>{tech}</span>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {ver}
                  </span>
                </span>
              ))}
            </div>

            {/* Embedded Module Progress Card */}
            {(() => {
              const modComp = getModuleCompletion(current.module, progressMap);
              return (
                <div
                  className="rounded-lg border p-3.5 mb-6"
                  style={{
                    backgroundColor: 'var(--bg-surface-subtle)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 text-[12.5px] mb-2">
                    <span className="font-semibold text-[var(--text-primary)] truncate">
                      {current.module.title}
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-[var(--text-secondary)] shrink-0">
                      {modComp.completed}/{modComp.total} ({modComp.percent}%)
                    </span>
                  </div>
                  <div
                    className="h-1.5 w-full rounded-full overflow-hidden"
                    style={{ backgroundColor: 'var(--bg-surface-muted)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${modComp.percent}%`,
                        backgroundColor: modComp.isComplete
                          ? 'var(--status-success-text)'
                          : 'var(--accent-nav)',
                      }}
                    />
                  </div>
                </div>
              );
            })()}

            {/* Learning Objectives & Prerequisites */}
            <div
              className="rounded-lg border-l-2 border p-4 mb-6 space-y-4"
              style={{
                backgroundColor: 'var(--bg-surface-subtle)',
                borderColor: 'var(--border-subtle)',
                borderLeftColor: 'var(--accent-nav)',
              }}
            >
              <div>
                <div className="flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                  <Target className="h-3.5 w-3.5 text-[var(--accent-nav)]" />
                  <span>Mục tiêu bài học (Objectives)</span>
                </div>
                <ul className="space-y-1.5 pl-4 list-disc text-[14px] leading-[1.6] text-[var(--text-primary)]">
                  {lesson.objectives.map((obj, idx) => (
                    <li key={idx}>
                      <RichInline text={obj} />
                    </li>
                  ))}
                </ul>
              </div>

              {lesson.prerequisites.length > 0 && (
                <div
                  className="border-t pt-3"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <div className="text-[11.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                    Kiến thức tiên quyết (Prerequisites)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {lesson.prerequisites.map((prereqId) => {
                      const found = lookup.get(prereqId);
                      const prog = progressMap[prereqId];
                      const done =
                        prog?.status === 'mastered' ||
                        prog?.status === 'practiced' ||
                        prog?.status === 'studied';
                      return (
                        <button
                          key={prereqId}
                          type="button"
                          onClick={() => void selectLesson(prereqId)}
                          className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[12px] font-medium cursor-pointer hover:border-[var(--accent-nav)]"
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
            </div>

            {markdownArticle ? (
              <SafeMarkdown text={extractLearnMarkdown(markdownArticle)} />
            ) : (
            <>
            {/* Why This Matters */}
            <section
              className="rounded-lg border p-4 mb-6"
              style={{
                backgroundColor: 'var(--bg-surface-subtle)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="flex items-center gap-2 mb-2">
                <BookOpen className="h-4 w-4 text-[var(--accent-nav)]" />
                <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
                  Vì sao kiến thức này quan trọng? (Why This Matters)
                </h2>
              </div>
              <RichProse text={lesson.learnContent.whyThisMatters} />
            </section>

            {/* Structured Vietnamese Concept Sections */}
            {lesson.learnContent.sections.map((section) =>
              renderSectionCallout(section),
            )}

            {/* Under the Hood */}
            {lesson.learnContent.underTheHood && (
              <section
                className="my-6 rounded-lg border p-4"
                style={{
                  backgroundColor: 'var(--bg-surface-subtle)',
                  borderColor: 'var(--border-strong)',
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Cpu className="h-4 w-4 text-[var(--accent-nav)]" />
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-nav)]">
                    UNDER THE HOOD
                  </span>
                </div>
                <RichProse text={lesson.learnContent.underTheHood} />
              </section>
            )}

            {/* Code Examples */}
            {lesson.learnContent.codeExamples.length > 0 && (
              <section className="my-7">
                <h2 className="text-[18px] font-semibold text-[var(--text-primary)] mb-3">
                  Ví dụ minh họa (Code Examples)
                </h2>
                <div className="space-y-5">
                  {lesson.learnContent.codeExamples.map((ex) => (
                    <div key={ex.id}>
                      <CodeBlock
                        title={ex.title}
                        language={ex.language}
                        code={ex.code}
                      />
                      <RichProse
                        text={ex.explanation}
                        className="text-[14px] text-[var(--text-secondary)]"
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Visual Diagram */}
            {lesson.learnContent.diagram && (
              <DiagramViewer diagram={lesson.learnContent.diagram} />
            )}

            {/* Common Mistakes */}
            {lesson.learnContent.commonMistakes.length > 0 && (
              <section className="my-7 space-y-3.5">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-[var(--status-warning-text)]" />
                  <h2 className="text-[18px] font-semibold text-[var(--text-primary)]">
                    Lỗi thường gặp (Common Mistakes)
                  </h2>
                </div>
                <div className="space-y-4">
                  {lesson.learnContent.commonMistakes.map((mistake, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border-l-[3px] border p-4 space-y-3"
                      style={{
                        backgroundColor: 'var(--status-warning-bg)',
                        borderColor: 'var(--status-warning-border)',
                        borderLeftColor: 'var(--status-warning-text)',
                      }}
                    >
                      <h3 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                        {mistake.title}
                      </h3>
                      {(mistake.wrongCode || mistake.rightCode) && (
                        <div className="grid grid-cols-1 gap-3">
                          {mistake.wrongCode && (
                            <CodeBlock
                              headerLabel="WRONG"
                              code={mistake.wrongCode}
                            />
                          )}
                          {mistake.rightCode && (
                            <CodeBlock
                              headerLabel="RIGHT"
                              code={mistake.rightCode}
                            />
                          )}
                        </div>
                      )}
                      <RichProse text={mistake.explanation} />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Chốt kiến thức – Ghi vào vở */}
            <section
              className="my-7 rounded-lg border p-4"
              style={{
                backgroundColor: 'var(--status-success-bg)',
                borderColor: 'var(--status-success-border)',
              }}
            >
              <div className="flex items-center gap-2 mb-2.5">
                <CheckCircle2 className="h-4 w-4 text-[var(--status-success-text)]" />
                <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
                  Chốt kiến thức – Ghi vào vở
                </h2>
              </div>
              {Array.isArray(lesson.summary) ? (
                <ul className="list-disc pl-5 space-y-1.5 text-[14.5px] leading-[1.65] text-[var(--text-primary)]">
                  {lesson.summary.map((point, idx) => (
                    <li key={idx}>
                      <RichInline text={point} />
                    </li>
                  ))}
                </ul>
              ) : (
                <RichProse text={lesson.summary} />
              )}
            </section>

            {/* Selected Reading Sources */}
            <section className="my-7 space-y-3">
              <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
                Tài liệu đọc chọn lọc (Selected Reading Sources)
              </h2>
              <div className="space-y-2.5">
                {lesson.readingSources.map((src, idx) => (
                  <a
                    key={idx}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-lg border p-3.5 transition-colors hover:border-[var(--accent-nav)]"
                    style={{
                      backgroundColor: 'var(--bg-surface-subtle)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[13.5px] font-semibold text-[var(--accent-nav)]">
                            {src.title}
                          </span>
                          <span
                            className="rounded px-1.5 py-0.5 font-mono text-[10px] uppercase"
                            style={{
                              backgroundColor: 'var(--bg-surface-muted)',
                              color: 'var(--text-secondary)',
                            }}
                          >
                            {src.kind}
                          </span>
                          <span
                            className="rounded px-1.5 py-0.5 font-mono text-[10px]"
                            style={{
                              backgroundColor: 'var(--status-success-bg)',
                              color: 'var(--status-success-text)',
                            }}
                          >
                            Verified · {src.verifiedAt}
                          </span>
                        </div>
                        <p className="text-[12.5px] text-[var(--text-secondary)] mt-1">
                          {src.selectionRationale}
                        </p>
                      </div>
                      <ExternalLink className="h-4 w-4 shrink-0 text-[var(--text-muted)] mt-0.5" />
                    </div>
                  </a>
                ))}
              </div>
            </section>
            </>
            )}

            {/* Personal Notes */}
            <NotesBookmarkBar lessonId={lesson.id} />
          </article>
        )}
      </div>

      {/* Sticky Bottom Navigation */}
      <footer
        className="h-12 shrink-0 flex items-center justify-between gap-2 border-t px-4 select-none"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <button
          type="button"
          disabled={!prev}
          onClick={() => void goToAdjacentLesson('prev')}
          className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[12.5px] font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[var(--bg-hover)]"
          style={{
            borderColor: 'var(--border-strong)',
            color: 'var(--text-primary)',
          }}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Previous</span>
        </button>

        <span className="font-mono text-[12px] tabular-nums text-[var(--text-muted)]">
          {current ? `${current.globalIndex + 1} of ${entries.length}` : '—'}
        </span>

        <button
          type="button"
          disabled={!next}
          onClick={() => void goToAdjacentLesson('next')}
          className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[12.5px] font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[var(--bg-hover)]"
          style={{
            borderColor: 'var(--border-strong)',
            color: 'var(--text-primary)',
          }}
        >
          <span>Next lesson</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </footer>
    </div>
  );
}
