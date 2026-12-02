export interface HarnessTestSpec {
  id: string;
  name: string;
  visibility: 'visible' | 'mandatory';
  moduleFile: string;
}

export interface HarnessOptions {
  workspaceDir: string;
  entryFile: string;
  tests: HarnessTestSpec[];
}

export function generateHarnessScript(options: HarnessOptions): string {
  return `// Auto-generated Node.js Studio Sandbox Test Harness
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import util from 'node:util';

const sendIpc = typeof process.send === 'function' ? process.send.bind(process) : null;
if ('send' in process) {
  Object.defineProperty(process, 'send', {
    value: undefined,
    writable: false,
    configurable: false,
  });
}

const WORKSPACE_DIR = ${JSON.stringify(options.workspaceDir)};
const ENTRY_FILE = ${JSON.stringify(options.entryFile)};
const ENTRY_PATH = path.join(WORKSPACE_DIR, ENTRY_FILE);
const TEST_SPECS = ${JSON.stringify(options.tests)};

let importSeq = 0;

function resolveWorkspacePath(relPath) {
  const resolved = path.resolve(WORKSPACE_DIR, relPath);
  if (resolved !== WORKSPACE_DIR && !resolved.startsWith(WORKSPACE_DIR + path.sep)) {
    throw new Error('Access outside sandbox workspace is forbidden: ' + relPath);
  }
  return resolved;
}

async function importEntry(fresh = false) {
  const baseUrl = pathToFileURL(ENTRY_PATH).href;
  const url = fresh ? baseUrl + '?run=' + (++importSeq) : baseUrl;
  return import(url);
}

async function runEntry() {
  const origStdoutWrite = process.stdout.write.bind(process.stdout);
  const origStderrWrite = process.stderr.write.bind(process.stderr);
  let outBuf = '';
  let errBuf = '';

  process.stdout.write = (chunk, encoding, cb) => {
    outBuf += typeof chunk === 'string' ? chunk : Buffer.from(chunk).toString('utf8');
    if (typeof encoding === 'function') encoding();
    else if (typeof cb === 'function') cb();
    return true;
  };
  process.stderr.write = (chunk, encoding, cb) => {
    errBuf += typeof chunk === 'string' ? chunk : Buffer.from(chunk).toString('utf8');
    if (typeof encoding === 'function') encoding();
    else if (typeof cb === 'function') cb();
    return true;
  };

  try {
    const exportsObj = await importEntry(true);
    await new Promise((r) => setTimeout(r, 15));
    return { stdout: outBuf, stderr: errBuf, exports: exportsObj };
  } finally {
    process.stdout.write = origStdoutWrite;
    process.stderr.write = origStderrWrite;
  }
}

async function requestApp(appOrServer, opts = {}) {
  const method = (opts.method || 'GET').toUpperCase();
  const reqPath = opts.path || opts.url || '/';
  const headers = { ...(opts.headers || {}) };
  let body = opts.body;

  if (body !== undefined && body !== null && typeof body === 'object' && !(body instanceof Uint8Array)) {
    body = JSON.stringify(body);
    if (!Object.keys(headers).some((k) => k.toLowerCase() === 'content-type')) {
      headers['content-type'] = 'application/json';
    }
  }

  let server;
  let ownsServer = false;

  if (appOrServer && typeof appOrServer.address === 'function' && appOrServer.listening) {
    server = appOrServer;
  } else if (typeof appOrServer === 'function') {
    server = http.createServer(appOrServer);
    ownsServer = true;
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolve);
    });
  } else if (appOrServer && typeof appOrServer.listen === 'function') {
    server = appOrServer;
    ownsServer = true;
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolve);
    });
  } else {
    throw new TypeError('requestApp expected an Express app, HTTP request listener, or http.Server');
  }

  try {
    const addr = server.address();
    if (!addr || typeof addr !== 'object') {
      throw new Error('Could not resolve server address');
    }
    const targetUrl = 'http://127.0.0.1:' + addr.port + (reqPath.startsWith('/') ? reqPath : '/' + reqPath);
    const res = await fetch(targetUrl, {
      method,
      headers,
      body: method === 'GET' || method === 'HEAD' ? undefined : body,
    });
    const text = await res.text();
    const resHeaders = Object.fromEntries(res.headers.entries());
    let parsedJson;
    let jsonError;
    try {
      parsedJson = JSON.parse(text);
    } catch (e) {
      jsonError = e;
    }

    return {
      status: res.status,
      ok: res.ok,
      headers: resHeaders,
      text,
      json() {
        if (jsonError) throw jsonError;
        return parsedJson;
      },
    };
  } finally {
    if (ownsServer && server && typeof server.close === 'function') {
      await new Promise((resolve) => server.close(() => resolve()));
    }
  }
}

const ctx = {
  assert,
  entryPath: ENTRY_PATH,
  workspaceDir: WORKSPACE_DIR,
  importEntry,
  runEntry,
  requestApp,
  readFile(relPath) {
    return fs.readFileSync(resolveWorkspacePath(relPath), 'utf8');
  },
  writeFile(relPath, content) {
    const target = resolveWorkspacePath(relPath);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content, 'utf8');
  },
};

function formatValue(val) {
  if (val === undefined) return undefined;
  return util.inspect(val, { depth: 4, breakLength: 80 });
}

const visibleResults = [];
const mandatoryResults = [];

for (const spec of TEST_SPECS) {
  const start = performance.now();
  let result;
  try {
    const mod = await import(pathToFileURL(spec.moduleFile).href);
    if (typeof mod.default !== 'function') {
      throw new Error('Invalid test module: missing default export function');
    }
    await mod.default(ctx);
    result = {
      id: spec.id,
      name: spec.name,
      visibility: spec.visibility,
      passed: true,
      durationMs: Math.round(performance.now() - start),
    };
  } catch (err) {
    const e = err instanceof Error ? err : new Error(String(err));
    const expected = 'expected' in e ? formatValue(e.expected) : undefined;
    const actual = 'actual' in e ? formatValue(e.actual) : undefined;
    result = {
      id: spec.id,
      name: spec.name,
      visibility: spec.visibility,
      passed: false,
      durationMs: Math.round(performance.now() - start),
      error: e.message || String(e),
      ...(expected !== undefined ? { expected } : {}),
      ...(actual !== undefined ? { actual } : {}),
    };
  }

  if (spec.visibility === 'visible') {
    visibleResults.push(result);
  } else {
    mandatoryResults.push(result);
  }
}

const allPassed =
  visibleResults.every((r) => r.passed) && mandatoryResults.every((r) => r.passed);

if (sendIpc) {
  await new Promise((resolve) => {
    sendIpc({ type: 'test-report', visibleResults, mandatoryResults }, undefined, undefined, () => {
      resolve();
    });
    setTimeout(resolve, 100);
  });
}

process.exit(allPassed ? 0 : 1);
`;
}

export function generateTestCaseModule(testCode: string): string {
  return `import assert from 'node:assert/strict';

export default async function runTest(ctx) {
  const {
    entryPath,
    workspaceDir,
    importEntry,
    runEntry,
    requestApp,
    readFile,
    writeFile,
  } = ctx;

${testCode}
}
`;
}
