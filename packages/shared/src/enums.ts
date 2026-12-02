import { z } from 'zod';

export const ImportanceTagSchema = z.enum(['P0', 'P1', 'P2', 'P3']);
export type ImportanceTag = z.infer<typeof ImportanceTagSchema>;

export const LessonStatusSchema = z.enum([
  'not_started',
  'viewed',
  'studied',
  'practiced',
  'mastered',
]);
export type LessonStatus = z.infer<typeof LessonStatusSchema>;

export const ExecutionProfileSchema = z.enum([
  'pure-js',
  'node-core',
  'http-sandbox',
  'express-sandbox',
  'sqlite-lab',
  'local-lab',
]);
export type ExecutionProfile = z.infer<typeof ExecutionProfileSchema>;

export const VerificationLevelSchema = z.enum([
  'METADATA_ONLY',
  'DESCRIPTION_VERIFIED',
  'TRANSCRIPT_VERIFIED',
  'SOURCE_CODE_VERIFIED',
  'CONTENT_REVIEWED',
  'UNVERIFIED',
]);
export type VerificationLevel = z.infer<typeof VerificationLevelSchema>;

export const ExerciseTypeSchema = z.enum([
  'predict-output',
  'implement',
  'complete-code',
  'debug',
  'refactor',
  'build-module',
  'build-api',
  'database-lab',
  'integration',
]);
export type ExerciseType = z.infer<typeof ExerciseTypeSchema>;

export const QuizQuestionTypeSchema = z.enum([
  'multiple-choice',
  'multiple-answer',
  'predict-output',
  'debugging',
  'scenario',
]);
export type QuizQuestionType = z.infer<typeof QuizQuestionTypeSchema>;

export const QuizDifficultySchema = z.enum(['beginner', 'intermediate', 'advanced']);
export type QuizDifficulty = z.infer<typeof QuizDifficultySchema>;

export const MASTERY_QUIZ_THRESHOLDS: Record<ImportanceTag, number | null> = {
  P0: 90,
  P1: 80,
  P2: null,
  P3: null,
};

export function getRequiredQuizScore(importance: ImportanceTag): number | null {
  return MASTERY_QUIZ_THRESHOLDS[importance];
}

export function isQuizScorePassing(importance: ImportanceTag, score: number): boolean {
  const required = getRequiredQuizScore(importance);
  if (required === null) {
    return score >= 60;
  }
  return score >= required;
}

const STATUS_RANK: Record<LessonStatus, number> = {
  not_started: 0,
  viewed: 1,
  studied: 2,
  practiced: 3,
  mastered: 4,
};

export function maxLessonStatus(a: LessonStatus, b: LessonStatus): LessonStatus {
  return STATUS_RANK[a] >= STATUS_RANK[b] ? a : b;
}

export function evaluateLessonMastery(params: {
  importance: ImportanceTag;
  mandatoryTestsPassed: boolean;
  bestQuizScore: number | null;
  currentStatus: LessonStatus;
}): { mastered: boolean; nextStatus: LessonStatus } {
  const { importance, mandatoryTestsPassed, bestQuizScore, currentStatus } = params;
  const requiredScore = getRequiredQuizScore(importance);

  const mastered =
    requiredScore === null
      ? mandatoryTestsPassed
      : mandatoryTestsPassed &&
        bestQuizScore !== null &&
        bestQuizScore >= requiredScore;

  if (mastered) {
    return { mastered: true, nextStatus: 'mastered' };
  }

  if (mandatoryTestsPassed) {
    return {
      mastered: false,
      nextStatus: maxLessonStatus(currentStatus, 'practiced'),
    };
  }

  return { mastered: false, nextStatus: currentStatus };
}
