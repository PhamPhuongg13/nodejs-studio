import {
  getRequiredQuizScore,
  type CurriculumResponse,
  type ImportanceTag,
  type LessonIndexItem,
  type LessonProgress,
  type ModuleSummary,
} from '@nodejs-studio/shared';

export interface FlattenedLessonEntry {
  lesson: LessonIndexItem;
  module: ModuleSummary;
  globalIndex: number;
  moduleLessonCount: number;
}

export type RoadmapFilterImportance = 'ALL' | 'P0_P1' | ImportanceTag;

export function flattenCurriculum(
  curriculum: CurriculumResponse | null,
): FlattenedLessonEntry[] {
  if (!curriculum) return [];
  const entries: FlattenedLessonEntry[] = [];
  let globalIndex = 0;
  for (const mod of curriculum.modules) {
    for (const lesson of mod.lessons) {
      entries.push({
        lesson,
        module: mod,
        globalIndex,
        moduleLessonCount: mod.lessons.length,
      });
      globalIndex++;
    }
  }
  return entries;
}

export function buildLessonLookup(
  entries: FlattenedLessonEntry[],
): Map<string, FlattenedLessonEntry> {
  const map = new Map<string, FlattenedLessonEntry>();
  for (const entry of entries) {
    map.set(entry.lesson.id, entry);
    map.set(entry.lesson.slug, entry);
  }
  return map;
}

export function matchesLessonFilter(
  entry: FlattenedLessonEntry,
  searchQuery: string,
  importanceFilter: RoadmapFilterImportance,
): boolean {
  const { lesson, module } = entry;
  if (importanceFilter === 'P0_P1') {
    if (lesson.importance !== 'P0' && lesson.importance !== 'P1') return false;
  } else if (importanceFilter !== 'ALL') {
    if (lesson.importance !== importanceFilter) return false;
  }

  const q = searchQuery.trim().toLowerCase();
  if (!q) return true;

  return (
    lesson.title.toLowerCase().includes(q) ||
    lesson.slug.toLowerCase().includes(q) ||
    lesson.description.toLowerCase().includes(q) ||
    module.title.toLowerCase().includes(q) ||
    lesson.importance.toLowerCase().includes(q) ||
    lesson.executionProfile.toLowerCase().includes(q)
  );
}

export function getAdjacentLessons(
  entries: FlattenedLessonEntry[],
  activeLessonId: string | null,
): {
  current: FlattenedLessonEntry | null;
  prev: FlattenedLessonEntry | null;
  next: FlattenedLessonEntry | null;
} {
  if (!activeLessonId || entries.length === 0) {
    return { current: entries[0] ?? null, prev: null, next: entries[1] ?? null };
  }
  const idx = entries.findIndex(
    (e) => e.lesson.id === activeLessonId || e.lesson.slug === activeLessonId,
  );
  if (idx === -1) {
    return { current: null, prev: null, next: null };
  }
  return {
    current: entries[idx] ?? null,
    prev: idx > 0 ? (entries[idx - 1] ?? null) : null,
    next: idx < entries.length - 1 ? (entries[idx + 1] ?? null) : null,
  };
}

export function getModuleCompletion(
  mod: ModuleSummary,
  progressMap: Record<string, LessonProgress>,
): {
  completed: number;
  total: number;
  percent: number;
  isComplete: boolean;
} {
  const total = mod.lessons.length;
  if (total === 0) {
    return { completed: 0, total: 0, percent: 0, isComplete: false };
  }
  let completed = 0;
  for (const lesson of mod.lessons) {
    const p = progressMap[lesson.id];
    if (
      p &&
      (p.status === 'studied' ||
        p.status === 'practiced' ||
        p.status === 'mastered')
    ) {
      completed++;
    }
  }
  const percent = Math.round((completed / total) * 100);
  return {
    completed,
    total,
    percent,
    isComplete: completed === total,
  };
}

export interface WeakTopicItem {
  entry: FlattenedLessonEntry;
  progress: LessonProgress;
  reason: string;
}

export function computeWeakTopics(
  entries: FlattenedLessonEntry[],
  progressMap: Record<string, LessonProgress>,
): WeakTopicItem[] {
  const items: WeakTopicItem[] = [];
  for (const entry of entries) {
    const p = progressMap[entry.lesson.id];
    if (!p) continue;
    const reqScore = getRequiredQuizScore(entry.lesson.importance);

    if (
      p.latestQuizScore !== null &&
      reqScore !== null &&
      p.latestQuizScore < reqScore
    ) {
      items.push({
        entry,
        progress: p,
        reason: `Quiz ${p.latestQuizScore}% (cần ≥ ${reqScore}% cho ${entry.lesson.importance})`,
      });
      continue;
    }

    if (p.latestQuizScore !== null && !p.quizPassed) {
      items.push({
        entry,
        progress: p,
        reason: `Chưa đạt Quiz (${p.latestQuizScore}%)`,
      });
      continue;
    }

    if (
      (entry.lesson.importance === 'P0' || entry.lesson.importance === 'P1') &&
      p.status !== 'not_started' &&
      p.status !== 'mastered' &&
      (!p.mandatoryTestsPassed || !p.quizPassed)
    ) {
      const missing: string[] = [];
      if (!p.mandatoryTestsPassed) missing.push('chưa pass mandatory tests');
      if (!p.quizPassed) missing.push(`chưa đạt quiz ≥ ${reqScore}%`);
      items.push({
        entry,
        progress: p,
        reason: `${entry.lesson.importance} đang học dở: ${missing.join(', ')}`,
      });
    }
  }
  return items;
}

export function computeRecommendedQueue(
  entries: FlattenedLessonEntry[],
  progressMap: Record<string, LessonProgress>,
  limit = 6,
): FlattenedLessonEntry[] {
  const ready: FlattenedLessonEntry[] = [];
  for (const entry of entries) {
    const p = progressMap[entry.lesson.id];
    if (p?.status === 'mastered') continue;
    if (entry.lesson.importance !== 'P0' && entry.lesson.importance !== 'P1') {
      continue;
    }

    const prereqsMet = entry.lesson.prerequisites.every((pid) => {
      const pp = progressMap[pid];
      return (
        pp &&
        (pp.status === 'studied' ||
          pp.status === 'practiced' ||
          pp.status === 'mastered')
      );
    });

    if (prereqsMet) {
      ready.push(entry);
    }
  }

  // Prioritize authored lessons first so learners can immediately run code & quiz
  ready.sort((a, b) => {
    if (a.lesson.hasContent !== b.lesson.hasContent) {
      return a.lesson.hasContent ? -1 : 1;
    }
    if (a.lesson.importance !== b.lesson.importance) {
      return a.lesson.importance === 'P0' ? -1 : 1;
    }
    return a.globalIndex - b.globalIndex;
  });

  return ready.slice(0, limit);
}

export function formatDurationSeconds(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
