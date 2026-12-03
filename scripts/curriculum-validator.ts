import fs from 'node:fs';
import path from 'node:path';
import {
  CurriculumIndexSchema,
  LessonSchema,
  type CurriculumIndex,
  type Lesson,
} from '@nodejs-studio/shared';

export interface ValidationReport {
  valid: boolean;
  modulesCount: number;
  indexedLessonsCount: number;
  loadedLessonsCount: number;
  errors: string[];
  warnings: string[];
}

const PLACEHOLDER_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'TODO', regex: /\bTODO\b/ },
  { label: 'TBD', regex: /\bTBD\b/ },
  { label: 'FIXME', regex: /\bFIXME\b/ },
  { label: 'lorem ipsum', regex: /lorem\s+ipsum/i },
  { label: 'placeholder stub', regex: /\b(?:placeholder\s+(?:text|content|lesson|here)|\[placeholder\])\b/i },
  { label: 'standalone placeholder', regex: /^\s*placeholder\s*$/i },
];

function findPlaceholderMatches(text: string): string[] {
  const hits: string[] = [];
  for (const { label, regex } of PLACEHOLDER_PATTERNS) {
    if (regex.test(text)) {
      hits.push(label);
    }
  }
  return hits;
}

function collectProseStrings(lesson: Lesson): Array<{ field: string; text: string }> {
  const entries: Array<{ field: string; text: string }> = [
    { field: 'title', text: lesson.title },
    { field: 'description', text: lesson.description },
    { field: 'importanceReason', text: lesson.importanceReason },
    { field: 'videoSelectionReason', text: lesson.videoSelectionReason },
    { field: 'learnContent.whyThisMatters', text: lesson.learnContent.whyThisMatters },
  ];

  if (lesson.learnContent.underTheHood) {
    entries.push({
      field: 'learnContent.underTheHood',
      text: lesson.learnContent.underTheHood,
    });
  }

  for (const sec of lesson.learnContent.sections) {
    entries.push({ field: `learnContent.sections[${sec.id}].title`, text: sec.title });
    entries.push({ field: `learnContent.sections[${sec.id}].content`, text: sec.content });
  }

  for (const m of lesson.learnContent.commonMistakes) {
    entries.push({ field: `commonMistakes[${m.title}].explanation`, text: m.explanation });
  }

  if (Array.isArray(lesson.summary)) {
    lesson.summary.forEach((s, idx) =>
      entries.push({ field: `summary[${idx}]`, text: s }),
    );
  } else {
    entries.push({ field: 'summary', text: lesson.summary });
  }

  for (const q of lesson.quiz) {
    entries.push({ field: `quiz[${q.id}].question`, text: q.question });
    entries.push({ field: `quiz[${q.id}].explanation`, text: q.explanation });
    if (q.misconceptionNote) {
      entries.push({
        field: `quiz[${q.id}].misconceptionNote`,
        text: q.misconceptionNote,
      });
    }
  }

  for (const ex of lesson.codeExercises) {
    entries.push({ field: `codeExercises[${ex.id}].instructions`, text: ex.instructions });
    entries.push({
      field: `codeExercises[${ex.id}].expectedBehavior`,
      text: ex.expectedBehavior,
    });
  }

  return entries;
}

export function detectPrerequisiteCycles(
  adjacency: Map<string, string[]>,
): string[][] {
  const state = new Map<string, 'visiting' | 'visited'>();
  const stack: string[] = [];
  const cycles: string[][] = [];

  function dfs(node: string): void {
    state.set(node, 'visiting');
    stack.push(node);

    const neighbors = adjacency.get(node) ?? [];
    for (const next of neighbors) {
      if (!adjacency.has(next)) continue;
      const nextState = state.get(next);
      if (nextState === 'visiting') {
        const cycleStart = stack.indexOf(next);
        if (cycleStart !== -1) {
          cycles.push([...stack.slice(cycleStart), next]);
        }
      } else if (!nextState) {
        dfs(next);
      }
    }

    stack.pop();
    state.set(node, 'visited');
  }

  for (const node of adjacency.keys()) {
    if (!state.has(node)) {
      dfs(node);
    }
  }

  return cycles;
}

