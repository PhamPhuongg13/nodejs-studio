import { z } from 'zod';
import { ExecutionProfileSchema, ImportanceTagSchema } from './enums.js';

export const LessonIndexItemSchema = z.object({
  id: z.string().min(1),
  moduleId: z.string().min(1),
  order: z.number().int().nonnegative(),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug must be kebab-case lowercase'),
  title: z.string().min(1),
  description: z.string().min(1),
  importance: ImportanceTagSchema,
  prerequisites: z.array(z.string().min(1)),
  estimatedStudyMinutes: z.number().int().positive(),
  executionProfile: ExecutionProfileSchema,
  filePath: z.string().min(1).optional(),
  hasContent: z.boolean().default(false),
});
export type LessonIndexItem = z.infer<typeof LessonIndexItemSchema>;

export const ModuleSummarySchema = z.object({
  id: z.string().min(1),
  number: z.number().int().nonnegative(),
  dirName: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  isMiniProject: z.boolean().default(false),
  lessons: z.array(LessonIndexItemSchema),
});
export type ModuleSummary = z.infer<typeof ModuleSummarySchema>;

export const CurriculumIndexSchema = z.object({
  version: z.string().min(1),
  generatedAt: z.string().min(1),
  modules: z.array(ModuleSummarySchema),
});
export type CurriculumIndex = z.infer<typeof CurriculumIndexSchema>;

export const CurriculumResponseSchema = z.object({
  version: z.string(),
  generatedAt: z.string(),
  totalModules: z.number().int().nonnegative(),
  totalLessons: z.number().int().nonnegative(),
  modules: z.array(ModuleSummarySchema),
});
export type CurriculumResponse = z.infer<typeof CurriculumResponseSchema>;
