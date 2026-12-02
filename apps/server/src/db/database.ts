import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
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
  type ExecutionLogInput,
  type StudioStore,
} from './store.js';

export type { ExecutionLogInput };

interface ProgressRow {
  lesson_id: string;
  status: LessonStatus;
  video_watched: number;
  best_quiz_score: number | null;
  latest_quiz_score: number | null;
  quiz_passed: number;
  mandatory_tests_passed: number;
  visible_tests_passed: number;
  updated_at: string;
}

interface DraftRow {
  lesson_id: string;
  exercise_id: string;
  files_json: string;
  updated_at: string;
}

interface QuizAttemptRow {
  id: string;
  lesson_id: string;
  score: number;
  passed: number;
  answers_json: string;
  created_at: string;
}

interface NoteRow {
  lesson_id: string;
  note: string;
  bookmarked: number;
  updated_at: string;
}

interface PrefRow {
  value_json: string;
}

const PREFERENCES_KEY = 'default';

export class StudioDatabase implements StudioStore {
  private readonly db: DatabaseSync;
  public readonly dbPath: string;
  private closed = false;

  constructor(dbPath: string) {
    this.dbPath = dbPath;
    if (dbPath !== ':memory:') {
      fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    }
    this.db = new DatabaseSync(dbPath);
    this.initialize();
  }

