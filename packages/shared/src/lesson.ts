import { z } from 'zod';
import {
  ExecutionProfileSchema,
  ExerciseTypeSchema,
  ImportanceTagSchema,
  QuizDifficultySchema,
  QuizQuestionTypeSchema,
  VerificationLevelSchema,
} from './enums.js';

const HttpUrlSchema = z
  .string()
  .url()
  .refine(
    (val) => val.startsWith('https://') || val.startsWith('http://'),
    'URL must use http:// or https:// protocol',
  );

export const ReadingSourceSchema = z.object({
  title: z.string().min(1),
  url: HttpUrlSchema,
  kind: z.enum(['primary', 'official', 'additional']),
  verifiedAt: z.string().min(1),
  selectionRationale: z.string().min(1),
});
export type ReadingSource = z.infer<typeof ReadingSourceSchema>;

export const VideoChapterSchema = z.object({
  timestampSeconds: z.number().int().nonnegative(),
  label: z.string().min(1),
});
export type VideoChapter = z.infer<typeof VideoChapterSchema>;

export const VideoResourceSchema = z
  .object({
    videoId: z
      .string()
      .regex(/^[A-Za-z0-9_-]{11}$/, 'videoId must be a valid 11-character YouTube ID'),
    url: HttpUrlSchema,
    title: z.string().min(1),
    instructor: z.string().min(1),
    publishedAt: z.string().min(1),
    duration: z.string().min(1),
    language: z.string().min(1),
    subtitlesAvailable: z.union([z.boolean(), z.array(z.string().min(1))]),
    startSeconds: z.number().int().nonnegative().optional(),
    endSeconds: z.number().int().positive().optional(),
    verificationLevel: VerificationLevelSchema,
    selectionReason: z.string().min(1),
    chapters: z.array(VideoChapterSchema).optional(),
  })
  .superRefine((video, ctx) => {
    if (
      video.startSeconds !== undefined &&
      video.endSeconds !== undefined &&
      video.endSeconds <= video.startSeconds
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['endSeconds'],
        message: 'endSeconds must be strictly greater than startSeconds',
      });
    }
  });
export type VideoResource = z.infer<typeof VideoResourceSchema>;

export const ExerciseTestCaseSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().optional(),
  testCode: z.string().min(1),
  timeoutMs: z.number().int().positive().max(8000).optional(),
});
export type ExerciseTestCase = z.infer<typeof ExerciseTestCaseSchema>;

export const CodeExerciseSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1),
    type: ExerciseTypeSchema,
    instructions: z.string().min(1),
    entryFile: z.string().min(1).default('index.js'),
    starterFiles: z
      .record(z.string().min(1), z.string())
      .refine((files) => Object.keys(files).length > 0, 'starterFiles must include at least 1 file'),
    referenceSolution: z
      .record(z.string().min(1), z.string())
      .refine(
        (files) => Object.keys(files).length > 0,
        'referenceSolution must include at least 1 file',
      ),
    visibleTests: z.array(ExerciseTestCaseSchema).min(1),
    mandatoryTests: z.array(ExerciseTestCaseSchema).min(1),
    hints: z.array(z.string().min(1)).min(1),
    executionProfile: ExecutionProfileSchema,
    timeLimitMs: z.number().int().min(500).max(8000).default(4000),
    expectedBehavior: z.string().min(1),
  })
  .superRefine((exercise, ctx) => {
    if (!(exercise.entryFile in exercise.starterFiles)) {
      ctx.addIssue({
        code: 'custom',
        path: ['entryFile'],
        message: `entryFile "${exercise.entryFile}" must exist in starterFiles`,
      });
    }
    if (!(exercise.entryFile in exercise.referenceSolution)) {
      ctx.addIssue({
        code: 'custom',
        path: ['referenceSolution'],
        message: `entryFile "${exercise.entryFile}" must exist in referenceSolution`,
      });
    }
  });
export type CodeExercise = z.infer<typeof CodeExerciseSchema>;

export const QuizOptionSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
});
export type QuizOption = z.infer<typeof QuizOptionSchema>;

