import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Server } from 'node:http';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp, type AppInstance } from '../apps/server/src/app.js';
import { resolveRepoRoot } from '../apps/server/src/config.js';

const tempDirs: string[] = [];
const cleanups: Array<() => Promise<void> | void> = [];

function createFixtureCurriculum(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nodejs-studio-curr-'));
  tempDirs.push(dir);
  const modDir = path.join(dir, 'modules', '00-js-backend');
  fs.mkdirSync(modDir, { recursive: true });

  const index = {
    version: '1.0.0',
    generatedAt: '2026-12-02T00:00:00Z',
    modules: [
      {
        id: '00-js-backend',
        number: 0,
        dirName: '00-js-backend',
        title: 'JS Runtime & Async',
        description: 'Core JS backend concepts',
        isMiniProject: false,
        lessons: [
          {
            id: 'lesson-p0',
            moduleId: '00-js-backend',
            order: 1,
            slug: 'event-loop-p0',
            title: 'Event Loop & Microtasks',
            description: 'Understand microtasks vs macrotasks',
            importance: 'P0',
            prerequisites: [],
            estimatedStudyMinutes: 20,
            executionProfile: 'pure-js',
            hasContent: true,
          },
          {
            id: 'lesson-p1',
            moduleId: '00-js-backend',
            order: 2,
            slug: 'async-errors-p1',
            title: 'Async Error Handling',
            description: 'Handle rejections safely',
            importance: 'P1',
            prerequisites: ['lesson-p0'],
            estimatedStudyMinutes: 15,
            executionProfile: 'pure-js',
            hasContent: true,
          },
        ],
      },
    ],
  };

  fs.writeFileSync(
    path.join(dir, 'CURRICULUM_INDEX.json'),
    JSON.stringify(index, null, 2),
  );

  const makeLesson = (
    id: string,
    slug: string,
    order: number,
    importance: 'P0' | 'P1',
    prerequisites: string[],
    quizCount: number,
  ) => ({
    id,
    moduleId: '00-js-backend',
    order,
    slug,
    title: `Lesson ${id}`,
    description: 'Detailed Vietnamese description',
    objectives: ['Understand runtime flow'],
    prerequisites,
    importance,
    importanceReason: 'Core backend survival skill',
    estimatedStudyMinutes: 20,
    learnContent: {
      whyThisMatters: 'Prevents production event loop stalls.',
      sections: [
        {
          id: 'sec-1',
          title: 'Core Mental Model',
          content: 'Microtask queue drains before next macrotask.',
        },
      ],
      codeExamples: [
        {
          id: 'ex-1',
          title: 'Microtask order',
          language: 'javascript',
          code: 'Promise.resolve().then(() => console.log("micro"));',
          explanation: 'Microtask runs after current call stack.',
        },
      ],
      commonMistakes: [
        {
          title: 'Blocking Event Loop',
          explanation: 'Avoid synchronous heavy loops on main thread.',
        },
      ],
    },
    readingSources: [
      {
        title: 'Node.js Event Loop Guide',
        url: 'https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick',
        kind: 'official',
        verifiedAt: '2026-12-02',
        selectionRationale: 'Official Node.js documentation on event loop phases',
      },
    ],
    video: {
      videoId: 'QOfROjXytok',
      url: 'https://www.youtube.com/watch?v=QOfROjXytok',
      title: 'How Node.js Works',
      instructor: 'Thapa Technical',
      publishedAt: '2025-01-01',
      duration: '8:43',
      language: 'hi',
      subtitlesAvailable: true,
      verificationLevel: 'METADATA_ONLY',
      selectionReason: 'Clear V8 and Event Loop explanation',
    },
    videoSelectionReason: 'Clear visual explanation of V8 + libuv',
    codeExercises: [
      {
        id: 'ex-main',
        title: 'Sum async',
        type: 'implement',
        instructions: 'Export async function add(a, b)',
        entryFile: 'index.js',
        starterFiles: { 'index.js': 'export async function add(a, b) { return 0; }' },
        referenceSolution: { 'index.js': 'export async function add(a, b) { return a + b; }' },
        visibleTests: [
          {
            id: 'v1',
            name: 'adds 2 + 3',
            testCode: 'const m = await importEntry(); assert.equal(await m.add(2, 3), 5);',
          },
        ],
        mandatoryTests: [
          {
            id: 'm1',
            name: 'adds negative numbers',
            testCode: 'const m = await importEntry(); assert.equal(await m.add(-4, 10), 6);',
          },
        ],
        hints: ['Use a + b'],
        executionProfile: 'pure-js',
        timeLimitMs: 3000,
        expectedBehavior: 'Returns sum asynchronously',
      },
    ],
    quiz: Array.from({ length: quizCount }, (_, idx) => ({
      id: `q${idx + 1}`,
      question: `Question ${idx + 1}`,
      type: idx === 0 ? 'multiple-answer' : 'multiple-choice',
      options: [
        { id: 'a', text: 'Option A' },
        { id: 'b', text: 'Option B' },
        { id: 'c', text: 'Option C' },
      ],
      correctAnswer: idx === 0 ? ['a', 'b'] : 'a',
      explanation: 'Detailed explanation of why Option A is right.',
      misconceptionNote: 'Watch out for Option C.',
      difficulty: 'beginner',
      testedConcept: 'Event Loop',
    })),
    summary: ['Microtasks execute before macrotasks.'],
    technologyVersions: { node: '24.18.0' },
    verificationStatus: 'CONTENT_REVIEWED',
    lastVerifiedAt: '2026-12-02',
    contentVersion: '1.0.0',
  });

  fs.writeFileSync(
    path.join(modDir, 'event-loop-p0.json'),
    JSON.stringify(
      makeLesson('lesson-p0', 'event-loop-p0', 1, 'P0', [], 10),
      null,
      2,
    ),
  );
  fs.writeFileSync(
    path.join(modDir, 'async-errors-p1.json'),
    JSON.stringify(
      makeLesson('lesson-p1', 'async-errors-p1', 2, 'P1', ['lesson-p0'], 5),
      null,
      2,
    ),
  );

  return dir;
}

