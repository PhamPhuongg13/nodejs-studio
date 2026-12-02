import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { afterEach, describe, expect, it } from 'vitest';
import { createConfig } from '../apps/server/src/config.js';
import { StudioDatabase } from '../apps/server/src/db/database.js';

const tempDirs: string[] = [];

function createTempDbPath(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nodejs-studio-db-test-'));
  tempDirs.push(dir);
  return path.join(dir, 'test.db');
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('StudioDatabase (node:sqlite WAL persistence)', () => {
  it('enables WAL mode and passes healthCheck', () => {
    const dbPath = createTempDbPath();
    const db = new StudioDatabase(dbPath);
    const health = db.healthCheck();
    expect(health.ok).toBe(true);
    expect(health.journalMode.toLowerCase()).toBe('wal');
    db.close();
  });

  it('persists lesson progress, drafts, notes, and preferences across DB reopen', () => {
    const dbPath = createTempDbPath();
    const db1 = new StudioDatabase(dbPath);

    db1.upsertLessonProgress('lesson-01', {
      status: 'studied',
      videoWatched: true,
      bestQuizScore: 85,
      latestQuizScore: 85,
      quizPassed: true,
    });
    // Monotonic status should not downgrade studied -> viewed
    const afterAttempt = db1.upsertLessonProgress('lesson-01', {
      status: 'viewed',
    });
    expect(afterAttempt.status).toBe('studied');

    db1.saveDraft('lesson-01', 'ex-1', {
      'index.js': 'console.log("persisted draft");',
    });
    db1.upsertNoteBookmark('lesson-01', {
      note: 'Microtasks run before macrotasks',
      bookmarked: true,
    });
    db1.updatePreferences({
      theme: 'dark',
      focusMode: true,
      lastOpenedLessonId: 'lesson-01',
    });
    db1.close();

    // Reopen fresh instance against the same SQLite file
    const db2 = new StudioDatabase(dbPath);
    const prog = db2.getLessonProgress('lesson-01');
    expect(prog?.status).toBe('studied');
    expect(prog?.videoWatched).toBe(true);
    expect(prog?.bestQuizScore).toBe(85);

    const draft = db2.getDraft('lesson-01', 'ex-1');
    expect(draft?.files['index.js']).toBe('console.log("persisted draft");');

    const note = db2.getNoteBookmark('lesson-01');
    expect(note.note).toBe('Microtasks run before macrotasks');
    expect(note.bookmarked).toBe(true);

    const prefs = db2.getPreferences();
    expect(prefs.theme).toBe('dark');
    expect(prefs.focusMode).toBe(true);
    expect(prefs.lastOpenedLessonId).toBe('lesson-01');
    db2.close();
  });

  it('exports and imports backup atomically', () => {
    const dbPath = createTempDbPath();
    const db = new StudioDatabase(dbPath);

    db.upsertLessonProgress('l-1', {
      status: 'mastered',
      mandatoryTestsPassed: true,
      bestQuizScore: 100,
      latestQuizScore: 100,
      quizPassed: true,
    });
    db.saveDraft('l-1', 'ex-1', { 'index.js': 'export const a = 1;' });
    db.recordQuizAttempt({
      id: 'att-1',
      lessonId: 'l-1',
      score: 100,
      passed: true,
      answers: { q1: 'a' },
      createdAt: new Date().toISOString(),
    });
    db.upsertNoteBookmark('l-1', { note: 'Keep me', bookmarked: true });

    const backup = db.exportBackup();
    expect(backup.lessonProgress).toHaveLength(1);
    expect(backup.codeDrafts).toHaveLength(1);
    expect(backup.quizAttempts).toHaveLength(1);
    expect(backup.notesBookmarks).toHaveLength(1);

    // Clear and restore into a brand new DB
    const dbPath2 = createTempDbPath();
    const db2 = new StudioDatabase(dbPath2);
    const summary = db2.importBackup(backup);
    expect(summary).toEqual({
      importedProgress: 1,
      importedDrafts: 1,
      importedQuizAttempts: 1,
      importedNotes: 1,
    });
    expect(db2.getLessonProgress('l-1')?.status).toBe('mastered');
    expect(db2.getDraft('l-1', 'ex-1')?.files['index.js']).toBe('export const a = 1;');
    expect(db2.getQuizAttempts('l-1')).toHaveLength(1);
    expect(db2.getNoteBookmark('l-1').bookmarked).toBe(true);

    db.close();
    db2.close();
  });

  it('caps execution_logs at 500 rows (SEC-003) and enforces loopback-only config by default (SEC-002)', () => {
    const dbPath = createTempDbPath();
    const db = new StudioDatabase(dbPath);
    for (let i = 0; i < 505; i++) {
      db.logExecution({
        id: `run-${String(i).padStart(4, '0')}`,
        lessonId: 'l-1',
        exerciseId: 'ex-1',
        mode: 'test',
        executionProfile: 'pure-js',
        success: true,
        timedOut: false,
        exitCode: 0,
        durationMs: 5,
        visiblePassed: 1,
        visibleTotal: 1,
        mandatoryPassed: 1,
        mandatoryTotal: 1,
      });
    }
    db.close();
    // Verify execution_logs never exceeds 500 (SEC-003)
    const raw = new DatabaseSync(dbPath);
    const countRow = raw.prepare('SELECT COUNT(*) AS c FROM execution_logs').get() as { c: number };
    expect(countRow.c).toBe(500);
    raw.close();

    expect(() => createConfig({ host: '0.0.0.0' })).toThrow(/Refusing non-loopback HOST/);
    expect(createConfig({ host: '127.0.0.1' }).host).toBe('127.0.0.1');
  });
});
