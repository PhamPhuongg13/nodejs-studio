import {
  maxLessonStatus,
  type BackupData,
  type CodeDraft,
  type ExecutionMode,
  type ExecutionProfile,
  type LessonProgress,
  type LessonStatus,
  type NoteBookmark,
  type NoteBookmarkUpdateInput,
  type QuizAttempt,
  type UiPreferences,
  type UiPreferencesUpdateInput,
} from '@nodejs-studio/shared';

export type MaybePromise<T> = T | Promise<T>;

export interface ExecutionLogInput {
  id: string;
  lessonId?: string | null;
  exerciseId?: string | null;
  mode: ExecutionMode;
  executionProfile: ExecutionProfile;
  success: boolean;
  timedOut: boolean;
  exitCode: number | null;
  durationMs: number;
  visiblePassed: number;
  visibleTotal: number;
  mandatoryPassed: number;
  mandatoryTotal: number;
}

export interface BackupImportSummary {
  importedProgress: number;
  importedDrafts: number;
  importedQuizAttempts: number;
  importedNotes: number;
}

export interface StudioStore {
  healthCheck(): MaybePromise<{ ok: boolean; journalMode: string; backend?: string }>;
  close(): MaybePromise<void>;
  getAllProgress(): MaybePromise<LessonProgress[]>;
  getLessonProgress(lessonId: string): MaybePromise<LessonProgress | null>;
  upsertLessonProgress(
    lessonId: string,
    patch: Partial<Omit<LessonProgress, 'lessonId' | 'updatedAt'>> & {
      allowDowngrade?: boolean;
    },
  ): MaybePromise<LessonProgress>;
  getDraft(lessonId: string, exerciseId?: string): MaybePromise<CodeDraft | null>;
  getAllDraftsForLesson(lessonId: string): MaybePromise<CodeDraft[]>;
  saveDraft(
    lessonId: string,
    exerciseId: string,
    files: Record<string, string>,
  ): MaybePromise<CodeDraft>;
  deleteDraft(lessonId: string, exerciseId?: string): MaybePromise<number>;
  recordQuizAttempt(attempt: QuizAttempt): MaybePromise<void>;
  getQuizAttempts(lessonId: string): MaybePromise<QuizAttempt[]>;
  getNoteBookmark(lessonId: string): MaybePromise<NoteBookmark>;
  upsertNoteBookmark(
    lessonId: string,
    input: NoteBookmarkUpdateInput,
  ): MaybePromise<NoteBookmark>;
  getPreferences(): MaybePromise<UiPreferences>;
  updatePreferences(input: UiPreferencesUpdateInput): MaybePromise<UiPreferences>;
  logExecution(entry: ExecutionLogInput): MaybePromise<void>;
  exportBackup(): MaybePromise<BackupData>;
  importBackup(rawBackup: BackupData): MaybePromise<BackupImportSummary>;
}

/**
 * Shared monotonic progress merge used identically by both SQLite and Neon Postgres adapters.
 */
export function computeNextLessonProgress(
  lessonId: string,
  existing: LessonProgress | null,
  patch: Partial<Omit<LessonProgress, 'lessonId' | 'updatedAt'>> & {
    allowDowngrade?: boolean;
  },
): LessonProgress {
  const now = new Date().toISOString();
  const base: LessonProgress = existing ?? {
    lessonId,
    status: 'not_started',
    videoWatched: false,
    bestQuizScore: null,
    latestQuizScore: null,
    quizPassed: false,
    mandatoryTestsPassed: false,
    visibleTestsPassed: false,
    updatedAt: now,
  };

  const nextStatus: LessonStatus =
    patch.status !== undefined
      ? patch.allowDowngrade
        ? patch.status
        : maxLessonStatus(base.status, patch.status)
      : base.status;

  return {
    lessonId,
    status: nextStatus,
    videoWatched: patch.videoWatched ?? base.videoWatched,
    bestQuizScore:
      patch.bestQuizScore !== undefined
        ? base.bestQuizScore === null
          ? patch.bestQuizScore
          : patch.bestQuizScore === null
            ? base.bestQuizScore
            : Math.max(base.bestQuizScore, patch.bestQuizScore)
        : base.bestQuizScore,
    latestQuizScore:
      patch.latestQuizScore !== undefined
        ? patch.latestQuizScore
        : base.latestQuizScore,
    quizPassed:
      patch.quizPassed !== undefined
        ? base.quizPassed || patch.quizPassed
        : base.quizPassed,
    mandatoryTestsPassed:
      patch.mandatoryTestsPassed !== undefined
        ? base.mandatoryTestsPassed || patch.mandatoryTestsPassed
        : base.mandatoryTestsPassed,
    visibleTestsPassed:
      patch.visibleTestsPassed !== undefined
        ? base.visibleTestsPassed || patch.visibleTestsPassed
        : base.visibleTestsPassed,
    updatedAt: now,
  };
}
