import fs from 'node:fs';
import path from 'node:path';
import {
  CurriculumIndexSchema,
  LessonSchema,
  type CurriculumIndex,
  type Lesson,
  type LessonIndexItem,
  type ModuleSummary,
} from '@nodejs-studio/shared';

interface CachedIndex {
  mtimeMs: number;
  index: CurriculumIndex;
  bySlug: Map<string, { module: ModuleSummary; item: LessonIndexItem }>;
  byId: Map<string, { module: ModuleSummary; item: LessonIndexItem }>;
}

interface CachedLesson {
  mtimeMs: number;
  lesson: Lesson;
}

const EMPTY_INDEX: CurriculumIndex = {
  version: '0.0.0',
  generatedAt: new Date(0).toISOString(),
  modules: [],
};

export class CurriculumLoader {
  private readonly curriculumDir: string;
  private cachedIndex: CachedIndex | null = null;
  private readonly lessonCache = new Map<string, CachedLesson>();

  constructor(curriculumDir: string) {
    this.curriculumDir = path.resolve(curriculumDir);
  }

  public invalidateCache(): void {
    this.cachedIndex = null;
    this.lessonCache.clear();
  }

  private loadIndexInternal(): CachedIndex {
    const indexPath = path.join(this.curriculumDir, 'CURRICULUM_INDEX.json');
    if (!fs.existsSync(indexPath)) {
      return {
        mtimeMs: -1,
        index: EMPTY_INDEX,
        bySlug: new Map(),
        byId: new Map(),
      };
    }

    const stat = fs.statSync(indexPath);
    if (this.cachedIndex && this.cachedIndex.mtimeMs === stat.mtimeMs) {
      return this.cachedIndex;
    }

    const raw = fs.readFileSync(indexPath, 'utf8');
    const parsed = CurriculumIndexSchema.parse(JSON.parse(raw));
    const bySlug = new Map<string, { module: ModuleSummary; item: LessonIndexItem }>();
    const byId = new Map<string, { module: ModuleSummary; item: LessonIndexItem }>();

    for (const mod of parsed.modules) {
      for (const item of mod.lessons) {
        bySlug.set(item.slug, { module: mod, item });
        byId.set(item.id, { module: mod, item });
      }
    }

    this.cachedIndex = {
      mtimeMs: stat.mtimeMs,
      index: parsed,
      bySlug,
      byId,
    };
    return this.cachedIndex;
  }

  public getCurriculumIndex(): CurriculumIndex {
    return this.loadIndexInternal().index;
  }

  public getLessonMetaById(
    lessonId: string,
  ): { module: ModuleSummary; item: LessonIndexItem } | null {
    return this.loadIndexInternal().byId.get(lessonId) ?? null;
  }

  public getLessonMetaBySlug(
    slug: string,
  ): { module: ModuleSummary; item: LessonIndexItem } | null {
    return this.loadIndexInternal().bySlug.get(slug) ?? null;
  }

  private resolveSafeModuleFile(relativeFilePath: string): string | null {
    const modulesRoot = path.resolve(this.curriculumDir, 'modules');
    const resolved = path.resolve(modulesRoot, relativeFilePath);
    if (!resolved.startsWith(modulesRoot + path.sep)) {
      return null;
    }
    return resolved;
  }

  private loadLessonFromMeta(
    module: ModuleSummary,
    item: LessonIndexItem,
  ): Lesson | null {
    const relativePath =
      item.filePath ?? path.posix.join(module.dirName, `${item.slug}.json`);
    const absPath = this.resolveSafeModuleFile(relativePath);
    if (!absPath || !fs.existsSync(absPath)) {
      return null;
    }

    const stat = fs.statSync(absPath);
    const cached = this.lessonCache.get(absPath);
    if (cached && cached.mtimeMs === stat.mtimeMs) {
      return cached.lesson;
    }

    const raw = fs.readFileSync(absPath, 'utf8');
    const lesson = LessonSchema.parse(JSON.parse(raw));
    this.lessonCache.set(absPath, { mtimeMs: stat.mtimeMs, lesson });
    return lesson;
  }

  public getLessonBySlug(slug: string): Lesson | null {
    const found = this.getLessonMetaBySlug(slug);
    if (!found) return null;
    return this.loadLessonFromMeta(found.module, found.item);
  }

  public getLessonById(lessonId: string): Lesson | null {
    const found = this.getLessonMetaById(lessonId);
    if (!found) return null;
    return this.loadLessonFromMeta(found.module, found.item);
  }
}
