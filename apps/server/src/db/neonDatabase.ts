import { Pool } from 'pg';
import {
  BackupSchema,
  UiPreferencesSchema,
  type BackupData,
  type CodeDraft,
  type LessonProgress,
  type LessonStatus,
  type NoteBookmark,
  type NoteBookmarkUpdateInput,
  type QuizAttempt,
  type UiPreferences,
  type UiPreferencesUpdateInput,
} from '@nodejs-studio/shared';
import {
  computeNextLessonProgress,
  type BackupImportSummary,
  type ExecutionLogInput,
  type StudioStore,
} from './store.js';

interface PgProgressRow {
  lesson_id: string;
  status: LessonStatus;
  video_watched: boolean;
  best_quiz_score: number | null;
  latest_quiz_score: number | null;
  quiz_passed: boolean;
  mandatory_tests_passed: boolean;
  visible_tests_passed: boolean;
  updated_at: string;
}

interface PgDraftRow {
  lesson_id: string;
  exercise_id: string;
  files_json: string;
  updated_at: string;
}

interface PgQuizAttemptRow {
  id: string;
  lesson_id: string;
  score: number;
  passed: boolean;
  answers_json: string;
  created_at: string;
}

interface PgNoteRow {
  lesson_id: string;
  note: string;
  bookmarked: boolean;
  updated_at: string;
}

interface PgPrefRow {
  value_json: string;
}

const PREFERENCES_KEY = 'default';

/**
 * Neon Serverless Postgres persistence adapter for Vercel / cloud deployments.
 */
export class NeonDatabase implements StudioStore {
  private readonly pool: Pool;
  private initPromise: Promise<void> | null = null;
  private closed = false;

