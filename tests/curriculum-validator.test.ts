import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  detectPrerequisiteCycles,
  validateCurriculum,
} from '../scripts/curriculum-validator.js';

const tempDirs: string[] = [];

function createTempCurriculumDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nodejs-studio-val-'));
  tempDirs.push(dir);
  fs.mkdirSync(path.join(dir, 'modules', '00-js'), { recursive: true });
  return dir;
}

function baseLesson(overrides: Record<string, unknown> = {}) {
  return {
    id: 'l-1',
    moduleId: '00-js',
    order: 1,
    slug: 'cli-todo-app',
    title: 'Project #1: CLI Todo App',
    description: 'Build a real Node.js CLI Todo App using fs/promises.',
    objectives: ['Read and write JSON files safely'],
    prerequisites: [],
    importance: 'P1',
    importanceReason: 'Core Node.js file I/O practice',
    estimatedStudyMinutes: 25,
    learnContent: {
      whyThisMatters: 'Understanding CLI I/O prepares you for real server configs.',
      sections: [
        {
          id: 's1',
          title: 'Working with JSON state',
          content: 'Always handle ENOENT cleanly when reading initial files.',
        },
      ],
      codeExamples: [],
      commonMistakes: [
        {
          title: 'Forgetting await on fs.writeFile',
          explanation: 'Leads to race conditions on subsequent reads.',
        },
      ],
    },
    readingSources: [
      {
        title: 'Node.js FS Promises API',
        url: 'https://nodejs.org/api/fs.html#promises-api',
        kind: 'official',
        verifiedAt: '2026-12-02',
        selectionRationale: 'Official fs/promises documentation',
      },
    ],
    video: {
      videoId: 'bsDxlkx2aoU',
      url: 'https://www.youtube.com/watch?v=bsDxlkx2aoU',
      title: 'Project #1: CLI Todo App',
      instructor: 'Thapa Technical',
      publishedAt: '2025-02-01',
      duration: '17:09',
      language: 'hi',
      subtitlesAvailable: true,
      verificationLevel: 'METADATA_ONLY',
      selectionReason: 'Hands-on CLI Todo App walkthrough',
    },
    videoSelectionReason: 'Practical beginner Node CLI project',
    codeExercises: [
      {
        id: 'ex-1',
        title: 'Save tasks',
        type: 'implement',
        instructions: 'Export saveTasks function',
        entryFile: 'index.js',
        starterFiles: { 'index.js': 'export function saveTasks() {}' },
        referenceSolution: { 'index.js': 'export function saveTasks() { return true; }' },
        visibleTests: [{ id: 'v1', name: 'runs', testCode: 'assert.ok(true);' }],
        mandatoryTests: [{ id: 'm1', name: 'checks', testCode: 'assert.ok(true);' }],
        hints: ['Return true'],
        executionProfile: 'node-core',
        timeLimitMs: 3000,
        expectedBehavior: 'Saves tasks to file',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which API reads files asynchronously with Promises?',
        type: 'multiple-choice',
        options: [
          { id: 'a', text: 'fs/promises readFile' },
          { id: 'b', text: 'fs.readFileSync' },
        ],
        correctAnswer: 'a',
        explanation: 'fs/promises provides non-blocking Promise-based file operations.',
        difficulty: 'beginner',
        testedConcept: 'Async FS',
      },
    ],
    summary: ['Use fs/promises instead of sync I/O in servers.'],
    technologyVersions: { node: '24.18.0' },
    verificationStatus: 'CONTENT_REVIEWED',
    lastVerifiedAt: '2026-12-02',
    contentVersion: '1.0.0',
    ...overrides,
  };
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('Curriculum Validator', () => {
  it('passes valid curriculum including "CLI Todo App" without false placeholder match', () => {
    const dir = createTempCurriculumDir();
    fs.writeFileSync(
      path.join(dir, 'CURRICULUM_INDEX.json'),
      JSON.stringify({
        version: '1.0.0',
        generatedAt: '2026-12-02',
        modules: [
          {
            id: '00-js',
            number: 0,
            dirName: '00-js',
            title: 'Basics',
            description: 'Basics',
            isMiniProject: false,
            lessons: [
              {
                id: 'l-1',
                moduleId: '00-js',
                order: 1,
                slug: 'cli-todo-app',
                title: 'Project #1: CLI Todo App',
                description: 'Build a real CLI Todo App',
                importance: 'P1',
                prerequisites: [],
                estimatedStudyMinutes: 25,
                executionProfile: 'node-core',
                hasContent: true,
              },
            ],
          },
        ],
      }),
    );
    fs.writeFileSync(
      path.join(dir, 'modules', '00-js', 'cli-todo-app.json'),
      JSON.stringify(baseLesson()),
    );

    const report = validateCurriculum(dir);
    expect(report.valid).toBe(true);
    expect(report.errors).toEqual([]);
    expect(report.loadedLessonsCount).toBe(1);
  });

  it('detects prerequisite cycles using DFS', () => {
    const adj = new Map<string, string[]>([
      ['a', ['b']],
      ['b', ['c']],
      ['c', ['a']],
    ]);
    const cycles = detectPrerequisiteCycles(adj);
    expect(cycles.length).toBeGreaterThan(0);
    expect(cycles[0]).toEqual(['a', 'b', 'c', 'a']);
  });

  it('detects broken prerequisites, root URLs, and TODO/lorem ipsum placeholders', () => {
    const dir = createTempCurriculumDir();
    fs.writeFileSync(
      path.join(dir, 'CURRICULUM_INDEX.json'),
      JSON.stringify({
        version: '1.0.0',
        generatedAt: '2026-12-02',
        modules: [
          {
            id: '00-js',
            number: 0,
            dirName: '00-js',
            title: 'Basics',
            description: 'Basics',
            isMiniProject: false,
            lessons: [
              {
                id: 'l-1',
                moduleId: '00-js',
                order: 1,
                slug: 'cli-todo-app',
                title: 'Project #1: CLI Todo App',
                description: 'TODO fill this',
                importance: 'P1',
                prerequisites: ['non-existent-lesson'],
                estimatedStudyMinutes: 25,
                executionProfile: 'node-core',
                hasContent: true,
              },
            ],
          },
        ],
      }),
    );
    fs.writeFileSync(
      path.join(dir, 'modules', '00-js', 'cli-todo-app.json'),
      JSON.stringify(
        baseLesson({
          description: 'Lorem ipsum dolor sit amet',
          readingSources: [
            {
              title: 'Homepage',
              url: 'https://nodejs.org/',
              kind: 'official',
              verifiedAt: '2026-12-02',
              selectionRationale: 'Should fail root URL check',
            },
          ],
        }),
      ),
    );

    const report = validateCurriculum(dir);
    expect(report.valid).toBe(false);
    expect(report.errors.some((e) => e.includes('non-existent-lesson'))).toBe(true);
    expect(report.errors.some((e) => e.includes('TODO'))).toBe(true);
    expect(report.errors.some((e) => e.includes('lorem ipsum'))).toBe(true);
    expect(report.errors.some((e) => e.includes('root homepage'))).toBe(true);
  });
});