export const QuizItemSchema = z
  .object({
    id: z.string().min(1),
    question: z.string().min(1),
    type: QuizQuestionTypeSchema,
    codeSnippet: z.string().optional(),
    options: z.array(QuizOptionSchema).min(2),
    correctAnswer: z.union([z.string().min(1), z.array(z.string().min(1)).min(1)]),
    explanation: z.string().min(1),
    misconceptionNote: z.string().optional(),
    difficulty: QuizDifficultySchema,
    testedConcept: z.string().min(1),
  })
  .superRefine((item, ctx) => {
    const optionIds = new Set<string>();
    for (const opt of item.options) {
      if (optionIds.has(opt.id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['options'],
          message: `Duplicate option id "${opt.id}" in quiz item "${item.id}"`,
        });
      }
      optionIds.add(opt.id);
    }

    const answers = Array.isArray(item.correctAnswer)
      ? item.correctAnswer
      : [item.correctAnswer];

    for (const ans of answers) {
      if (!optionIds.has(ans)) {
        ctx.addIssue({
          code: 'custom',
          path: ['correctAnswer'],
          message: `correctAnswer "${ans}" does not match any option id in quiz item "${item.id}"`,
        });
      }
    }

    if (item.type !== 'multiple-answer' && Array.isArray(item.correctAnswer) && item.correctAnswer.length > 1) {
      ctx.addIssue({
        code: 'custom',
        path: ['correctAnswer'],
        message: `Single-answer question "${item.id}" cannot have multiple correct answers`,
      });
    }
  });
export type QuizItem = z.infer<typeof QuizItemSchema>;

export const QuizPublicItemSchema = z.object({
  id: z.string().min(1),
  question: z.string().min(1),
  type: QuizQuestionTypeSchema,
  codeSnippet: z.string().optional(),
  options: z.array(QuizOptionSchema).min(2),
  difficulty: QuizDifficultySchema,
  testedConcept: z.string().min(1),
});
export type QuizPublicItem = z.infer<typeof QuizPublicItemSchema>;

export const LearnSectionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  content: z.string().min(1),
  calloutType: z.enum(['concept', 'modern-update', 'tip', 'note']).optional(),
});
export type LearnSection = z.infer<typeof LearnSectionSchema>;

export const CodeExampleSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  language: z.string().min(1).default('javascript'),
  code: z.string().min(1),
  explanation: z.string().min(1),
  runnable: z.boolean().optional(),
});
export type CodeExample = z.infer<typeof CodeExampleSchema>;

export const DiagramSchema = z.object({
  title: z.string().min(1),
  kind: z.enum(['ascii', 'svg', 'flow']),
  content: z.string().min(1),
  caption: z.string().optional(),
});
export type Diagram = z.infer<typeof DiagramSchema>;

export const CommonMistakeSchema = z.object({
  title: z.string().min(1),
  wrongCode: z.string().optional(),
  rightCode: z.string().optional(),
  explanation: z.string().min(1),
});
export type CommonMistake = z.infer<typeof CommonMistakeSchema>;

export const LearnContentSchema = z.object({
  whyThisMatters: z.string().min(1),
  sections: z.array(LearnSectionSchema).min(1),
  underTheHood: z.string().min(1).optional(),
  codeExamples: z.array(CodeExampleSchema),
  diagram: DiagramSchema.optional(),
  commonMistakes: z.array(CommonMistakeSchema).min(1),
});
export type LearnContent = z.infer<typeof LearnContentSchema>;

const SlugSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug must be kebab-case lowercase');

export const LessonSchema = z.object({
  id: z.string().min(1),
  moduleId: z.string().min(1),
  order: z.number().int().nonnegative(),
  slug: SlugSchema,
  title: z.string().min(1),
  description: z.string().min(1),
  objectives: z.array(z.string().min(1)).min(1),
  prerequisites: z.array(z.string().min(1)),
  importance: ImportanceTagSchema,
  importanceReason: z.string().min(1),
  estimatedStudyMinutes: z.number().int().positive(),
  learnContent: LearnContentSchema,
  readingSources: z.array(ReadingSourceSchema).min(1),
  video: VideoResourceSchema.nullable(),
  videoStatus: z.enum(['VERIFIED', 'VIDEO_PENDING']).optional(),
  videoSelectionReason: z.string().min(1),
  codeExercises: z.array(CodeExerciseSchema).min(1),
  quiz: z.array(QuizItemSchema).min(1),
  summary: z.union([z.string().min(1), z.array(z.string().min(1)).min(1)]),
  technologyVersions: z.record(z.string().min(1), z.string().min(1)),
  verificationStatus: VerificationLevelSchema,
  lastVerifiedAt: z.string().min(1),
  contentVersion: z.string().min(1),
});
export type Lesson = z.infer<typeof LessonSchema>;

export const LessonPublicSchema = LessonSchema.extend({
  quiz: z.array(QuizPublicItemSchema).min(1),
});
export type LessonPublic = z.infer<typeof LessonPublicSchema>;

export function toPublicLesson(lesson: Lesson): LessonPublic {
  return {
    ...lesson,
    quiz: lesson.quiz.map((item) => ({
      id: item.id,
      question: item.question,
      type: item.type,
      ...(item.codeSnippet !== undefined ? { codeSnippet: item.codeSnippet } : {}),
      options: item.options,
      difficulty: item.difficulty,
      testedConcept: item.testedConcept,
    })),
  };
}
