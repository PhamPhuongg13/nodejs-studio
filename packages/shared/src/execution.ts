import { z } from 'zod';
import { ExecutionProfileSchema } from './enums.js';
import { ExerciseTestCaseSchema } from './lesson.js';

const MAX_FILES_COUNT = 20;
const MAX_TOTAL_CODE_BYTES = 256 * 1024;

export function isSafeRelativeFilePath(filePath: string): boolean {
  if (!filePath || filePath.length > 200) return false;
  if (filePath.includes('\0') || filePath.includes('\\')) return false;
  if (filePath.startsWith('/')) return false;
  const segments = filePath.split('/');
  if (segments.some((seg) => seg === '' || seg === '.' || seg === '..')) {
    return false;
  }
  return true;
}

export const SafeWorkspaceFilesSchema = z
  .record(z.string().min(1), z.string())
  .superRefine((files, ctx) => {
    const entries = Object.entries(files);
    if (entries.length === 0) {
      ctx.addIssue({
        code: 'custom',
        message: 'files must contain at least one file',
      });
      return;
    }
    if (entries.length > MAX_FILES_COUNT) {
      ctx.addIssue({
        code: 'custom',
        message: `files cannot exceed ${MAX_FILES_COUNT} entries`,
      });
    }

    let totalBytes = 0;
    for (const [fileName, content] of entries) {
      if (!isSafeRelativeFilePath(fileName)) {
        ctx.addIssue({
          code: 'custom',
          path: [fileName],
          message: `Unsafe relative file path: "${fileName}"`,
        });
      }
      totalBytes += Buffer.byteLength(content, 'utf8');
    }

    if (totalBytes > MAX_TOTAL_CODE_BYTES) {
      ctx.addIssue({
        code: 'custom',
        message: `Total file payload exceeds ${MAX_TOTAL_CODE_BYTES} bytes`,
      });
    }
  });

export const ExecutionModeSchema = z.enum(['run', 'test']);
export type ExecutionMode = z.infer<typeof ExecutionModeSchema>;

export const ExecutionRequestSchema = z
  .object({
    lessonId: z.string().min(1).optional(),
    exerciseId: z.string().min(1).optional(),
    mode: ExecutionModeSchema.default('run'),
    entryFile: z.string().min(1).default('index.js'),
    files: SafeWorkspaceFilesSchema,
    executionProfile: ExecutionProfileSchema.optional(),
    timeLimitMs: z.number().int().min(500).max(8000).optional(),
    visibleTests: z.array(ExerciseTestCaseSchema).optional(),
    mandatoryTests: z.array(ExerciseTestCaseSchema).optional(),
  })
  .superRefine((req, ctx) => {
    if (!isSafeRelativeFilePath(req.entryFile)) {
      ctx.addIssue({
        code: 'custom',
        path: ['entryFile'],
        message: `Unsafe entryFile path: "${req.entryFile}"`,
      });
    }
    if (!(req.entryFile in req.files)) {
      ctx.addIssue({
        code: 'custom',
        path: ['entryFile'],
        message: `entryFile "${req.entryFile}" must exist in files`,
      });
    }
  });
export type ExecutionRequest = z.infer<typeof ExecutionRequestSchema>;

export const ExecutionTestCaseResultSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  visibility: z.enum(['visible', 'mandatory']),
  passed: z.boolean(),
  durationMs: z.number().nonnegative(),
  error: z.string().optional(),
  expected: z.string().optional(),
  actual: z.string().optional(),
});
export type ExecutionTestCaseResult = z.infer<typeof ExecutionTestCaseResultSchema>;

export const ExecutionSummarySchema = z.object({
  totalTests: z.number().int().nonnegative(),
  passedTests: z.number().int().nonnegative(),
  visiblePassed: z.number().int().nonnegative(),
  visibleTotal: z.number().int().nonnegative(),
  mandatoryPassed: z.number().int().nonnegative(),
  mandatoryTotal: z.number().int().nonnegative(),
  allMandatoryPassed: z.boolean(),
});
export type ExecutionSummary = z.infer<typeof ExecutionSummarySchema>;

export const ExecutionResultSchema = z.object({
  runId: z.string().min(1),
  mode: ExecutionModeSchema,
  executionProfile: ExecutionProfileSchema,
  success: z.boolean(),
  exitCode: z.number().int().nullable(),
  signal: z.string().nullable(),
  timedOut: z.boolean(),
  stdout: z.string(),
  stderr: z.string(),
  truncated: z.boolean(),
  durationMs: z.number().nonnegative(),
  visibleResults: z.array(ExecutionTestCaseResultSchema),
  mandatoryResults: z.array(ExecutionTestCaseResultSchema),
  summary: ExecutionSummarySchema,
});
export type ExecutionResult = z.infer<typeof ExecutionResultSchema>;