  constructor(connectionString: string) {
    this.pool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 30_000,
    });
  }

  private async ensureInitialized(): Promise<void> {
    if (!this.initPromise) {
      this.initPromise = this.initialize().catch((err) => {
        this.initPromise = null;
        throw err;
      });
    }
    await this.initPromise;
  }

  private async initialize(): Promise<void> {
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS lesson_progress (
        lesson_id TEXT PRIMARY KEY,
        status TEXT NOT NULL DEFAULT 'not_started',
        video_watched BOOLEAN NOT NULL DEFAULT FALSE,
        best_quiz_score DOUBLE PRECISION,
        latest_quiz_score DOUBLE PRECISION,
        quiz_passed BOOLEAN NOT NULL DEFAULT FALSE,
        mandatory_tests_passed BOOLEAN NOT NULL DEFAULT FALSE,
        visible_tests_passed BOOLEAN NOT NULL DEFAULT FALSE,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS code_drafts (
        lesson_id TEXT NOT NULL,
        exercise_id TEXT NOT NULL DEFAULT 'default',
        files_json TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        PRIMARY KEY (lesson_id, exercise_id)
      );

      CREATE TABLE IF NOT EXISTS quiz_attempts (
        id TEXT PRIMARY KEY,
        lesson_id TEXT NOT NULL,
        score DOUBLE PRECISION NOT NULL,
        passed BOOLEAN NOT NULL,
        answers_json TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_quiz_attempts_lesson
        ON quiz_attempts (lesson_id, created_at DESC);

      CREATE TABLE IF NOT EXISTS notes_bookmarks (
        lesson_id TEXT PRIMARY KEY,
        note TEXT NOT NULL DEFAULT '',
        bookmarked BOOLEAN NOT NULL DEFAULT FALSE,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS ui_preferences (
        key TEXT PRIMARY KEY,
        value_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS execution_logs (
        id TEXT PRIMARY KEY,
        lesson_id TEXT,
        exercise_id TEXT,
        mode TEXT NOT NULL,
        execution_profile TEXT NOT NULL,
        success BOOLEAN NOT NULL,
        timed_out BOOLEAN NOT NULL,
        exit_code INTEGER,
        duration_ms INTEGER NOT NULL,
        visible_passed INTEGER NOT NULL DEFAULT 0,
        visible_total INTEGER NOT NULL DEFAULT 0,
        mandatory_passed INTEGER NOT NULL DEFAULT 0,
        mandatory_total INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_execution_logs_lesson
        ON execution_logs (lesson_id, created_at DESC);
    `);

    const existing = await this.pool.query<PgPrefRow>(
      'SELECT value_json FROM ui_preferences WHERE key = $1',
      [PREFERENCES_KEY],
    );
    if (existing.rowCount === 0) {
      const defaults = UiPreferencesSchema.parse({});
      await this.pool.query(
        'INSERT INTO ui_preferences (key, value_json, updated_at) VALUES ($1, $2, $3) ON CONFLICT (key) DO NOTHING',
        [PREFERENCES_KEY, JSON.stringify(defaults), new Date().toISOString()],
      );
    }
  }

  public async healthCheck(): Promise<{ ok: boolean; journalMode: string; backend: string }> {
    await this.ensureInitialized();
    const res = await this.pool.query<{ ok: number }>('SELECT 1 AS ok');
    return {
      ok: res.rows[0]?.ok === 1,
      journalMode: 'postgres-neon',
      backend: 'postgres',
    };
  }

  public async close(): Promise<void> {
    if (!this.closed) {
      this.closed = true;
      await this.pool.end();
    }
  }

  private mapProgressRow(row: PgProgressRow): LessonProgress {
    return {
      lessonId: row.lesson_id,
      status: row.status,
      videoWatched: Boolean(row.video_watched),
      bestQuizScore: row.best_quiz_score,
      latestQuizScore: row.latest_quiz_score,
      quizPassed: Boolean(row.quiz_passed),
      mandatoryTestsPassed: Boolean(row.mandatory_tests_passed),
      visibleTestsPassed: Boolean(row.visible_tests_passed),
      updatedAt: row.updated_at,
    };
  }

  public async getAllProgress(): Promise<LessonProgress[]> {
    await this.ensureInitialized();
    const res = await this.pool.query<PgProgressRow>(
      'SELECT * FROM lesson_progress ORDER BY updated_at DESC',
    );
    return res.rows.map((r) => this.mapProgressRow(r));
  }

  public async getLessonProgress(lessonId: string): Promise<LessonProgress | null> {
    await this.ensureInitialized();
    const res = await this.pool.query<PgProgressRow>(
      'SELECT * FROM lesson_progress WHERE lesson_id = $1',
      [lessonId],
    );
    return res.rows[0] ? this.mapProgressRow(res.rows[0]) : null;
  }

  public async upsertLessonProgress(
    lessonId: string,
    patch: Partial<Omit<LessonProgress, 'lessonId' | 'updatedAt'>> & {
      allowDowngrade?: boolean;
    },
  ): Promise<LessonProgress> {
    const existing = await this.getLessonProgress(lessonId);
    const next = computeNextLessonProgress(lessonId, existing, patch);

    await this.pool.query(
      `INSERT INTO lesson_progress (
        lesson_id, status, video_watched, best_quiz_score, latest_quiz_score,
        quiz_passed, mandatory_tests_passed, visible_tests_passed, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      ON CONFLICT (lesson_id) DO UPDATE SET
        status = EXCLUDED.status,
        video_watched = EXCLUDED.video_watched,
        best_quiz_score = EXCLUDED.best_quiz_score,
        latest_quiz_score = EXCLUDED.latest_quiz_score,
        quiz_passed = EXCLUDED.quiz_passed,
        mandatory_tests_passed = EXCLUDED.mandatory_tests_passed,
        visible_tests_passed = EXCLUDED.visible_tests_passed,
        updated_at = EXCLUDED.updated_at`,
      [
        next.lessonId,
        next.status,
        next.videoWatched,
        next.bestQuizScore,
        next.latestQuizScore,
        next.quizPassed,
        next.mandatoryTestsPassed,
        next.visibleTestsPassed,
        next.updatedAt,
      ],
    );

    return next;
  }

  public async getDraft(lessonId: string, exerciseId = 'default'): Promise<CodeDraft | null> {
    await this.ensureInitialized();
    const res = await this.pool.query<PgDraftRow>(
      'SELECT * FROM code_drafts WHERE lesson_id = $1 AND exercise_id = $2',
      [lessonId, exerciseId],
    );
    const row = res.rows[0];
    if (!row) return null;
    return {
      lessonId: row.lesson_id,
      exerciseId: row.exercise_id,
      files: JSON.parse(row.files_json) as Record<string, string>,
      updatedAt: row.updated_at,
    };
  }

  public async getAllDraftsForLesson(lessonId: string): Promise<CodeDraft[]> {
    await this.ensureInitialized();
    const res = await this.pool.query<PgDraftRow>(
      'SELECT * FROM code_drafts WHERE lesson_id = $1 ORDER BY updated_at DESC',
      [lessonId],
    );
    return res.rows.map((row) => ({
      lessonId: row.lesson_id,
      exerciseId: row.exercise_id,
      files: JSON.parse(row.files_json) as Record<string, string>,
      updatedAt: row.updated_at,
    }));
  }

  public async saveDraft(
    lessonId: string,
    exerciseId: string,
    files: Record<string, string>,
  ): Promise<CodeDraft> {
    await this.ensureInitialized();
    const now = new Date().toISOString();
    await this.pool.query(
      `INSERT INTO code_drafts (lesson_id, exercise_id, files_json, updated_at)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (lesson_id, exercise_id) DO UPDATE SET
         files_json = EXCLUDED.files_json,
         updated_at = EXCLUDED.updated_at`,
      [lessonId, exerciseId, JSON.stringify(files), now],
    );
    return { lessonId, exerciseId, files, updatedAt: now };
  }

  public async deleteDraft(lessonId: string, exerciseId?: string): Promise<number> {
    await this.ensureInitialized();
    const res = exerciseId
      ? await this.pool.query(
          'DELETE FROM code_drafts WHERE lesson_id = $1 AND exercise_id = $2',
          [lessonId, exerciseId],
        )
      : await this.pool.query('DELETE FROM code_drafts WHERE lesson_id = $1', [lessonId]);
    return res.rowCount ?? 0;
  }

  public async recordQuizAttempt(attempt: QuizAttempt): Promise<void> {
    await this.ensureInitialized();
    await this.pool.query(
      `INSERT INTO quiz_attempts (id, lesson_id, score, passed, answers_json, created_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        attempt.id,
        attempt.lessonId,
        attempt.score,
        attempt.passed,
        JSON.stringify(attempt.answers),
        attempt.createdAt,
      ],
    );
  }

  public async getQuizAttempts(lessonId: string): Promise<QuizAttempt[]> {
    await this.ensureInitialized();
    const res = await this.pool.query<PgQuizAttemptRow>(
      'SELECT * FROM quiz_attempts WHERE lesson_id = $1 ORDER BY created_at DESC',
      [lessonId],
    );
    return res.rows.map((row) => ({
      id: row.id,
      lessonId: row.lesson_id,
      score: row.score,
      passed: Boolean(row.passed),
      answers: JSON.parse(row.answers_json) as Record<string, string | string[]>,
      createdAt: row.created_at,
    }));
  }

  public async getNoteBookmark(lessonId: string): Promise<NoteBookmark> {
    await this.ensureInitialized();
    const res = await this.pool.query<PgNoteRow>(
      'SELECT * FROM notes_bookmarks WHERE lesson_id = $1',
      [lessonId],
    );
    const row = res.rows[0];
    if (!row) {
      return {
        lessonId,
        note: '',
        bookmarked: false,
        updatedAt: new Date(0).toISOString(),
      };
    }
    return {
      lessonId: row.lesson_id,
      note: row.note,
      bookmarked: Boolean(row.bookmarked),
      updatedAt: row.updated_at,
    };
  }

  public async upsertNoteBookmark(
    lessonId: string,
    input: NoteBookmarkUpdateInput,
  ): Promise<NoteBookmark> {
    const current = await this.getNoteBookmark(lessonId);
    const now = new Date().toISOString();
    const next: NoteBookmark = {
      lessonId,
      note: input.note !== undefined ? input.note : current.note,
      bookmarked:
        input.bookmarked !== undefined ? input.bookmarked : current.bookmarked,
      updatedAt: now,
    };

    await this.pool.query(
      `INSERT INTO notes_bookmarks (lesson_id, note, bookmarked, updated_at)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (lesson_id) DO UPDATE SET
         note = EXCLUDED.note,
         bookmarked = EXCLUDED.bookmarked,
         updated_at = EXCLUDED.updated_at`,
      [next.lessonId, next.note, next.bookmarked, next.updatedAt],
    );
    return next;
  }

  public async getPreferences(): Promise<UiPreferences> {
    await this.ensureInitialized();
    const res = await this.pool.query<PgPrefRow>(
      'SELECT value_json FROM ui_preferences WHERE key = $1',
      [PREFERENCES_KEY],
    );
    const row = res.rows[0];
    if (!row) return UiPreferencesSchema.parse({});
    const parsed = UiPreferencesSchema.safeParse(JSON.parse(row.value_json));
    return parsed.success ? parsed.data : UiPreferencesSchema.parse({});
  }

  public async updatePreferences(
    input: UiPreferencesUpdateInput,
  ): Promise<UiPreferences> {
    const current = await this.getPreferences();
    const merged = UiPreferencesSchema.parse({
      ...current,
      ...input,
      panelSizes: input.panelSizes ?? current.panelSizes,
    });
    const now = new Date().toISOString();
    await this.pool.query(
      `INSERT INTO ui_preferences (key, value_json, updated_at)
       VALUES ($1, $2, $3)
       ON CONFLICT (key) DO UPDATE SET
         value_json = EXCLUDED.value_json,
         updated_at = EXCLUDED.updated_at`,
      [PREFERENCES_KEY, JSON.stringify(merged), now],
    );
    return merged;
  }

  public async logExecution(entry: ExecutionLogInput): Promise<void> {
    await this.ensureInitialized();
    await this.pool.query(
      `INSERT INTO execution_logs (
        id, lesson_id, exercise_id, mode, execution_profile, success,
        timed_out, exit_code, duration_ms, visible_passed, visible_total,
        mandatory_passed, mandatory_total, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
      [
        entry.id,
        entry.lessonId ?? null,
        entry.exerciseId ?? null,
        entry.mode,
        entry.executionProfile,
        entry.success,
        entry.timedOut,
        entry.exitCode,
        entry.durationMs,
        entry.visiblePassed,
        entry.visibleTotal,
        entry.mandatoryPassed,
        entry.mandatoryTotal,
        new Date().toISOString(),
      ],
    );

    await this.pool.query(
      `DELETE FROM execution_logs WHERE id NOT IN (
        SELECT id FROM execution_logs ORDER BY created_at DESC LIMIT 500
      )`,
    );
  }

  public async exportBackup(): Promise<BackupData> {
    const [lessonProgress, draftsRes, attemptsRes, notesRes, uiPreferences] =
      await Promise.all([
        this.getAllProgress(),
        this.pool.query<PgDraftRow>(
          'SELECT * FROM code_drafts ORDER BY updated_at DESC',
        ),
        this.pool.query<PgQuizAttemptRow>(
          'SELECT * FROM quiz_attempts ORDER BY created_at DESC',
        ),
        this.pool.query<PgNoteRow>(
          'SELECT * FROM notes_bookmarks ORDER BY updated_at DESC',
        ),
        this.getPreferences(),
      ]);

    return BackupSchema.parse({
      version: '1.0',
      exportedAt: new Date().toISOString(),
      lessonProgress,
      codeDrafts: draftsRes.rows.map((row) => ({
        lessonId: row.lesson_id,
        exerciseId: row.exercise_id,
        files: JSON.parse(row.files_json) as Record<string, string>,
        updatedAt: row.updated_at,
      })),
      quizAttempts: attemptsRes.rows.map((row) => ({
        id: row.id,
        lessonId: row.lesson_id,
        score: row.score,
        passed: Boolean(row.passed),
        answers: JSON.parse(row.answers_json) as Record<string, string | string[]>,
        createdAt: row.created_at,
      })),
      notesBookmarks: notesRes.rows.map((row) => ({
        lessonId: row.lesson_id,
        note: row.note,
        bookmarked: Boolean(row.bookmarked),
        updatedAt: row.updated_at,
      })),
      uiPreferences,
    });
  }

  public async importBackup(rawBackup: BackupData): Promise<BackupImportSummary> {
    await this.ensureInitialized();
    const backup = BackupSchema.parse(rawBackup);
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');
      await client.query('DELETE FROM lesson_progress');
      await client.query('DELETE FROM code_drafts');
      await client.query('DELETE FROM quiz_attempts');
      await client.query('DELETE FROM notes_bookmarks');

      for (const p of backup.lessonProgress) {
        await client.query(
          `INSERT INTO lesson_progress (
            lesson_id, status, video_watched, best_quiz_score, latest_quiz_score,
            quiz_passed, mandatory_tests_passed, visible_tests_passed, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [
            p.lessonId,
            p.status,
            p.videoWatched,
            p.bestQuizScore,
            p.latestQuizScore,
            p.quizPassed,
            p.mandatoryTestsPassed,
            p.visibleTestsPassed,
            p.updatedAt,
          ],
        );
      }

      for (const d of backup.codeDrafts) {
        await client.query(
          'INSERT INTO code_drafts (lesson_id, exercise_id, files_json, updated_at) VALUES ($1, $2, $3, $4)',
          [d.lessonId, d.exerciseId, JSON.stringify(d.files), d.updatedAt],
        );
      }

      for (const a of backup.quizAttempts) {
        await client.query(
          'INSERT INTO quiz_attempts (id, lesson_id, score, passed, answers_json, created_at) VALUES ($1, $2, $3, $4, $5, $6)',
          [
            a.id,
            a.lessonId,
            a.score,
            a.passed,
            JSON.stringify(a.answers),
            a.createdAt,
          ],
        );
      }

      for (const n of backup.notesBookmarks) {
        await client.query(
          'INSERT INTO notes_bookmarks (lesson_id, note, bookmarked, updated_at) VALUES ($1, $2, $3, $4)',
          [n.lessonId, n.note, n.bookmarked, n.updatedAt],
        );
      }

      await client.query(
        `INSERT INTO ui_preferences (key, value_json, updated_at)
         VALUES ($1, $2, $3)
         ON CONFLICT (key) DO UPDATE SET
           value_json = EXCLUDED.value_json,
           updated_at = EXCLUDED.updated_at`,
        [PREFERENCES_KEY, JSON.stringify(backup.uiPreferences), new Date().toISOString()],
      );

      await client.query('COMMIT');
      return {
        importedProgress: backup.lessonProgress.length,
        importedDrafts: backup.codeDrafts.length,
        importedQuizAttempts: backup.quizAttempts.length,
        importedNotes: backup.notesBookmarks.length,
      };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
}
