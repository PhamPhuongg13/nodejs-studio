import fs from 'node:fs';
import path from 'node:path';
import { executeInSandbox } from '../apps/server/src/runner/sandboxRunner.js';

const index = JSON.parse(fs.readFileSync('curriculum/CURRICULUM_INDEX.json', 'utf8'));
const targetModules = new Set(['14-automated-testing', '15-production-docker-cicd']);
const entries = index.modules.flatMap((module: any) => module.lessons.map((lesson: any) => ({ module, lesson })))
  .filter(({ module, lesson }: any) => targetModules.has(module.id) || ['ts-build-tsx-monorepo-scripts', 'ts-migration-express-lab'].includes(lesson.id));
let passed = 0;
for (const { module, lesson } of entries) {
  const file = path.join('curriculum/modules', module.id, lesson.id + '.json');
  if (!fs.existsSync(file)) {
    console.log(`MISSING ${lesson.id}`);
    continue;
  }
  const content = JSON.parse(fs.readFileSync(file, 'utf8'));
  const exercise = content.codeExercises[0];
  const result = await executeInSandbox({
    mode: 'test', executionProfile: exercise.executionProfile, entryFile: exercise.entryFile,
    files: exercise.referenceSolution, visibleTests: exercise.visibleTests,
    mandatoryTests: exercise.mandatoryTests, timeLimitMs: exercise.timeLimitMs, repoRoot: process.cwd(),
  });
  const cases = [...(result.visibleResults ?? []), ...(result.mandatoryResults ?? [])];
  const ok = cases.length === exercise.visibleTests.length + exercise.mandatoryTests.length && cases.every((test: any) => test.passed);
  if (ok) passed++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${lesson.id} ${cases.filter((test: any) => test.passed).length}/${cases.length}`);
  if (!ok) console.log(JSON.stringify(result, null, 2).slice(0, 6000));
}
console.log(`SUMMARY ${passed}/${entries.length}`);
if (passed !== entries.length) process.exitCode = 1;
