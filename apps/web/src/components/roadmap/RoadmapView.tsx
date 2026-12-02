import { useMemo } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Circle, Compass } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore.ts';
import { getModuleCompletion } from '../../lib/curriculumUtils.ts';
import { ImportanceBadge } from '../common/ImportanceBadge.tsx';

const stages = [
  { title: 'Nền tảng JavaScript và Node.js', range: [0, 3], skills: 'Đọc được luồng thực thi, viết JavaScript bất đồng bộ và dùng các API cốt lõi của Node.js.' },
  { title: 'Xây API và lưu dữ liệu', range: [4, 9], skills: 'Tạo API Express, xử lý HTTP, kiểm tra đầu vào và lưu dữ liệu bằng SQL hoặc MongoDB.' },
  { title: 'Bảo vệ và mở rộng ứng dụng', range: [10, 12], skills: 'Xây đăng nhập, phân quyền, tích hợp thời gian thực và giảm rủi ro bảo mật.' },
  { title: 'Viết code đáng tin cậy và triển khai', range: [13, 16], skills: 'Dùng TypeScript, viết test, triển khai và đo hiệu năng của backend.' },
  { title: 'Hệ thống lớn và dự án cuối khóa', range: [17, 20], skills: 'Dùng cache, hàng đợi, kiến trúc rõ ràng và hoàn thành một nền tảng backend.' },
] as const;

