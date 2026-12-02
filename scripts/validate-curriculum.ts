import path from 'node:path';
import { validateCurriculum } from './curriculum-validator.js';

const args = new Set(process.argv.slice(2));
const requireAll = args.has('--require-all');
const curriculumDir =
  process.env.CURRICULUM_DIR ??
  path.resolve(import.meta.dirname, '..', 'curriculum');

const report = validateCurriculum(curriculumDir, {
  requireAllLessonFiles: requireAll,
});

console.log(
  `[validate-curriculum] Modules: ${report.modulesCount}, Indexed lessons: ${report.indexedLessonsCount}, Loaded lesson JSONs: ${report.loadedLessonsCount}`,
);

if (report.warnings.length > 0) {
  console.log(`[validate-curriculum] Warnings (${report.warnings.length}):`);
  for (const w of report.warnings.slice(0, 20)) {
    console.log(`  - ${w}`);
  }
  if (report.warnings.length > 20) {
    console.log(`  ... and ${report.warnings.length - 20} more warnings`);
  }
}

if (!report.valid) {
  console.error(`[validate-curriculum] FAILED with ${report.errors.length} error(s):`);
  for (const err of report.errors) {
    console.error(`  x ${err}`);
  }
  process.exit(1);
}

console.log('[validate-curriculum] PASSED');
