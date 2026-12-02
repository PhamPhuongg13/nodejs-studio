import fs from 'node:fs';
import path from 'node:path';
import { executeInSandbox } from '../apps/server/src/runner/sandboxRunner.js';

interface VerifyFailure {
  slug: string;
  moduleDir: string;
  stderr: string;
  failedTests: string[];
}

async function main(): Promise<void> {
  const repoRoot = process.cwd();
  const args = process.argv.slice(2);
  const moduleFilter = new Set<string>(args.filter((a) => !a.startsWith('--')));
  const checkUrls = args.includes('--check-urls');

  const indexPath = path.join(repoRoot, 'curriculum/CURRICULUM_INDEX.json');
  const idx = JSON.parse(fs.readFileSync(indexPath, 'utf8')) as {
    modules: Array<{
      id: string;
      dirName: string;
      lessons: Array<{ id: string; slug: string; hasContent: boolean }>;
    }>;
  };

  const targets: Array<{ moduleDir: string; slug: string; lesson: any }> = [];
  for (const mod of idx.modules) {
    if (moduleFilter.size > 0 && !moduleFilter.has(mod.dirName) && !moduleFilter.has(mod.id)) {
      continue;
    }
    for (const item of mod.lessons) {
      const p = path.join(repoRoot, 'curriculum/modules', mod.dirName, `${item.slug}.json`);
      if (!fs.existsSync(p)) continue;
      targets.push({
        moduleDir: mod.dirName,
        slug: item.slug,
        lesson: JSON.parse(fs.readFileSync(p, 'utf8')),
      });
    }
  }

  let totalTests = 0;
  const failures: VerifyFailure[] = [];

  for (let i = 0; i < targets.length; i += 4) {
    await Promise.all(
      targets.slice(i, i + 4).map(async ({ moduleDir, slug, lesson }) => {
        for (const ex of lesson.codeExercises ?? []) {
          const res = await executeInSandbox({
            mode: 'test',
            executionProfile: ex.executionProfile,
            entryFile: ex.entryFile,
            files: ex.referenceSolution,
            visibleTests: ex.visibleTests,
            mandatoryTests: ex.mandatoryTests,
            timeLimitMs: ex.timeLimitMs,
            repoRoot,
          });
          totalTests += res.visibleResults.length + res.mandatoryResults.length;
          const allOk =
            res.exitCode === 0 &&
            !res.timedOut &&
            res.visibleResults.every((t) => t.passed) &&
            res.mandatoryResults.every((t) => t.passed);
          if (!allOk) {
            failures.push({
              slug,
              moduleDir,
              stderr: res.stderr.slice(0, 300),
              failedTests: [...res.visibleResults, ...res.mandatoryResults]
                .filter((t) => !t.passed)
                .map((t) => `${t.id}: ${t.error ?? 'failed'}`),
            });
          }
        }
      }),
    );
  }

  let badVideos: Array<{ vid: string; status: number; slugs: string[] }> = [];
  let badUrls: Array<{ url: string; status: number; slugs: string[] }> = [];

  if (checkUrls) {
    const videoMap = new Map<string, string[]>();
    const urlMap = new Map<string, string[]>();
    for (const { slug, lesson } of targets) {
      const vid = lesson.video?.videoId;
      if (vid) {
        if (!videoMap.has(vid)) videoMap.set(vid, []);
        videoMap.get(vid)!.push(slug);
      }
      for (const r of lesson.readingSources ?? []) {
        if (!urlMap.has(r.url)) urlMap.set(r.url, []);
        urlMap.get(r.url)!.push(slug);
      }
    }

    const vidEntries = [...videoMap.entries()];
    for (let i = 0; i < vidEntries.length; i += 10) {
      await Promise.all(
        vidEntries.slice(i, i + 10).map(async ([vid, slugs]) => {
          try {
            const res = await fetch(
              `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${vid}&format=json`,
              { signal: AbortSignal.timeout(8000) },
            );
            if (!res.ok) badVideos.push({ vid, status: res.status, slugs });
          } catch {
            badVideos.push({ vid, status: -1, slugs });
          }
        }),
      );
    }

    const urlEntries = [...urlMap.entries()];
    for (let i = 0; i < urlEntries.length; i += 12) {
      await Promise.all(
        urlEntries.slice(i, i + 12).map(async ([u, slugs]) => {
          try {
            let res = await fetch(u, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(8000) });
            if (res.status === 405 || res.status === 403) {
              res = await fetch(u, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(8000) });
            }
            if (res.status >= 400) badUrls.push({ url: u, status: res.status, slugs });
          } catch {
            badUrls.push({ url: u, status: -1, slugs });
          }
        }),
      );
    }
  }

  console.log(
    JSON.stringify(
      {
        checkedLessons: targets.length,
        totalTestsExecuted: totalTests,
        failedExercises: failures.length,
        failures,
        ...(checkUrls ? { badVideosCount: badVideos.length, badVideos, badUrlsCount: badUrls.length, badUrls } : {}),
      },
      null,
      2,
    ),
  );

  if (failures.length > 0 || badVideos.length > 0 || badUrls.length > 0) {
    process.exitCode = 1;
  }
}

void main();
