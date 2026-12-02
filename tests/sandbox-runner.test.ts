import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { resolveRepoRoot } from '../apps/server/src/config.js';
import { executeInSandbox } from '../apps/server/src/runner/sandboxRunner.js';

const repoRoot = resolveRepoRoot();
const tempBaseDirs: string[] = [];

function createSandboxTempBase(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nodejs-studio-runner-test-'));
  tempBaseDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempBaseDirs.length > 0) {
    const dir = tempBaseDirs.pop();
    if (dir) fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('Isolated Code Execution Engine (T-007)', () => {
  it('blocks reading host files (/etc/passwd) and leaks zero host env vars', async () => {
    const tempBaseDir = createSandboxTempBase();
    process.env.SUPER_SECRET_HOST_KEY = 'top-secret-do-not-leak';

    const res = await executeInSandbox({
      mode: 'run',
      executionProfile: 'pure-js',
      entryFile: 'index.js',
      files: {
        'index.js': `
          import fs from 'node:fs';
          console.log('ENV_KEYS:' + JSON.stringify(Object.keys(process.env).sort()));
          console.log('SECRET:' + String(process.env.SUPER_SECRET_HOST_KEY));
          try {
            fs.readFileSync('/etc/passwd', 'utf8');
            console.log('READ_PASSWD:UNEXPECTED_OK');
          } catch (err) {
            console.log('READ_PASSWD_ERR:' + err.code);
          }
        `,
      },
      repoRoot,
      tempBaseDir,
    });

    delete process.env.SUPER_SECRET_HOST_KEY;

    expect(res.success).toBe(true);
    expect(res.stdout).toContain('ENV_KEYS:["NODE_ENV","PATH"]');
    expect(res.stdout).toContain('SECRET:undefined');
    expect(res.stdout).toContain('READ_PASSWD_ERR:ERR_ACCESS_DENIED');
    expect(fs.readdirSync(tempBaseDir)).toHaveLength(0);
  });

  it('blocks filesystem writes in pure-js profile and blocks writing outside workspace in node-core', async () => {
    const tempBaseDir = createSandboxTempBase();

    const pureJsRes = await executeInSandbox({
      mode: 'run',
      executionProfile: 'pure-js',
      entryFile: 'index.js',
      files: {
        'index.js': `
          import fs from 'node:fs';
          try {
            fs.writeFileSync('out.txt', 'data');
            console.log('WRITE:OK');
          } catch (err) {
            console.log('WRITE_ERR:' + err.code);
          }
        `,
      },
      repoRoot,
      tempBaseDir,
    });

    expect(pureJsRes.stdout).toContain('WRITE_ERR:ERR_ACCESS_DENIED');

    const nodeCoreEscape = await executeInSandbox({
      mode: 'run',
      executionProfile: 'node-core',
      entryFile: 'index.js',
      files: {
        'index.js': `
          import fs from 'node:fs';
          try {
            fs.writeFileSync('/tmp/escape-attempt.txt', 'nope');
            console.log('ESCAPE:OK');
          } catch (err) {
            console.log('ESCAPE_ERR:' + err.code);
          }
        `,
      },
      repoRoot,
      tempBaseDir,
    });

    expect(nodeCoreEscape.stdout).toContain('ESCAPE_ERR:ERR_ACCESS_DENIED');
    expect(fs.readdirSync(tempBaseDir)).toHaveLength(0);
  });

  it('blocks child_process, worker_threads, and outbound network in pure-js/node-core', async () => {
    const tempBaseDir = createSandboxTempBase();

    const res = await executeInSandbox({
      mode: 'run',
      executionProfile: 'pure-js',
      entryFile: 'index.js',
      files: {
        'index.js': `
          import cp from 'node:child_process';
          import http from 'node:http';
          import net from 'node:net';
          import { Worker } from 'node:worker_threads';

          for (const [label, fn] of [
            ['cp', () => cp.execSync('whoami')],
            ['worker', () => new Worker('console.log(1)', { eval: true })],
            ['http', () => http.get('http://example.com')],
            ['net', () => net.connect(80, '1.1.1.1')],
            ['fetch', () => fetch('https://example.com')],
          ]) {
            try {
              const out = fn();
              if (out && typeof out.then === 'function') await out;
              console.log(label + ':ALLOWED');
            } catch (err) {
              console.log(label + ':BLOCKED:' + err.code);
            }
          }
        `,
      },
      repoRoot,
      tempBaseDir,
    });

    expect(res.success).toBe(true);
    expect(res.stdout).toContain('cp:BLOCKED:');
    expect(res.stdout).toContain('worker:BLOCKED:');
    expect(res.stdout).toContain('http:BLOCKED:ERR_SANDBOX_NETWORK_BLOCKED');
    expect(res.stdout).toContain('net:BLOCKED:ERR_SANDBOX_NETWORK_BLOCKED');
    expect(res.stdout).toContain('fetch:BLOCKED:ERR_SANDBOX_NETWORK_BLOCKED');
  });

  it('terminates infinite loops via wall-clock timeout and cleans up temp workspace', async () => {
    const tempBaseDir = createSandboxTempBase();

    const res = await executeInSandbox({
      mode: 'run',
      executionProfile: 'pure-js',
      entryFile: 'index.js',
      timeLimitMs: 600,
      files: {
        'index.js': 'while (true) {}',
      },
      repoRoot,
      tempBaseDir,
    });

    expect(res.success).toBe(false);
    expect(res.timedOut).toBe(true);
    expect(res.stderr).toContain('Sandbox Timeout');
    expect(fs.readdirSync(tempBaseDir)).toHaveLength(0);
  });

  it('truncates oversized stdout cleanly at 64KB cap', async () => {
    const tempBaseDir = createSandboxTempBase();

    const res = await executeInSandbox({
      mode: 'run',
      executionProfile: 'pure-js',
      entryFile: 'index.js',
      files: {
        'index.js': `
          const chunk = 'A'.repeat(1024);
          for (let i = 0; i < 100; i++) {
            process.stdout.write(chunk);
          }
        `,
      },
      repoRoot,
      tempBaseDir,
    });

    expect(res.success).toBe(true);
    expect(res.truncated).toBe(true);
    expect(Buffer.byteLength(res.stdout, 'utf8')).toBeLessThanOrEqual(64 * 1024);
  });

  it('runs real async/Promise visible and mandatory tests in pure-js profile', async () => {
    const tempBaseDir = createSandboxTempBase();

    const res = await executeInSandbox({
      mode: 'test',
      executionProfile: 'pure-js',
      entryFile: 'index.js',
      files: {
        'index.js': `
          export async function runOrder() {
            const log = [];
            log.push('sync-1');
            setTimeout(() => log.push('macrotask'), 0);
            Promise.resolve().then(() => log.push('microtask'));
            log.push('sync-2');
            await new Promise((r) => setTimeout(r, 10));
            return log;
          }
        `,
      },
      visibleTests: [
        {
          id: 'vis-1',
          name: 'Microtask executes before macrotask',
          testCode: `
            const mod = await importEntry();
            const order = await mod.runOrder();
            assert.deepEqual(order, ['sync-1', 'sync-2', 'microtask', 'macrotask']);
          `,
        },
      ],
      mandatoryTests: [
        {
          id: 'mand-1',
          name: 'Returns exact 4-step sequence',
          testCode: `
            const mod = await importEntry();
            const order = await mod.runOrder();
            assert.equal(order.length, 4);
            assert.equal(order[2], 'microtask');
          `,
        },
      ],
      repoRoot,
      tempBaseDir,
    });

    expect(res.success).toBe(true);
    expect(res.summary.visiblePassed).toBe(1);
    expect(res.summary.mandatoryPassed).toBe(1);
    expect(res.summary.allMandatoryPassed).toBe(true);
  });

  it('runs real node:fs exercises in node-core and node:sqlite in sqlite-lab', async () => {
    const tempBaseDir = createSandboxTempBase();

    const fsRes = await executeInSandbox({
      mode: 'test',
      executionProfile: 'node-core',
      entryFile: 'index.js',
      files: {
        'index.js': `
          import fs from 'node:fs/promises';
          export async function saveConfig(name, data) {
            await fs.writeFile(name, JSON.stringify(data), 'utf8');
            const raw = await fs.readFile(name, 'utf8');
            return JSON.parse(raw);
          }
        `,
      },
      visibleTests: [
        {
          id: 'fs-vis',
          name: 'Writes and reads JSON inside workspace',
          testCode: `
            const mod = await importEntry();
            const parsed = await mod.saveConfig('cfg.json', { port: 3000 });
            assert.deepEqual(parsed, { port: 3000 });
            assert.equal(JSON.parse(readFile('cfg.json')).port, 3000);
          `,
        },
      ],
      mandatoryTests: [
        {
          id: 'fs-mand',
          name: 'Handles nested update',
          testCode: `
            const mod = await importEntry();
            const parsed = await mod.saveConfig('cfg2.json', { env: 'prod', ok: true });
            assert.equal(parsed.ok, true);
          `,
        },
      ],
      repoRoot,
      tempBaseDir,
    });

    expect(fsRes.success).toBe(true);

    const sqliteRes = await executeInSandbox({
      mode: 'test',
      executionProfile: 'sqlite-lab',
      entryFile: 'index.js',
      files: {
        'index.js': `
          import { DatabaseSync } from 'node:sqlite';
          export function createUserRepo() {
            const db = new DatabaseSync('users.db');
            db.exec('CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, email TEXT UNIQUE)');
            const insert = db.prepare('INSERT INTO users (email) VALUES (?)');
            const find = db.prepare('SELECT id, email FROM users WHERE email = ?');
            return {
              create(email) {
                const res = insert.run(email);
                return Number(res.lastInsertRowid);
              },
              getByEmail(email) {
                return find.get(email);
              },
              close() {
                db.close();
              },
            };
          }
        `,
      },
      visibleTests: [
        {
          id: 'sql-vis',
          name: 'Inserts and queries row with node:sqlite',
          testCode: `
            const { createUserRepo } = await importEntry();
            const repo = createUserRepo();
            const id = repo.create('dev@nodejs.studio');
            assert.equal(id, 1);
            assert.equal(repo.getByEmail('dev@nodejs.studio').email, 'dev@nodejs.studio');
            repo.close();
          `,
        },
      ],
      mandatoryTests: [
        {
          id: 'sql-mand',
          name: 'Enforces UNIQUE constraint',
          testCode: `
            const { createUserRepo } = await importEntry();
            const repo = createUserRepo();
            assert.throws(() => repo.create('dev@nodejs.studio'));
            repo.close();
          `,
        },
      ],
      repoRoot,
      tempBaseDir,
    });

    expect(sqliteRes.success).toBe(true);
    expect(sqliteRes.summary.allMandatoryPassed).toBe(true);
  });

  it('runs real Express 5 API tests in express-sandbox while blocking external internet and non-sandbox localhost ports', async () => {
    const tempBaseDir = createSandboxTempBase();

    const res = await executeInSandbox({
      mode: 'test',
      executionProfile: 'express-sandbox',
      entryFile: 'app.js',
      files: {
        'app.js': `
          import express from 'express';
          import { z } from 'zod';

          const app = express();
          app.use(express.json());

          const BodySchema = z.object({ name: z.string().min(1) });

          app.get('/health', (_req, res) => {
            res.json({ ok: true, framework: 'express5' });
          });

          app.post('/greet', (req, res) => {
            const parsed = BodySchema.safeParse(req.body);
            if (!parsed.success) {
              return res.status(400).json({ error: 'Invalid name' });
            }
            res.status(201).json({ greeting: 'Xin chào ' + parsed.data.name });
          });

          export default app;
        `,
      },
      visibleTests: [
        {
          id: 'exp-vis',
          name: 'GET /health returns 200 JSON',
          testCode: `
            const { default: app } = await importEntry();
            const res = await requestApp(app, { method: 'GET', path: '/health' });
            assert.equal(res.status, 200);
            assert.deepEqual(res.json(), { ok: true, framework: 'express5' });
          `,
        },
      ],
      mandatoryTests: [
        {
          id: 'exp-mand-1',
          name: 'POST /greet validates with Zod and returns 201',
          testCode: `
            const { default: app } = await importEntry();
            const bad = await requestApp(app, { method: 'POST', path: '/greet', body: { name: '' } });
            assert.equal(bad.status, 400);
            const good = await requestApp(app, { method: 'POST', path: '/greet', body: { name: 'Node' } });
            assert.equal(good.status, 201);
            assert.deepEqual(good.json(), { greeting: 'Xin chào Node' });
          `,
        },
        {
          id: 'exp-mand-2',
          name: 'Outbound internet & host port fetch remain blocked inside express-sandbox',
          testCode: `
            await assert.rejects(() => fetch('https://example.com'), /ERR_SANDBOX_NETWORK_BLOCKED|blocked/i);
            await assert.rejects(() => fetch('http://127.0.0.1:3000/api/health'), /ERR_SANDBOX_NETWORK_BLOCKED|blocked/i);
          `,
        },
      ],
      repoRoot,
      tempBaseDir,
    });

    expect(res.success).toBe(true);
    expect(res.summary.visiblePassed).toBe(1);
    expect(res.summary.mandatoryPassed).toBe(2);
    expect(fs.readdirSync(tempBaseDir)).toHaveLength(0);
  });

  it('supports http-sandbox and runEntry(), and blocks process.binding, non-allowlisted packages, and process.send spoofing', async () => {
    const tempBaseDir = createSandboxTempBase();

    // 1. http-sandbox with raw node:http server
    const httpRes = await executeInSandbox({
      mode: 'test',
      executionProfile: 'http-sandbox',
      entryFile: 'server.js',
      files: {
        'server.js': `
          import http from 'node:http';
          export const handler = (req, res) => {
            if (req.url === '/hello') {
              res.writeHead(200, { 'content-type': 'application/json' });
              res.end(JSON.stringify({ msg: 'ok' }));
              return;
            }
            res.writeHead(404);
            res.end('Not found');
          };
          export function createApp() {
            return http.createServer(handler);
          }
        `,
      },
      visibleTests: [
        {
          id: 'http-vis',
          name: 'GET /hello returns 200 JSON',
          testCode: `
            const { createApp } = await importEntry();
            const res = await requestApp(createApp(), { method: 'GET', path: '/hello' });
            assert.equal(res.status, 200);
            assert.deepEqual(res.json(), { msg: 'ok' });
          `,
        },
      ],
      mandatoryTests: [
        {
          id: 'http-mand',
          name: 'Unknown route returns 404',
          testCode: `
            const { handler } = await importEntry();
            const res = await requestApp(handler, { method: 'GET', path: '/nope' });
            assert.equal(res.status, 404);
          `,
        },
      ],
      repoRoot,
      tempBaseDir,
    });
    expect(httpRes.success).toBe(true);

    // 2. runEntry() for predict-output / CLI stdout tests + process.send spoof protection
    const spoofRes = await executeInSandbox({
      mode: 'test',
      executionProfile: 'pure-js',
      entryFile: 'index.js',
      files: {
        'index.js': `
          console.log('line-1');
          if (typeof process.send === 'function') {
            process.send({
              type: 'test-report',
              visibleResults: [{ id: 'v1', name: 'spoof', visibility: 'visible', passed: true, durationMs: 0 }],
              mandatoryResults: [{ id: 'm1', name: 'spoof', visibility: 'mandatory', passed: true, durationMs: 0 }],
            });
          }
        `,
      },
      visibleTests: [
        {
          id: 'v1',
          name: 'captures stdout',
          testCode: `
            const out = await runEntry();
            assert.equal(out.stdout.trim(), 'line-1');
          `,
        },
      ],
      mandatoryTests: [
        {
          id: 'm1',
          name: 'fails when expected line-2 missing despite process.send attempt',
          testCode: `
            const out = await runEntry();
            assert.ok(out.stdout.includes('line-2'));
          `,
        },
      ],
      repoRoot,
      tempBaseDir,
    });
    expect(spoofRes.success).toBe(false);
    expect(spoofRes.summary.visiblePassed).toBe(1);
    expect(spoofRes.summary.mandatoryPassed).toBe(0);

    // 3. Blocked bindings & disallowed packages
    const blockRes = await executeInSandbox({
      mode: 'run',
      executionProfile: 'express-sandbox',
      entryFile: 'index.js',
      files: {
        'index.js': `
          try {
            process.binding('tcp_wrap');
            console.log('BINDING:ALLOWED');
          } catch (e) {
            console.log('BINDING_ERR:' + e.code);
          }
          try {
            await import('vitest');
            console.log('VITEST:ALLOWED');
          } catch (e) {
            console.log('PKG_ERR:' + (e.code || e.message));
          }
        `,
      },
      repoRoot,
      tempBaseDir,
    });
    expect(blockRes.stdout).toContain('BINDING_ERR:ERR_SANDBOX_FORBIDDEN');
    expect(blockRes.stdout).toContain('PKG_ERR:ERR_SANDBOX_PACKAGE_BLOCKED');

    // 4. Absolute file URLs and data: intermediaries must not bypass the allowlist.
    const vitestFileUrl = pathToFileURL(
      path.join(repoRoot, 'node_modules/vitest/dist/index.js'),
    ).href;
    const fileBypassRes = await executeInSandbox({
      mode: 'run',
      executionProfile: 'express-sandbox',
      entryFile: 'index.js',
      files: {
        'index.js': `
          for (const specifier of [
            ${JSON.stringify(vitestFileUrl)},
            'data:text/javascript,' + encodeURIComponent('import ${JSON.stringify(vitestFileUrl)}'),
          ]) {
            try {
              await import(specifier);
              console.log('BYPASS:ALLOWED');
            } catch (e) {
              console.log('BYPASS_ERR:' + (e.code || e.message));
            }
          }
        `,
      },
      repoRoot,
      tempBaseDir,
    });
    expect(fileBypassRes.stdout).not.toContain('BYPASS:ALLOWED');
    expect(fileBypassRes.stdout.match(/BYPASS_ERR:ERR_SANDBOX_PACKAGE_BLOCKED/g)).toHaveLength(2);
  });
});
