import { z } from 'zod';
import { ImportanceTagSchema, LessonStatusSchema } from './enums.js';

export const LessonProgressSchema = z.object({
  lessonId: z.string().min(1),
  status: LessonStatusSchema,
  videoWatched: z.boolean(),
  bestQuizScore: z.number().min(0).max(100).nullable(),
  latestQuizScore: z.number().min(0).max(100).nullable(),
  quizPassed: z.boolean(),
  mandatoryTestsPassed: z.boolean(),
  visibleTestsPassed: z.boolean(),
  updatedAt: z.string().min(1),
});
export type LessonProgress = z.infer<typeof LessonProgressSchema>;

export const ProgressUpdateInputSchema = z.object({
  status: LessonStatusSchema.optional(),
  videoWatched: z.boolean().optional(),
  mandatoryTestsPassed: z.boolean().optional(),
  visibleTestsPassed: z.boolean().optional(),
  setLastOpened: z.boolean().optional(),
});
export type ProgressUpdateInput = z.infer<typeof ProgressUpdateInputSchema>;

export const ProgressStatsSchema = z.object({
  totalLessons: z.number().int().nonnegative(),
  viewedCount: z.number().int().nonnegative(),
  studiedCount: z.number().int().nonnegative(),
  practicedCount: z.number().int().nonnegative(),
  masteredCount: z.number().int().nonnegative(),
  p0Total: z.number().int().nonnegative(),
  p0Mastered: z.number().int().nonnegative(),
  p1Total: z.number().int().nonnegative(),
  p1Mastered: z.number().int().nonnegative(),
});
export type ProgressStats = z.infer<typeof ProgressStatsSchema>;

export const ProgressOverviewSchema = z.object({
  lessons: z.record(z.string(), LessonProgressSchema),
  lastOpenedLessonId: z.string().nullable(),
  stats: ProgressStatsSchema,
});
export type ProgressOverview = z.infer<typeof ProgressOverviewSchema>;

export const CodeDraftSchema = z.object({
  lessonId: z.string().min(1),
  exerciseId: z.string().min(1),
  files: z.record(z.string().min(1), z.string()),
  updatedAt: z.string().min(1),
});
export type CodeDraft = z.infer<typeof CodeDraftSchema>;

export const CodeDraftUpdateInputSchema = z.object({
  exerciseId: z.string().min(1).default('default'),
  files: z.record(z.string().min(1), z.string()),
});
export type CodeDraftUpdateInput = z.infer<typeof CodeDraftUpdateInputSchema>;

export const QuizAnswerValueSchema = z.union([
  z.string().min(1),
  z.array(z.string().min(1)),
]);
export type QuizAnswerValue = z.infer<typeof QuizAnswerValueSchema>;

export const QuizSubmissionRequestSchema = z.object({
  answers: z.record(z.string().min(1), QuizAnswerValueSchema),
});
export type QuizSubmissionRequest = z.infer<typeof QuizSubmissionRequestSchema>;

export const QuizQuestionResultSchema = z.object({
  questionId: z.string().min(1),
  isCorrect: z.boolean(),
  userAnswer: QuizAnswerValueSchema.nullable(),
  correctAnswer: QuizAnswerValueSchema,
  explanation: z.string().min(1),
  misconceptionNote: z.string().optional(),
  testedConcept: z.string().min(1),
});
export type QuizQuestionResult = z.infer<typeof QuizQuestionResultSchema>;

export const QuizAttemptSchema = z.object({
  id: z.string().min(1),
  lessonId: z.string().min(1),
  score: z.number().min(0).max(100),
  passed: z.boolean(),
  answers: z.record(z.string(), QuizAnswerValueSchema),
  createdAt: z.string().min(1),
});
export type QuizAttempt = z.infer<typeof QuizAttemptSchema>;

export const QuizSubmissionResponseSchema = z.object({
  attemptId: z.string().min(1),
  lessonId: z.string().min(1),
  importance: ImportanceTagSchema,
  score: z.number().min(0).max(100),
  bestQuizScore: z.number().min(0).max(100),
  totalQuestions: z.number().int().positive(),
  correctCount: z.number().int().nonnegative(),
  passed: z.boolean(),
  requiredScore: z.number().nullable(),
  mandatoryTestsPassed: z.boolean(),
  mastered: z.boolean(),
  status: LessonStatusSchema,
  results: z.array(QuizQuestionResultSchema),
});
export type QuizSubmissionResponse = z.infer<typeof QuizSubmissionResponseSchema>;

export const NoteBookmarkSchema = z.object({
  lessonId: z.string().min(1),
  note: z.string(),
  bookmarked: z.boolean(),
  updatedAt: z.string().min(1),
});
export type NoteBookmark = z.infer<typeof NoteBookmarkSchema>;

export const NoteBookmarkUpdateInputSchema = z.object({
  note: z.string().max(50_000).optional(),
  bookmarked: z.boolean().optional(),
});
export type NoteBookmarkUpdateInput = z.infer<typeof NoteBookmarkUpdateInputSchema>;

export const PanelSizesSchema = z.object({
  sidebar: z.number().min(10).max(45),
  learn: z.number().min(20).max(75),
  workspace: z.number().min(20).max(75),
});
export type PanelSizes = z.infer<typeof PanelSizesSchema>;

export const UiPreferencesSchema = z.object({
  theme: z.enum(['light', 'dark']).default('light'),
  focusMode: z.boolean().default(false),
  focusP0P1: z.boolean().default(false),
  panelSizes: PanelSizesSchema.default({
    sidebar: 18,
    learn: 36,
    workspace: 46,
  }),
  activeRightTab: z.enum(['video', 'code', 'quiz']).default('code'),
  lastOpenedLessonId: z.string().nullable().default(null),
});
export type UiPreferences = z.infer<typeof UiPreferencesSchema>;

export const UiPreferencesUpdateInputSchema = UiPreferencesSchema.partial();
export type UiPreferencesUpdateInput = z.infer<typeof UiPreferencesUpdateInputSchema>;

export const BackupSchema = z.object({
  version: z.literal('1.0'),
  exportedAt: z.string().min(1),
  lessonProgress: z.array(LessonProgressSchema),
  codeDrafts: z.array(CodeDraftSchema),
  quizAttempts: z.array(QuizAttemptSchema),
  notesBookmarks: z.array(NoteBookmarkSchema),
  uiPreferences: UiPreferencesSchema,
});
export type BackupData = z.infer<typeof BackupSchema>;
