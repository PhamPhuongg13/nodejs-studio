import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import { ZodError } from 'zod';
import {
  BackupSchema,
  CodeDraftUpdateInputSchema,
  ExecutionRequestSchema,
  NoteBookmarkUpdateInputSchema,
  ProgressUpdateInputSchema,
  QuizSubmissionRequestSchema,
  SafeWorkspaceFilesSchema,
  UiPreferencesUpdateInputSchema,
  evaluateLessonMastery,
  getRequiredQuizScore,
  isQuizScorePassing,
  toPublicLesson,
  type LessonProgress,
  type ProgressOverview,
  type QuizAnswerValue,
  type QuizQuestionResult,
} from '@nodejs-studio/shared';
import { createConfig, type ServerConfig } from './config.js';
import { CurriculumLoader } from './curriculum/loader.js';
import { StudioDatabase } from './db/database.js';
import { NeonDatabase } from './db/neonDatabase.js';
import type { StudioStore } from './db/store.js';
import { executeInSandbox } from './runner/sandboxRunner.js';

export class HttpError extends Error {
  public readonly status: number;
  public readonly details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export interface AppInstance {
  app: express.Express;
  db: StudioStore;
  curriculum: CurriculumLoader;
  config: ServerConfig;
  close: () => Promise<void> | void;
}

function normalizeAnswerSet(value: QuizAnswerValue | undefined): string[] {
  if (value === undefined) return [];
  const arr = Array.isArray(value) ? value : [value];
  return Array.from(new Set(arr.map((item) => item.trim()).filter(Boolean))).sort();
}

function answersMatch(
  type: string,
  userAnswer: QuizAnswerValue | undefined,
  correctAnswer: QuizAnswerValue,
): boolean {
  if (userAnswer === undefined) return false;

  if (type === 'multiple-answer') {
    const u = normalizeAnswerSet(userAnswer);
    const c = normalizeAnswerSet(correctAnswer);
    return u.length === c.length && u.every((val, idx) => val === c[idx]);
  }

  const uStr = Array.isArray(userAnswer) ? userAnswer[0] : userAnswer;
  const cStr = Array.isArray(correctAnswer) ? correctAnswer[0] : correctAnswer;
  return uStr !== undefined && cStr !== undefined && uStr === cStr;
}

async function buildProgressOverview(
  db: StudioStore,
  curriculum: CurriculumLoader,
): Promise<ProgressOverview> {
  const index = curriculum.getCurriculumIndex();
  const [rows, prefs] = await Promise.all([
    db.getAllProgress(),
    db.getPreferences(),
  ]);
  const byLesson: Record<string, LessonProgress> = {};
  for (const row of rows) {
    byLesson[row.lessonId] = row;
  }

  const allLessons = index.modules.flatMap((m) => m.lessons);
  const totalLessons = allLessons.length;
  let viewedCount = 0;
  let studiedCount = 0;
  let practicedCount = 0;
  let masteredCount = 0;
  let p0Total = 0;
  let p0Mastered = 0;
  let p1Total = 0;
  let p1Mastered = 0;

  if (totalLessons > 0) {
    for (const item of allLessons) {
      if (item.importance === 'P0') p0Total++;
      if (item.importance === 'P1') p1Total++;

      const prog = byLesson[item.id];
      if (!prog) continue;
      if (prog.status === 'viewed') viewedCount++;
      else if (prog.status === 'studied') studiedCount++;
      else if (prog.status === 'practiced') practicedCount++;
      else if (prog.status === 'mastered') {
        masteredCount++;
        if (item.importance === 'P0') p0Mastered++;
        if (item.importance === 'P1') p1Mastered++;
      }
    }
  } else {
    for (const prog of rows) {
      if (prog.status === 'viewed') viewedCount++;
      else if (prog.status === 'studied') studiedCount++;
      else if (prog.status === 'practiced') practicedCount++;
      else if (prog.status === 'mastered') masteredCount++;
    }
  }

  return {
    lessons: byLesson,
    lastOpenedLessonId: prefs.lastOpenedLessonId,
    stats: {
      totalLessons,
      viewedCount,
      studiedCount,
      practicedCount,
      masteredCount,
      p0Total,
      p0Mastered,
      p1Total,
      p1Mastered,
    },
  };
}

export function createApp(overrides: Partial<ServerConfig> = {}): AppInstance {
  const config = createConfig(overrides);
  const db: StudioStore = config.databaseUrl
    ? new NeonDatabase(config.databaseUrl)
    : new StudioDatabase(config.dbPath);
  const curriculum = new CurriculumLoader(config.curriculumDir);

  const app = express();
  app.disable('x-powered-by');

  // Security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=()',
    );
    next();
  });

  app.use(express.json({ limit: '512kb' }));

  // 1. Health check
  app.get('/api/health', async (_req, res) => {
    const dbHealth = await db.healthCheck();
    const index = curriculum.getCurriculumIndex();
    const totalLessons = index.modules.reduce(
      (sum, m) => sum + m.lessons.length,
      0,
    );

    res.json({
      status: dbHealth.ok ? 'ok' : 'degraded',
      service: 'nodejs-studio-server',
      version: '1.0.0',
      nodeVersion: process.version,
      sqlite: dbHealth,
      database: dbHealth,
      curriculum: {
        modules: index.modules.length,
        lessons: totalLessons,
      },
      runner: {
        isolated: true,
        permissionModel: true,
      },
      timestamp: new Date().toISOString(),
    });
  });

  // 2. Curriculum index
  app.get('/api/curriculum', (_req, res) => {
    const index = curriculum.getCurriculumIndex();
    const totalLessons = index.modules.reduce(
      (sum, m) => sum + m.lessons.length,
      0,
    );
    res.json({
      version: index.version,
      generatedAt: index.generatedAt,
      totalModules: index.modules.length,
      totalLessons,
      modules: index.modules,
    });
  });

  // 3. Lesson detail (sanitized for honest quiz assessment)
  app.get('/api/lessons/:slug', (req, res) => {
    const slug = String(req.params.slug);
    const lesson =
      curriculum.getLessonBySlug(slug) ?? curriculum.getLessonById(slug);
    if (!lesson) {
      throw new HttpError(404, `Lesson "${slug}" not found`);
    }
    res.json(toPublicLesson(lesson));
  });

  // 4. Progress overview & updates
  app.get('/api/progress', async (_req, res) => {
    res.json(await buildProgressOverview(db, curriculum));
  });

  app.put('/api/progress/:lessonId', async (req, res) => {
    const lessonId = String(req.params.lessonId);
    const input = ProgressUpdateInputSchema.parse(req.body);
    const meta = curriculum.getLessonMetaById(lessonId);

    const existing = await db.getLessonProgress(lessonId);
    let nextStatus = input.status ?? existing?.status ?? 'not_started';

    const mandatoryTestsPassed =
      input.mandatoryTestsPassed ?? existing?.mandatoryTestsPassed ?? false;

    if (meta) {
      const mastery = evaluateLessonMastery({
        importance: meta.item.importance,
        mandatoryTestsPassed,
        bestQuizScore: existing?.bestQuizScore ?? null,
        currentStatus: nextStatus,
      });
      nextStatus = mastery.nextStatus;
    }

    const updated = await db.upsertLessonProgress(lessonId, {
      status: nextStatus,
      videoWatched: input.videoWatched,
      mandatoryTestsPassed: input.mandatoryTestsPassed,
      visibleTestsPassed: input.visibleTestsPassed,
    });

    if (input.setLastOpened) {
      await db.updatePreferences({ lastOpenedLessonId: lessonId });
    }

    res.json(updated);
  });

  // 5. Code drafts persistence
  app.get('/api/drafts/:lessonId', async (req, res) => {
    const lessonId = String(req.params.lessonId);
    const exerciseId =
      typeof req.query.exerciseId === 'string' && req.query.exerciseId.length > 0
        ? req.query.exerciseId
        : undefined;

    if (exerciseId) {
      const draft = await db.getDraft(lessonId, exerciseId);
      res.json({ lessonId, exerciseId, draft });
      return;
    }

    const drafts = await db.getAllDraftsForLesson(lessonId);
    res.json({
      lessonId,
      draft: drafts[0] ?? null,
      drafts,
    });
  });

  app.put('/api/drafts/:lessonId', async (req, res) => {
    const lessonId = String(req.params.lessonId);
    const parsed = CodeDraftUpdateInputSchema.parse(req.body);
    SafeWorkspaceFilesSchema.parse(parsed.files);
    const saved = await db.saveDraft(lessonId, parsed.exerciseId, parsed.files);
    res.json(saved);
  });

  app.delete('/api/drafts/:lessonId', async (req, res) => {
    const lessonId = String(req.params.lessonId);
    const exerciseId =
      typeof req.query.exerciseId === 'string' && req.query.exerciseId.length > 0
        ? req.query.exerciseId
        : undefined;
    const deleted = await db.deleteDraft(lessonId, exerciseId);
    res.json({ lessonId, deleted });
  });

  // 6. Isolated Code Execution Engine
  app.post('/api/execute', async (req, res) => {
    const input = ExecutionRequestSchema.parse(req.body);

    let executionProfile = input.executionProfile ?? 'pure-js';
    let timeLimitMs = input.timeLimitMs ?? 4000;
    let entryFile = input.entryFile;
    let visibleTests = input.visibleTests ?? [];
    let mandatoryTests = input.mandatoryTests ?? [];
    let lessonImportance = curriculum.getLessonMetaById(input.lessonId ?? '')?.item
      .importance;

    if (input.lessonId) {
      const lesson =
        curriculum.getLessonById(input.lessonId) ??
        curriculum.getLessonBySlug(input.lessonId);
      if (!lesson) {
        throw new HttpError(404, `Lesson "${input.lessonId}" not found`);
      }
      lessonImportance = lesson.importance;
      const exercise = input.exerciseId
        ? lesson.codeExercises.find((ex) => ex.id === input.exerciseId)
        : lesson.codeExercises[0];

      if (!exercise) {
        throw new HttpError(
          404,
          `Exercise "${input.exerciseId ?? 'default'}" not found in lesson "${lesson.id}"`,
        );
      }

      executionProfile = exercise.executionProfile;
      timeLimitMs = exercise.timeLimitMs;
      if (!(entryFile in input.files) && exercise.entryFile in input.files) {
        entryFile = exercise.entryFile;
      }

      if (input.mode === 'test') {
        visibleTests = exercise.visibleTests;
        mandatoryTests = exercise.mandatoryTests;
      }
    }

    const result = await executeInSandbox({
      mode: input.mode,
      executionProfile,
      entryFile,
      files: input.files,
      visibleTests,
      mandatoryTests,
      timeLimitMs,
      repoRoot: config.repoRoot,
      tempBaseDir: config.runnerTempBaseDir,
    });

    await db.logExecution({
      id: result.runId,
      lessonId: input.lessonId ?? null,
      exerciseId: input.exerciseId ?? null,
      mode: result.mode,
      executionProfile: result.executionProfile,
      success: result.success,
      timedOut: result.timedOut,
      exitCode: result.exitCode,
      durationMs: result.durationMs,
      visiblePassed: result.summary.visiblePassed,
      visibleTotal: result.summary.visibleTotal,
      mandatoryPassed: result.summary.mandatoryPassed,
      mandatoryTotal: result.summary.mandatoryTotal,
    });

    if (input.lessonId && input.mode === 'test') {
      const existing = await db.getLessonProgress(input.lessonId);
      const visiblePassedAll =
        result.summary.visibleTotal > 0 &&
        result.summary.visiblePassed === result.summary.visibleTotal;
      const mandatoryPassedAll = result.summary.allMandatoryPassed;

      let nextStatus = existing?.status ?? 'viewed';
      if (lessonImportance) {
        const mastery = evaluateLessonMastery({
          importance: lessonImportance,
          mandatoryTestsPassed:
            (existing?.mandatoryTestsPassed ?? false) || mandatoryPassedAll,
          bestQuizScore: existing?.bestQuizScore ?? null,
          currentStatus: nextStatus,
        });
        nextStatus = mastery.nextStatus;
      } else if (mandatoryPassedAll) {
        nextStatus = 'practiced';
      }

      await db.upsertLessonProgress(input.lessonId, {
        status: nextStatus,
        visibleTestsPassed: visiblePassedAll,
        mandatoryTestsPassed: mandatoryPassedAll,
      });
    }

    res.json(result);
  });

  // 7. Quiz submission & server-side mastery gating
  app.post('/api/quiz/:lessonId/submit', async (req, res) => {
    const lessonIdParam = String(req.params.lessonId);
    const { answers } = QuizSubmissionRequestSchema.parse(req.body);

    const lesson =
      curriculum.getLessonById(lessonIdParam) ??
      curriculum.getLessonBySlug(lessonIdParam);
    if (!lesson) {
      throw new HttpError(404, `Lesson "${lessonIdParam}" not found`);
    }

    const results: QuizQuestionResult[] = [];
    let correctCount = 0;

    for (const q of lesson.quiz) {
      const userAnswer = answers[q.id];
      const isCorrect = answersMatch(q.type, userAnswer, q.correctAnswer);
      if (isCorrect) correctCount++;

      results.push({
        questionId: q.id,
        isCorrect,
        userAnswer: userAnswer ?? null,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        ...(q.misconceptionNote !== undefined
          ? { misconceptionNote: q.misconceptionNote }
          : {}),
        testedConcept: q.testedConcept,
      });
    }

    const totalQuestions = lesson.quiz.length;
    const score = Math.round((correctCount / totalQuestions) * 100);
    const passed = isQuizScorePassing(lesson.importance, score);
    const requiredScore = getRequiredQuizScore(lesson.importance);
    const attemptId = randomUUID();
    const now = new Date().toISOString();

    await db.recordQuizAttempt({
      id: attemptId,
      lessonId: lesson.id,
      score,
      passed,
      answers,
      createdAt: now,
    });

    const existing = await db.getLessonProgress(lesson.id);
    const bestQuizScore =
      existing?.bestQuizScore !== null && existing?.bestQuizScore !== undefined
        ? Math.max(existing.bestQuizScore, score)
        : score;
    const mandatoryTestsPassed = existing?.mandatoryTestsPassed ?? false;

    const mastery = evaluateLessonMastery({
      importance: lesson.importance,
      mandatoryTestsPassed,
      bestQuizScore,
      currentStatus: existing?.status ?? 'viewed',
    });

    const updatedProgress = await db.upsertLessonProgress(lesson.id, {
      status: mastery.nextStatus,
      bestQuizScore,
      latestQuizScore: score,
      quizPassed: passed,
    });

    res.json({
      attemptId,
      lessonId: lesson.id,
      importance: lesson.importance,
      score,
      bestQuizScore: updatedProgress.bestQuizScore ?? score,
      totalQuestions,
      correctCount,
      passed,
      requiredScore,
      mandatoryTestsPassed: updatedProgress.mandatoryTestsPassed,
      mastered: mastery.mastered,
      status: updatedProgress.status,
      results,
    });
  });

  // 8. Notes & Bookmarks
  app.get('/api/notes/:lessonId', async (req, res) => {
    res.json(await db.getNoteBookmark(String(req.params.lessonId)));
  });

  app.put('/api/notes/:lessonId', async (req, res) => {
    const input = NoteBookmarkUpdateInputSchema.parse(req.body);
    res.json(await db.upsertNoteBookmark(String(req.params.lessonId), input));
  });

  // 9. UI Preferences
  app.get('/api/preferences', async (_req, res) => {
    res.json(await db.getPreferences());
  });

  app.put('/api/preferences', async (req, res) => {
    const input = UiPreferencesUpdateInputSchema.parse(req.body);
    res.json(await db.updatePreferences(input));
  });

  // 10. Progress Backup Export & Import
  app.get('/api/backup/export', async (_req, res) => {
    const backup = await db.exportBackup();
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="nodejs-studio-backup.json"',
    );
    res.json(backup);
  });

  app.post('/api/backup/import', async (req, res) => {
    const parsed = BackupSchema.parse(req.body);
    const summary = await db.importBackup(parsed);
    res.json({ ok: true, ...summary });
  });

  // Unknown API routes return clean JSON 404
  app.use('/api', (_req, _res, next) => {
    next(new HttpError(404, 'API endpoint not found'));
  });

  // Serve built frontend in production (or when dist exists and not API)
  const webIndexHtml = path.join(config.webDistDir, 'index.html');
  if (fs.existsSync(webIndexHtml)) {
    app.use(express.static(config.webDistDir));
    app.get('/{*splat}', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        next();
        return;
      }
      res.sendFile(webIndexHtml);
    });
  }

  // Express 5 error middleware
  app.use(
    (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
      if (err instanceof ZodError) {
        res.status(400).json({
          error: 'Validation error',
          issues: err.issues,
        });
        return;
      }

      if (err instanceof HttpError) {
        res.status(err.status).json({
          error: err.message,
          ...(err.details !== undefined ? { details: err.details } : {}),
        });
        return;
      }

      if (
        err instanceof SyntaxError &&
        'status' in err &&
        (err as { status?: number }).status === 400
      ) {
        res.status(400).json({ error: 'Malformed JSON request body' });
        return;
      }

      const message =
        err instanceof Error ? err.message : 'Internal server error';
      res.status(500).json({
        error: config.isProduction ? 'Internal server error' : message,
      });
    },
  );

  return {
    app,
    db,
    curriculum,
    config,
    close: () => db.close(),
  };
}