async function startTestServer(): Promise<{
  baseUrl: string;
  instance: AppInstance;
}> {
  const curriculumDir = createFixtureCurriculum();
  const dbDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nodejs-studio-api-db-'));
  const runnerTempDir = fs.mkdtempSync(
    path.join(os.tmpdir(), 'nodejs-studio-api-run-'),
  );
  tempDirs.push(dbDir, runnerTempDir);

  const instance = createApp({
    repoRoot: resolveRepoRoot(),
    dbPath: path.join(dbDir, 'api-test.db'),
    curriculumDir,
    runnerTempBaseDir: runnerTempDir,
    isProduction: false,
  });

  const server: Server = await new Promise((resolve) => {
    const srv = instance.app.listen(0, '127.0.0.1', () => resolve(srv));
  });

  const addr = server.address();
  if (!addr || typeof addr !== 'object') {
    throw new Error('Failed to bind test server');
  }

  cleanups.push(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    instance.close();
  });

  return {
    baseUrl: `http://127.0.0.1:${addr.port}`,
    instance,
  };
}

afterEach(async () => {
  while (cleanups.length > 0) {
    const fn = cleanups.pop();
    if (fn) await fn();
  }
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('Express 5 REST API & Mastery Gating', () => {
  it('serves health, curriculum, and sanitized lesson without leaking quiz answers', async () => {
    const { baseUrl } = await startTestServer();

    const healthRes = await fetch(`${baseUrl}/api/health`);
    expect(healthRes.status).toBe(200);
    expect(healthRes.headers.get('x-content-type-options')).toBe('nosniff');
    expect(healthRes.headers.get('x-frame-options')).toBe('DENY');
    const health = (await healthRes.json()) as { status: string; sqlite: { ok: boolean } };
    expect(health.status).toBe('ok');
    expect(health.sqlite.ok).toBe(true);

    const currRes = await fetch(`${baseUrl}/api/curriculum`);
    expect(currRes.status).toBe(200);
    const curr = (await currRes.json()) as { totalModules: number; totalLessons: number };
    expect(curr.totalModules).toBe(1);
    expect(curr.totalLessons).toBe(2);

    const lessonRes = await fetch(`${baseUrl}/api/lessons/event-loop-p0`);
    expect(lessonRes.status).toBe(200);
    const lesson = (await lessonRes.json()) as {
      id: string;
      quiz: Array<Record<string, unknown>>;
    };
    expect(lesson.id).toBe('lesson-p0');
    expect(lesson.quiz[0]).not.toHaveProperty('correctAnswer');
    expect(lesson.quiz[0]).not.toHaveProperty('explanation');

    const missingRes = await fetch(`${baseUrl}/api/lessons/does-not-exist`);
    expect(missingRes.status).toBe(404);
  });

  it('enforces P0 >= 90% + mandatory tests and P1 >= 80% + mandatory tests for mastery', async () => {
    const { baseUrl } = await startTestServer();

    // 1. P0 quiz 100% WITHOUT mandatory tests passed -> NOT mastered
    const allCorrectAnswers: Record<string, string | string[]> = { q1: ['b', 'a'] };
    for (let i = 2; i <= 10; i++) allCorrectAnswers[`q${i}`] = 'a';

    const quizBeforeTestsRes = await fetch(
      `${baseUrl}/api/quiz/lesson-p0/submit`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ answers: allCorrectAnswers }),
      },
    );
    expect(quizBeforeTestsRes.status).toBe(200);
    const quizBeforeTests = (await quizBeforeTestsRes.json()) as {
      score: number;
      passed: boolean;
      mastered: boolean;
      status: string;
    };
    expect(quizBeforeTests.score).toBe(100);
    expect(quizBeforeTests.passed).toBe(true);
    expect(quizBeforeTests.mastered).toBe(false);
    expect(quizBeforeTests.status).not.toBe('mastered');

    // 2. Execute passing code tests for P0 -> since bestQuizScore is already 100%, promotes to mastered!
    const execRes = await fetch(`${baseUrl}/api/execute`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        lessonId: 'lesson-p0',
        exerciseId: 'ex-main',
        mode: 'test',
        entryFile: 'index.js',
        files: {
          'index.js': 'export async function add(a, b) { return a + b; }',
        },
      }),
    });
    expect(execRes.status).toBe(200);
    const execData = (await execRes.json()) as {
      success: boolean;
      summary: { allMandatoryPassed: boolean };
    };
    expect(execData.success).toBe(true);
    expect(execData.summary.allMandatoryPassed).toBe(true);

    const progressAfterExec = (await (
      await fetch(`${baseUrl}/api/progress`)
    ).json()) as {
      lessons: Record<string, { status: string; mandatoryTestsPassed: boolean }>;
      stats: { p0Mastered: number; p0Total: number };
    };
    expect(progressAfterExec.lessons['lesson-p0']?.status).toBe('mastered');
    expect(progressAfterExec.stats.p0Mastered).toBe(1);

    // 3. P1: pass mandatory tests first, then submit 60% (fail <80%) -> practiced, then 80% -> mastered!
    await fetch(`${baseUrl}/api/execute`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        lessonId: 'lesson-p1',
        exerciseId: 'ex-main',
        mode: 'test',
        entryFile: 'index.js',
        files: {
          'index.js': 'export async function add(a, b) { return a + b; }',
        },
      }),
    });

    const p1FailRes = await fetch(`${baseUrl}/api/quiz/lesson-p1/submit`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        answers: { q1: ['a', 'b'], q2: 'a', q3: 'a', q4: 'c', q5: 'c' }, // 3/5 = 60%
      }),
    });
    const p1Fail = (await p1FailRes.json()) as {
      score: number;
      passed: boolean;
      mastered: boolean;
      status: string;
    };
    expect(p1Fail.score).toBe(60);
    expect(p1Fail.passed).toBe(false);
    expect(p1Fail.mastered).toBe(false);
    expect(p1Fail.status).toBe('practiced');

    const p1PassRes = await fetch(`${baseUrl}/api/quiz/lesson-p1/submit`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        answers: { q1: ['a', 'b'], q2: 'a', q3: 'a', q4: 'a', q5: 'c' }, // 4/5 = 80%
      }),
    });
    const p1Pass = (await p1PassRes.json()) as {
      score: number;
      passed: boolean;
      mastered: boolean;
      status: string;
    };
    expect(p1Pass.score).toBe(80);
    expect(p1Pass.passed).toBe(true);
    expect(p1Pass.mastered).toBe(true);
    expect(p1Pass.status).toBe('mastered');
  });

  it('rejects unsafe draft paths and invalid backup payloads with 400', async () => {
    const { baseUrl } = await startTestServer();

    const badDraft = await fetch(`${baseUrl}/api/drafts/lesson-p0`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        exerciseId: 'ex-main',
        files: { '../evil.js': 'console.log(1);' },
      }),
    });
    expect(badDraft.status).toBe(400);

    const badBackup = await fetch(`${baseUrl}/api/backup/import`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ version: '2.0' }),
    });
    expect(badBackup.status).toBe(400);
  });

  it('persists drafts, notes, preferences, and serves built web assets in production mode', async () => {
    const { baseUrl } = await startTestServer();

    const saveDraftRes = await fetch(`${baseUrl}/api/drafts/lesson-p0`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        exerciseId: 'ex-main',
        files: { 'index.js': 'export async function add(a, b) { return a + b; }' },
      }),
    });
    expect(saveDraftRes.status).toBe(200);

    const getDraftRes = await fetch(
      `${baseUrl}/api/drafts/lesson-p0?exerciseId=ex-main`,
    );
    const getDraftJson = (await getDraftRes.json()) as {
      draft: { files: Record<string, string> } | null;
    };
    expect(getDraftJson.draft?.files['index.js']).toContain('a + b');

    const delDraftRes = await fetch(
      `${baseUrl}/api/drafts/lesson-p0?exerciseId=ex-main`,
      { method: 'DELETE' },
    );
    expect((await delDraftRes.json()) as { deleted: number }).toEqual({
      lessonId: 'lesson-p0',
      deleted: 1,
    });

    await fetch(`${baseUrl}/api/notes/lesson-p0`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ note: 'My study note', bookmarked: true }),
    });
    const noteRes = (await (
      await fetch(`${baseUrl}/api/notes/lesson-p0`)
    ).json()) as { note: string; bookmarked: boolean };
    expect(noteRes.note).toBe('My study note');
    expect(noteRes.bookmarked).toBe(true);

    const prefRes = (await (
      await fetch(`${baseUrl}/api/preferences`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ theme: 'dark', focusMode: true }),
      })
    ).json()) as { theme: string; focusMode: boolean };
    expect(prefRes.theme).toBe('dark');
    expect(prefRes.focusMode).toBe(true);

    const exportRes = await fetch(`${baseUrl}/api/backup/export`);
    expect(exportRes.status).toBe(200);
    const exported = await exportRes.json();
    const importRes = await fetch(`${baseUrl}/api/backup/import`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(exported),
    });
    expect(importRes.status).toBe(200);
    expect(((await importRes.json()) as { ok: boolean }).ok).toBe(true);

    // Production static web dist check
    const homeRes = await fetch(`${baseUrl}/`);
    expect(homeRes.status).toBe(200);
    const html = await homeRes.text();
    expect(html).toContain('<div id="root"></div>');
  });
});