export function RoadmapView() {
  const curriculum = useStudioStore((s) => s.curriculum);
  const progress = useStudioStore((s) => s.progress);
  const activeLessonId = useStudioStore((s) => s.activeLessonId);
  const selectLesson = useStudioStore((s) => s.selectLesson);
  const progressMap = progress?.lessons ?? {};
  const currentId = progress?.lastOpenedLessonId ?? activeLessonId;

  const moduleNames = useMemo(() => new Map(curriculum?.modules.map((mod) => [mod.id, mod.title] as const)), [curriculum]);
  const lessonModules = useMemo(() => new Map(curriculum?.modules.flatMap((mod) => mod.lessons.map((lesson) => [lesson.id, mod.id] as const))), [curriculum]);
  const lessonNames = useMemo(() => new Map(curriculum?.modules.flatMap((mod) => mod.lessons.map((lesson) => [lesson.id, lesson.title] as const))), [curriculum]);

  if (!curriculum) return null;

  return (
    <main className="flex-1 overflow-y-auto bg-[var(--bg-app)] text-[var(--text-primary)]">
      <div className="mx-auto max-w-6xl px-6 py-8 space-y-8">
        <header className="space-y-3">
          <div className="flex items-center gap-2 text-[var(--accent-nav)] text-sm font-semibold"><Compass className="h-4 w-4" /> Lộ trình học</div>
          <h1 className="text-3xl font-bold tracking-tight">Từ JavaScript đến Backend Engineering</h1>
          <p className="max-w-3xl text-[var(--text-secondary)]">{curriculum.totalModules} module · {curriculum.totalLessons} bài học. Đi theo thứ tự để xây nền tảng, hoặc mở bài bạn muốn tìm hiểu. “Nên học trước” là gợi ý, không khóa bài. P0 là kiến thức cốt lõi; P1 nên thành thạo trước khi đi tiếp.</p>
          <p className="text-sm text-[var(--text-secondary)]">Vị trí hiện tại: <strong className="text-[var(--text-primary)]">{curriculum.modules.flatMap((mod) => mod.lessons).find((lesson) => lesson.id === currentId)?.title ?? 'Chưa bắt đầu'}</strong></p>
        </header>

        {stages.map((stage, stageIndex) => {
          const modules = curriculum.modules.slice(stage.range[0], stage.range[1] + 1);
          const total = modules.reduce((n, mod) => n + mod.lessons.length, 0);
          const completed = modules.reduce((n, mod) => n + getModuleCompletion(mod, progressMap).completed, 0);
          return (
            <section key={stage.title} aria-labelledby={`stage-${stageIndex}`} className="space-y-4">
              <div className="flex items-start gap-4 border-b border-[var(--border-subtle)] pb-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent-nav)] text-white font-bold">{stageIndex + 1}</span>
                <div className="flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 id={`stage-${stageIndex}`} className="text-xl font-bold">{stage.title}</h2><span className="text-sm font-mono text-[var(--text-secondary)]">{completed}/{total} bài</span></div>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">Sau chặng này: {stage.skills}</p>
                </div>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                {modules.map((mod) => {
                  const completion = getModuleCompletion(mod, progressMap);
                  const dependencies = [...new Set(mod.lessons.flatMap((lesson) => lesson.prerequisites.map((id) => lessonModules.get(id)).filter((id): id is string => Boolean(id) && id !== mod.id)))];
                  const current = mod.lessons.some((lesson) => lesson.id === currentId);
                  const priorities = mod.lessons.filter((lesson) => lesson.importance === 'P0' || lesson.importance === 'P1').length;
                  return (
                    <details key={mod.id} open={current} className="group rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                      <summary className="cursor-pointer list-none focus-visible:outline-2 focus-visible:outline-[var(--accent-nav)]">
                        <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-mono text-[var(--text-muted)]">MODULE {String(mod.number).padStart(2, '0')}{current ? ' · ĐANG HỌC' : ''}</p><h3 className="mt-1 font-semibold">{mod.title}</h3></div><span className="shrink-0 text-sm font-mono text-[var(--accent-nav)]">{completion.percent}%</span></div>
                        <div className="mt-3 h-1.5 rounded-full bg-[var(--bg-surface-muted)] overflow-hidden" role="progressbar" aria-valuenow={completion.percent} aria-valuemin={0} aria-valuemax={100} aria-label={`Tiến độ ${mod.title}`}><div className="h-full bg-[var(--accent-nav)]" style={{ width: `${completion.percent}%` }} /></div>
                        <p className="mt-2 text-xs text-[var(--text-secondary)]">{completion.completed}/{completion.total} bài hoàn thành · {priorities} bài P0/P1 · Nhấn để xem bài học</p>
                        {dependencies.length > 0 && <p className="mt-1 text-xs text-[var(--text-muted)]">Nên học trước: {dependencies.map((id) => moduleNames.get(id)?.replace(/^Module \d+: /, '')).join(', ')}</p>}
                      </summary>
                      <ul className="mt-4 space-y-1 border-t border-[var(--border-subtle)] pt-3">
                        {mod.lessons.map((lesson) => {
                          const status = progressMap[lesson.id]?.status;
                          const done = status === 'studied' || status === 'practiced' || status === 'mastered';
                          return <li key={lesson.id}><button type="button" onClick={() => void selectLesson(lesson.id, { switchToWorkspace: true })} className="flex w-full items-center gap-2 rounded-md p-2 text-left text-sm hover:bg-[var(--bg-surface-subtle)] focus-visible:outline-2 focus-visible:outline-[var(--accent-nav)]"><span className="shrink-0">{done ? <CheckCircle2 className="h-4 w-4 text-[var(--accent-nav)]" /> : <Circle className="h-4 w-4 text-[var(--text-muted)]" />}</span><span className="flex-1"><span className="block">{lesson.title}</span>{lesson.prerequisites.length > 0 && <span className="block text-xs text-[var(--text-muted)]">Sau: {lesson.prerequisites.map((id) => lessonNames.get(id) ?? id).join(', ')}</span>}</span><ImportanceBadge importance={lesson.importance} /><ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" /></button></li>;
                        })}
                      </ul>
                    </details>
                  );
                })}
              </div>
            </section>
          );
        })}
        <p className="flex items-center gap-2 text-xs text-[var(--text-muted)]"><BookOpen className="h-4 w-4" /> Tiến độ được đọc từ cùng dữ liệu với Workspace và Dashboard.</p>
      </div>
    </main>
  );
}
