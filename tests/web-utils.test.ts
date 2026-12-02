import { describe, expect, it } from 'vitest';
import {
  PanelSizesSchema,
  type CurriculumResponse,
  type LessonProgress,
} from '@nodejs-studio/shared';
import {
  buildLessonLookup,
  computeRecommendedQueue,
  computeWeakTopics,
  flattenCurriculum,
  formatDurationSeconds,
  getAdjacentLessons,
  getModuleCompletion,
  matchesLessonFilter,
} from '../apps/web/src/lib/curriculumUtils.js';

function makeFixtureCurriculum(): CurriculumResponse {
  return {
    version: '1.0.0',
    generatedAt: '2026-12-02T00:00:00Z',
    totalModules: 2,
    totalLessons: 4,
    modules: [
      {
        id: '00-js',
        number: 0,
        dirName: '00-js',
        title: 'Module 00: JS Runtime',
        description: 'JS fundamentals',
        isMiniProject: false,
        lessons: [
          {
            id: 'js-1',
            moduleId: '00-js',
            order: 1,
            slug: 'js-1',
            title: 'Execution Context',
            description: 'Call stack basics',
            importance: 'P0',
            prerequisites: [],
            estimatedStudyMinutes: 20,
            executionProfile: 'pure-js',
            hasContent: true,
          },
          {
            id: 'js-2',
            moduleId: '00-js',
            order: 2,
            slug: 'js-2',
            title: 'Event Loop & Promises',
            description: 'Microtask queue',
            importance: 'P0',
            prerequisites: ['js-1'],
            estimatedStudyMinutes: 30,
            executionProfile: 'pure-js',
            hasContent: false,
          },
        ],
      },
      {
        id: '01-node',
        number: 1,
        dirName: '01-node',
        title: 'Module 01: Node Core',
        description: 'Node runtime',
        isMiniProject: true,
        lessons: [
          {
            id: 'node-1',
            moduleId: '01-node',
            order: 1,
            slug: 'node-1',
            title: 'Buffers & Encoding',
            description: 'Binary buffers',
            importance: 'P2',
            prerequisites: ['js-1'],
            estimatedStudyMinutes: 20,
            executionProfile: 'node-core',
            hasContent: false,
          },
          {
            id: 'node-lab',
            moduleId: '01-node',
            order: 2,
            slug: 'node-lab',
            title: 'Mini-Lab: CLI Tool',
            description: 'Build CLI tool',
            importance: 'P1',
            prerequisites: ['js-1'],
            estimatedStudyMinutes: 40,
            executionProfile: 'node-core',
            hasContent: true,
          },
        ],
      },
    ],
  };
}

function makeProgress(
  lessonId: string,
  overrides: Partial<LessonProgress>,
): LessonProgress {
  return {
    lessonId,
    status: 'viewed',
    videoWatched: false,
    bestQuizScore: null,
    latestQuizScore: null,
    quizPassed: false,
    mandatoryTestsPassed: false,
    visibleTestsPassed: false,
    updatedAt: '2026-12-02T00:00:00Z',
    ...overrides,
  };
}

describe('Frontend Curriculum & Analytics Utilities', () => {
  it('flattens curriculum and resolves adjacent prev/next lessons', () => {
    const curr = makeFixtureCurriculum();
    const entries = flattenCurriculum(curr);
    expect(entries).toHaveLength(4);

    const adjFirst = getAdjacentLessons(entries, 'js-1');
    expect(adjFirst.prev).toBeNull();
    expect(adjFirst.current?.lesson.id).toBe('js-1');
    expect(adjFirst.next?.lesson.id).toBe('js-2');

    const adjMiddle = getAdjacentLessons(entries, 'node-1');
    expect(adjMiddle.prev?.lesson.id).toBe('js-2');
    expect(adjMiddle.next?.lesson.id).toBe('node-lab');
  });

  it('filters by search query and importance Focus P0+P1', () => {
    const curr = makeFixtureCurriculum();
    const entries = flattenCurriculum(curr);

    const p0p1 = entries.filter((e) => matchesLessonFilter(e, '', 'P0_P1'));
    expect(p0p1.map((e) => e.lesson.id)).toEqual(['js-1', 'js-2', 'node-lab']);

    const searchMatches = entries.filter((e) =>
      matchesLessonFilter(e, 'microtask', 'ALL'),
    );
    expect(searchMatches.map((e) => e.lesson.id)).toEqual(['js-2']);
  });

  it('computes module completion, weak topics, and DAG-ready queue', () => {
    const curr = makeFixtureCurriculum();
    const entries = flattenCurriculum(curr);
    const lookup = buildLessonLookup(entries);
    expect(lookup.get('js-2')?.module.id).toBe('00-js');

    const progressMap: Record<string, LessonProgress> = {
      'js-1': makeProgress('js-1', {
        status: 'mastered',
        mandatoryTestsPassed: true,
        bestQuizScore: 100,
        latestQuizScore: 100,
        quizPassed: true,
      }),
      'node-lab': makeProgress('node-lab', {
        status: 'practiced',
        mandatoryTestsPassed: true,
        bestQuizScore: 60,
        latestQuizScore: 60,
        quizPassed: false,
      }),
    };

    const mod0 = getModuleCompletion(curr.modules[0]!, progressMap);
    expect(mod0.completed).toBe(1);
    expect(mod0.total).toBe(2);
    expect(mod0.percent).toBe(50);

    const weak = computeWeakTopics(entries, progressMap);
    expect(weak).toHaveLength(1);
    expect(weak[0]?.entry.lesson.id).toBe('node-lab');
    expect(weak[0]?.reason).toContain('80%');

    const queue = computeRecommendedQueue(entries, progressMap);
    // node-lab hasContent: true so it comes before js-2 (hasContent: false), both have prereq js-1 mastered
    expect(queue.map((e) => e.lesson.id)).toEqual(['node-lab', 'js-2']);
  });

  it('formats durations and matches Zod PanelSizesSchema bounds', () => {
    expect(formatDurationSeconds(0)).toBe('00:00');
    expect(formatDurationSeconds(185)).toBe('03:05');

    const parsed = PanelSizesSchema.parse({
      sidebar: 18,
      learn: 36,
      workspace: 46,
    });
    expect(parsed.sidebar + parsed.learn + parsed.workspace).toBe(100);
  });
});