  private initialize(): void {
    if (this.dbPath !== ':memory:') {
      this.db.exec('PRAGMA journal_mode = WAL;');
    }
    this.db.exec(`
      PRAGMA synchronous = NORMAL;
      PRAGMA foreign_keys = ON;
      PRAGMA busy_timeout = 5000;

      CREATE TABLE IF NOT EXISTS lesson_progress (
        lesson_id TEXT PRIMARY KEY,
        status TEXT NOT NULL DEFAULT 'not_started',
        video_watched INTEGER NOT NULL DEFAULT 0,
        best_quiz_score REAL,
        latest_quiz_score REAL,
        quiz_passed INTEGER NOT NULL DEFAULT 0,
        mandatory_tests_passed INTEGER NOT NULL DEFAULT 0,
        visible_tests_passed INTEGER NOT NULL DEFAULT 0,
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
        score REAL NOT NULL,
        passed INTEGER NOT NULL,
        answers_json TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_quiz_attempts_lesson
        ON quiz_attempts (lesson_id, created_at DESC);

      CREATE TABLE IF NOT EXISTS notes_bookmarks (
        lesson_id TEXT PRIMARY KEY,
        note TEXT NOT NULL DEFAULT '',
        bookmarked INTEGER NOT NULL DEFAULT 0,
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
        success INTEGER NOT NULL,
        timed_out INTEGER NOT NULL,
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

    const existingPref = this.db
      .prepare('SELECT value_json FROM ui_preferences WHERE key = ?')
      .get(PREFERENCES_KEY) as PrefRow | undefined;

    if (!existingPref) {
      const defaults = UiPreferencesSchema.parse({});
      this.db
        .prepare(
          'INSERT INTO ui_preferences (key, value_json, updated_at) VALUES (?, ?, ?)',
        )
        .run(PREFERENCES_KEY, JSON.stringify(defaults), new Date().toISOString());
    }
  }

  public healthCheck(): { ok: boolean; journalMode: string } {
    const row = this.db.prepare('PRAGMA journal_mode;').get() as
      | { journal_mode?: string }
      | undefined;
    const ping = this.db.prepare('SELECT 1 AS ok;').get() as { ok: number } | undefined;
    return {
      ok: ping?.ok === 1,
      journalMode: row?.journal_mode ?? 'unknown',
    };
  }

  public close(): void {
    if (!this.closed) {
      this.db.close();
      this.closed = true;
    }
  }

  private mapProgressRow(row: ProgressRow): LessonProgress {
    return {
      lessonId: row.lesson_id,
      status: row.status,
      videoWatched: row.video_watched === 1,
      bestQuizScore: row.best_quiz_score,
      latestQuizScore: row.latest_quiz_score,
      quizPassed: row.quiz_passed === 1,
      mandatoryTestsPassed: row.mandatory_tests_passed === 1,
      visibleTestsPassed: row.visible_tests_passed === 1,
      updatedAt: row.updated_at,
    };
  }

  public getAllProgress(): LessonProgress[] {
    const rows = this.db
      .prepare('SELECT * FROM lesson_progress ORDER BY updated_at DESC')
      .all() as unknown as ProgressRow[];
    return rows.map((row) => this.mapProgressRow(row));
  }

  public getLessonProgress(lessonId: string): LessonProgress | null {
    const row = this.db
      .prepare('SELECT * FROM lesson_progress WHERE lesson_id = ?')
      .get(lessonId) as ProgressRow | undefined;
    return row ? this.mapProgressRow(row) : null;
  }

  public upsertLessonProgress(
    lessonId: string,
    patch: Partial<Omit<LessonProgress, 'lessonId' | 'updatedAt'>> & {
      allowDowngrade?: boolean;
    },
  ): LessonProgress {
    const existing = this.getLessonProgress(lessonId);
    const next = computeNextLessonProgress(lessonId, existing, patch);

    this.db
      .prepare(
        `INSERT INTO lesson_progress (
          lesson_id, status, video_watched, best_quiz_score, latest_quiz_score,
          quiz_passed, mandatory_tests_passed, visible_tests_passed, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(lesson_id) DO UPDATE SET
          status = excluded.status,
          video_watched = excluded.video_watched,
          best_quiz_score = excluded.best_quiz_score,
          latest_quiz_score = excluded.latest_quiz_score,
          quiz_passed = excluded.quiz_passed,
          mandatory_tests_passed = excluded.mandatory_tests_passed,
          visible_tests_passed = excluded.visible_tests_passed,
          updated_at = excluded.updated_at`,
      )
      .run(
        next.lessonId,
        next.status,
        next.videoWatched ? 1 : 0,
        next.bestQuizScore,
        next.latestQuizScore,
        next.quizPassed ? 1 : 0,
        next.mandatoryTestsPassed ? 1 : 0,
        next.visibleTestsPassed ? 1 : 0,
        next.updatedAt,
      );

    return next;
  }

  public getDraft(lessonId: string, exerciseId = 'default'): CodeDraft | null {
    const row = this.db
      .prepare(
        'SELECT * FROM code_drafts WHERE lesson_id = ? AND exercise_id = ?',
      )
      .get(lessonId, exerciseId) as DraftRow | undefined;
    if (!row) return null;
    return {
      lessonId: row.lesson_id,
      exerciseId: row.exercise_id,
      files: JSON.parse(row.files_json) as Record<string, string>,
      updatedAt: row.updated_at,
    };
  }

  public getAllDraftsForLesson(lessonId: string): CodeDraft[] {
    const rows = this.db
      .prepare(
        'SELECT * FROM code_drafts WHERE lesson_id = ? ORDER BY updated_at DESC',
      )
      .all(lessonId) as unknown as DraftRow[];
    return rows.map((row) => ({
      lessonId: row.lesson_id,
      exerciseId: row.exercise_id,
      files: JSON.parse(row.files_json) as Record<string, string>,
      updatedAt: row.updated_at,
    }));
  }

  public saveDraft(
    lessonId: string,
    exerciseId: string,
    files: Record<string, string>,
  ): CodeDraft {
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO code_drafts (lesson_id, exercise_id, files_json, updated_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(lesson_id, exercise_id) DO UPDATE SET
           files_json = excluded.files_json,
           updated_at = excluded.updated_at`,
      )
      .run(lessonId, exerciseId, JSON.stringify(files), now);

    return {
      lessonId,
      exerciseId,
      files,
      updatedAt: now,
    };
  }

  public deleteDraft(lessonId: string, exerciseId?: string): number {
    if (exerciseId) {
      const result = this.db
        .prepare(
          'DELETE FROM code_drafts WHERE lesson_id = ? AND exercise_id = ?',
        )
        .run(lessonId, exerciseId);
      return Number(result.changes);
    }
    const result = this.db
      .prepare('DELETE FROM code_drafts WHERE lesson_id = ?')
      .run(lessonId);
    return Number(result.changes);
  }

  public recordQuizAttempt(attempt: QuizAttempt): void {
    this.db
      .prepare(
        `INSERT INTO quiz_attempts (id, lesson_id, score, passed, answers_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .run(
        attempt.id,
        attempt.lessonId,
        attempt.score,
        attempt.passed ? 1 : 0,
        JSON.stringify(attempt.answers),
        attempt.createdAt,
      );
  }

  public getQuizAttempts(lessonId: string): QuizAttempt[] {
    const rows = this.db
      .prepare(
        'SELECT * FROM quiz_attempts WHERE lesson_id = ? ORDER BY created_at DESC',
      )
      .all(lessonId) as unknown as QuizAttemptRow[];
    return rows.map((row) => ({
      id: row.id,
      lessonId: row.lesson_id,
      score: row.score,
      passed: row.passed === 1,
      answers: JSON.parse(row.answers_json) as Record<string, string | string[]>,
      createdAt: row.created_at,
    }));
  }

  public getNoteBookmark(lessonId: string): NoteBookmark {
    const row = this.db
      .prepare('SELECT * FROM notes_bookmarks WHERE lesson_id = ?')
      .get(lessonId) as NoteRow | undefined;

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
      bookmarked: row.bookmarked === 1,
      updatedAt: row.updated_at,
    };
  }

  public upsertNoteBookmark(
    lessonId: string,
    input: NoteBookmarkUpdateInput,
  ): NoteBookmark {
    const current = this.getNoteBookmark(lessonId);
    const now = new Date().toISOString();
    const next: NoteBookmark = {
      lessonId,
      note: input.note !== undefined ? input.note : current.note,
      bookmarked:
        input.bookmarked !== undefined ? input.bookmarked : current.bookmarked,
      updatedAt: now,
    };

    this.db
      .prepare(
        `INSERT INTO notes_bookmarks (lesson_id, note, bookmarked, updated_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(lesson_id) DO UPDATE SET
           note = excluded.note,
           bookmarked = excluded.bookmarked,
           updated_at = excluded.updated_at`,
      )
      .run(next.lessonId, next.note, next.bookmarked ? 1 : 0, next.updatedAt);

    return next;
  }

  public getPreferences(): UiPreferences {
    const row = this.db
      .prepare('SELECT value_json FROM ui_preferences WHERE key = ?')
      .get(PREFERENCES_KEY) as PrefRow | undefined;

    if (!row) {
      return UiPreferencesSchema.parse({});
    }
    const parsed = UiPreferencesSchema.safeParse(JSON.parse(row.value_json));
    return parsed.success ? parsed.data : UiPreferencesSchema.parse({});
  }

  public updatePreferences(input: UiPreferencesUpdateInput): UiPreferences {
    const current = this.getPreferences();
    const merged = UiPreferencesSchema.parse({
      ...current,
      ...input,
      panelSizes: input.panelSizes ?? current.panelSizes,
    });
    const now = new Date().toISOString();

    this.db
      .prepare(
        `INSERT INTO ui_preferences (key, value_json, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET
           value_json = excluded.value_json,
           updated_at = excluded.updated_at`,
      )
      .run(PREFERENCES_KEY, JSON.stringify(merged), now);

    return merged;
  }

  public logExecution(entry: ExecutionLogInput): void {
    this.db
      .prepare(
        `INSERT INTO execution_logs (
          id, lesson_id, exercise_id, mode, execution_profile, success,
          timed_out, exit_code, duration_ms, visible_passed, visible_total,
          mandatory_passed, mandatory_total, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        entry.id,
        entry.lessonId ?? null,
        entry.exerciseId ?? null,
        entry.mode,
        entry.executionProfile,
        entry.success ? 1 : 0,
        entry.timedOut ? 1 : 0,
        entry.exitCode,
        entry.durationMs,
        entry.visiblePassed,
        entry.visibleTotal,
        entry.mandatoryPassed,
        entry.mandatoryTotal,
        new Date().toISOString(),
      );

    // Keep bounded execution history (SEC-003) so local SQLite stays compact.
    this.db
      .prepare(
        `DELETE FROM execution_logs WHERE id NOT IN (
          SELECT id FROM execution_logs ORDER BY created_at DESC LIMIT 500
        )`,
      )
      .run();
  }

  public exportBackup(): BackupData {
    const lessonProgress = this.getAllProgress();
    const draftRows = this.db
      .prepare('SELECT * FROM code_drafts ORDER BY updated_at DESC')
      .all() as unknown as DraftRow[];
    const codeDrafts: CodeDraft[] = draftRows.map((row) => ({
      lessonId: row.lesson_id,
      exerciseId: row.exercise_id,
      files: JSON.parse(row.files_json) as Record<string, string>,
      updatedAt: row.updated_at,
    }));

    const attemptRows = this.db
      .prepare('SELECT * FROM quiz_attempts ORDER BY created_at DESC')
      .all() as unknown as QuizAttemptRow[];
    const quizAttempts: QuizAttempt[] = attemptRows.map((row) => ({
      id: row.id,
      lessonId: row.lesson_id,
      score: row.score,
      passed: row.passed === 1,
      answers: JSON.parse(row.answers_json) as Record<string, string | string[]>,
      createdAt: row.created_at,
    }));

    const noteRows = this.db
      .prepare('SELECT * FROM notes_bookmarks ORDER BY updated_at DESC')
      .all() as unknown as NoteRow[];
    const notesBookmarks: NoteBookmark[] = noteRows.map((row) => ({
      lessonId: row.lesson_id,
      note: row.note,
      bookmarked: row.bookmarked === 1,
      updatedAt: row.updated_at,
    }));

    const uiPreferences = this.getPreferences();

    return BackupSchema.parse({
      version: '1.0',
      exportedAt: new Date().toISOString(),
      lessonProgress,
      codeDrafts,
      quizAttempts,
      notesBookmarks,
      uiPreferences,
    });
  }

  public importBackup(rawBackup: BackupData): {
    importedProgress: number;
    importedDrafts: number;
    importedQuizAttempts: number;
    importedNotes: number;
  } {
    const backup = BackupSchema.parse(rawBackup);

    this.db.exec('BEGIN IMMEDIATE;');
    try {
      this.db.exec('DELETE FROM lesson_progress;');
      this.db.exec('DELETE FROM code_drafts;');
      this.db.exec('DELETE FROM quiz_attempts;');
      this.db.exec('DELETE FROM notes_bookmarks;');

      const insertProgress = this.db.prepare(
        `INSERT INTO lesson_progress (
          lesson_id, status, video_watched, best_quiz_score, latest_quiz_score,
          quiz_passed, mandatory_tests_passed, visible_tests_passed, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      );
      for (const p of backup.lessonProgress) {
        insertProgress.run(
          p.lessonId,
          p.status,
          p.videoWatched ? 1 : 0,
          p.bestQuizScore,
          p.latestQuizScore,
          p.quizPassed ? 1 : 0,
          p.mandatoryTestsPassed ? 1 : 0,
          p.visibleTestsPassed ? 1 : 0,
          p.updatedAt,
        );
      }

      const insertDraft = this.db.prepare(
        `INSERT INTO code_drafts (lesson_id, exercise_id, files_json, updated_at)
         VALUES (?, ?, ?, ?)`,
      );
      for (const d of backup.codeDrafts) {
        insertDraft.run(
          d.lessonId,
          d.exerciseId,
          JSON.stringify(d.files),
          d.updatedAt,
        );
      }

      const insertAttempt = this.db.prepare(
        `INSERT INTO quiz_attempts (id, lesson_id, score, passed, answers_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
      );
      for (const a of backup.quizAttempts) {
        insertAttempt.run(
          a.id,
          a.lessonId,
          a.score,
          a.passed ? 1 : 0,
          JSON.stringify(a.answers),
          a.createdAt,
        );
      }

      const insertNote = this.db.prepare(
        `INSERT INTO notes_bookmarks (lesson_id, note, bookmarked, updated_at)
         VALUES (?, ?, ?, ?)`,
      );
      for (const n of backup.notesBookmarks) {
        insertNote.run(
          n.lessonId,
          n.note,
          n.bookmarked ? 1 : 0,
          n.updatedAt,
        );
      }

      this.db
        .prepare(
          `INSERT INTO ui_preferences (key, value_json, updated_at)
           VALUES (?, ?, ?)
           ON CONFLICT(key) DO UPDATE SET
             value_json = excluded.value_json,
             updated_at = excluded.updated_at`,
        )
        .run(
          PREFERENCES_KEY,
          JSON.stringify(backup.uiPreferences),
          new Date().toISOString(),
        );

      this.db.exec('COMMIT;');

      return {
        importedProgress: backup.lessonProgress.length,
        importedDrafts: backup.codeDrafts.length,
        importedQuizAttempts: backup.quizAttempts.length,
        importedNotes: backup.notesBookmarks.length,
      };
    } catch (err) {
      this.db.exec('ROLLBACK;');
      throw err;
    }
  }
}