export interface ValidateCurriculumOptions {
  requireAllLessonFiles?: boolean;
}

export function validateCurriculum(
  curriculumDir: string,
  options: ValidateCurriculumOptions = {},
): ValidationReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  const resolvedDir = path.resolve(curriculumDir);
  const indexPath = path.join(resolvedDir, 'CURRICULUM_INDEX.json');

  if (!fs.existsSync(indexPath)) {
    return {
      valid: false,
      modulesCount: 0,
      indexedLessonsCount: 0,
      loadedLessonsCount: 0,
      errors: [`Missing CURRICULUM_INDEX.json at ${indexPath}`],
      warnings,
    };
  }

  let index: CurriculumIndex;
  try {
    const raw = fs.readFileSync(indexPath, 'utf8');
    index = CurriculumIndexSchema.parse(JSON.parse(raw));
  } catch (err) {
    return {
      valid: false,
      modulesCount: 0,
      indexedLessonsCount: 0,
      loadedLessonsCount: 0,
      errors: [
        `Invalid CURRICULUM_INDEX.json: ${err instanceof Error ? err.message : String(err)}`,
      ],
      warnings,
    };
  }

  const moduleIds = new Set<string>();
  const moduleDirs = new Set<string>();
  const lessonIds = new Set<string>();
  const lessonSlugs = new Set<string>();
  const adjacency = new Map<string, string[]>();

  let indexedLessonsCount = 0;
  let loadedLessonsCount = 0;

  for (const mod of index.modules) {
    if (moduleIds.has(mod.id)) {
      errors.push(`Duplicate module id "${mod.id}" in CURRICULUM_INDEX.json`);
    }
    moduleIds.add(mod.id);

    if (moduleDirs.has(mod.dirName)) {
      errors.push(`Duplicate module dirName "${mod.dirName}" in CURRICULUM_INDEX.json`);
    }
    moduleDirs.add(mod.dirName);

    for (const item of mod.lessons) {
      indexedLessonsCount++;

      if (item.moduleId !== mod.id) {
        errors.push(
          `Lesson "${item.id}" has moduleId "${item.moduleId}" inside module "${mod.id}"`,
        );
      }

      if (lessonIds.has(item.id)) {
        errors.push(`Duplicate lesson id "${item.id}" in CURRICULUM_INDEX.json`);
      }
      lessonIds.add(item.id);

      if (lessonSlugs.has(item.slug)) {
        errors.push(`Duplicate lesson slug "${item.slug}" in CURRICULUM_INDEX.json`);
      }
      lessonSlugs.add(item.slug);

      adjacency.set(item.id, item.prerequisites);

      const indexTextMatches = [
        ...findPlaceholderMatches(item.title),
        ...findPlaceholderMatches(item.description),
      ];
      if (indexTextMatches.length > 0) {
        errors.push(
          `Lesson "${item.id}" index metadata contains placeholder marker(s): ${indexTextMatches.join(', ')}`,
        );
      }
    }
  }

  // Prerequisite integrity & cycle detection
  for (const mod of index.modules) {
    for (const item of mod.lessons) {
      for (const prereq of item.prerequisites) {
        if (prereq === item.id) {
          errors.push(`Lesson "${item.id}" lists itself as a prerequisite`);
        } else if (!lessonIds.has(prereq)) {
          errors.push(
            `Lesson "${item.id}" references missing prerequisite "${prereq}"`,
          );
        }
      }
    }
  }

  const cycles = detectPrerequisiteCycles(adjacency);
  for (const cycle of cycles) {
    errors.push(`Prerequisite cycle detected: ${cycle.join(' -> ')}`);
  }

  // Validate individual lesson files present on disk
  const modulesRoot = path.resolve(resolvedDir, 'modules');

  for (const mod of index.modules) {
    for (const item of mod.lessons) {
      const relPath =
        item.filePath ?? path.posix.join(mod.dirName, `${item.slug}.json`);
      const absPath = path.resolve(modulesRoot, relPath);

      if (!absPath.startsWith(modulesRoot + path.sep)) {
        errors.push(`Lesson "${item.id}" has unsafe filePath "${relPath}"`);
        continue;
      }

      if (!fs.existsSync(absPath)) {
        if (item.hasContent || options.requireAllLessonFiles) {
          errors.push(
            `Missing lesson file for "${item.id}" (${item.slug}) at ${absPath}`,
          );
        } else {
          warnings.push(`Lesson file not yet authored: ${relPath}`);
        }
        continue;
      }

      loadedLessonsCount++;
      let lesson: Lesson;
      try {
        const rawLesson = fs.readFileSync(absPath, 'utf8');
        lesson = LessonSchema.parse(JSON.parse(rawLesson));
      } catch (err) {
        errors.push(
          `Schema validation failed for ${relPath}: ${err instanceof Error ? err.message : String(err)}`,
        );
        continue;
      }

      if (lesson.id !== item.id) {
        errors.push(
          `Lesson file ${relPath} id "${lesson.id}" does not match index id "${item.id}"`,
        );
      }
      if (lesson.slug !== item.slug) {
        errors.push(
          `Lesson file ${relPath} slug "${lesson.slug}" does not match index slug "${item.slug}"`,
        );
      }
      if (lesson.moduleId !== item.moduleId) {
        errors.push(
          `Lesson file ${relPath} moduleId "${lesson.moduleId}" does not match index moduleId "${item.moduleId}"`,
        );
      }
      if (lesson.importance !== item.importance) {
        errors.push(
          `Lesson file ${relPath} importance "${lesson.importance}" does not match index "${item.importance}"`,
        );
      }

      // Check video URL embeds matching videoId when pointing to YouTube
      if (lesson.video) {
        try {
          const videoUrl = new URL(lesson.video.url);
          if (
            videoUrl.hostname.includes('youtube.com') ||
            videoUrl.hostname.includes('youtu.be')
          ) {
            const urlContainsId = lesson.video.url.includes(lesson.video.videoId);
            if (!urlContainsId) {
              errors.push(
                `Lesson "${lesson.id}" video.url does not contain videoId "${lesson.video.videoId}"`,
              );
            }
          }
        } catch {
          errors.push(`Lesson "${lesson.id}" has invalid video.url`);
        }
      } else if (lesson.videoStatus !== 'VIDEO_PENDING') {
        errors.push(`Lesson "${lesson.id}" has no video and is not VIDEO_PENDING`);
      }

      // Check reading sources are specific topic URLs (not bare root domain)
      for (const src of lesson.readingSources) {
        try {
          const parsedUrl = new URL(src.url);
          if (parsedUrl.pathname === '/' || parsedUrl.pathname === '') {
            errors.push(
              `Lesson "${lesson.id}" reading source "${src.title}" links to root homepage (${src.url}); direct topic URL required`,
            );
          }
        } catch {
          errors.push(`Lesson "${lesson.id}" has invalid reading source URL "${src.url}"`);
        }
      }

      // Check quiz explanations & counts
      for (const q of lesson.quiz) {
        if (q.explanation.trim().length < 10) {
          errors.push(
            `Lesson "${lesson.id}" quiz "${q.id}" explanation is too short or missing`,
          );
        }
      }

      // Check placeholders in prose
      for (const { field, text } of collectProseStrings(lesson)) {
        const hits = findPlaceholderMatches(text);
        if (hits.length > 0) {
          errors.push(
            `Lesson "${lesson.id}" field "${field}" contains placeholder marker(s): ${hits.join(', ')}`,
          );
        }
      }
    }
  }

  return {
    valid: errors.length === 0,
    modulesCount: index.modules.length,
    indexedLessonsCount,
    loadedLessonsCount,
    errors,
    warnings,
  };
}
