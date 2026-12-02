import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  isSafeRelativeFilePath,
  type ExecutionMode,
  type ExecutionProfile,
  type ExecutionResult,
  type ExecutionTestCaseResult,
  type ExerciseTestCase,
} from '@nodejs-studio/shared';
import { generateGuardScript } from './guard.template.js';
import {
  generateHarnessScript,
  generateTestCaseModule,
  type HarnessTestSpec,
} from './harness.template.js';

const MAX_OUTPUT_BYTES = 64 * 1024;
const DEFAULT_TIMEOUT_MS = 4000;
const MAX_TIMEOUT_MS = 8000;
const MIN_TIMEOUT_MS = 500;
const ALLOWED_SANDBOX_PACKAGES = ['express', 'zod'];

export interface SandboxExecuteOptions {
  mode: ExecutionMode;
  executionProfile: ExecutionProfile;
  entryFile: string;
  files: Record<string, string>;
  visibleTests?: ExerciseTestCase[];
  mandatoryTests?: ExerciseTestCase[];
  timeLimitMs?: number;
  repoRoot: string;
  tempBaseDir?: string;
}

interface IpcTestReport {
  type: 'test-report';
  visibleResults: ExecutionTestCaseResult[];
  mandatoryResults: ExecutionTestCaseResult[];
}

function isWriteEnabled(profile: ExecutionProfile): boolean {
  return (
    profile === 'node-core' ||
    profile === 'sqlite-lab' ||
    profile === 'http-sandbox' ||
    profile === 'express-sandbox' ||
    profile === 'local-lab'
  );
}

function getNetworkMode(profile: ExecutionProfile): 'none' | 'loopback-only' {
  if (
    profile === 'http-sandbox' ||
    profile === 'express-sandbox' ||
    profile === 'local-lab'
  ) {
    return 'loopback-only';
  }
  return 'none';
}

function needsNodeModulesRead(profile: ExecutionProfile): boolean {
  return (
    profile === 'http-sandbox' ||
    profile === 'express-sandbox' ||
    profile === 'sqlite-lab' ||
    profile === 'local-lab'
  );
}

function clampTimeout(ms?: number): number {
  if (ms === undefined) return DEFAULT_TIMEOUT_MS;
  return Math.max(MIN_TIMEOUT_MS, Math.min(MAX_TIMEOUT_MS, Math.round(ms)));
}

function killProcessTree(pid: number | undefined): void {
  if (!pid) return;
  try {
    process.kill(-pid, 'SIGKILL');
  } catch {
    try {
      process.kill(pid, 'SIGKILL');
    } catch {
      // Process already exited
    }
  }
}

export async function executeInSandbox(
  options: SandboxExecuteOptions,
): Promise<ExecutionResult> {
  const runId = randomUUID();
  const tempBaseDir = options.tempBaseDir ?? '/tmp/nodejs-studio-runs';
  fs.mkdirSync(tempBaseDir, { recursive: true });
  const realTempBaseDir = fs.realpathSync(tempBaseDir);
  const runRoot = path.join(realTempBaseDir, runId);
  const internalDir = path.join(runRoot, 'internal');
  const workspaceDir = path.join(runRoot, 'workspace');
  const testsDir = path.join(internalDir, 'tests');

  const timeoutMs = clampTimeout(options.timeLimitMs);
  const start = performance.now();

  try {
    fs.mkdirSync(internalDir, { recursive: true });
    fs.mkdirSync(workspaceDir, { recursive: true });
    fs.mkdirSync(testsDir, { recursive: true });

    const realInternalDir = fs.realpathSync(internalDir);
    const realWorkspaceDir = fs.realpathSync(workspaceDir);
    const realTestsDir = fs.realpathSync(testsDir);

    if (!isSafeRelativeFilePath(options.entryFile)) {
      throw new Error(`Unsafe entryFile path: ${options.entryFile}`);
    }

    for (const [relPath, content] of Object.entries(options.files)) {
      if (!isSafeRelativeFilePath(relPath)) {
        throw new Error(`Unsafe workspace file path: ${relPath}`);
      }
      const target = path.resolve(realWorkspaceDir, relPath);
      if (!target.startsWith(realWorkspaceDir + path.sep)) {
        throw new Error(`Path traversal rejected: ${relPath}`);
      }
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, content, 'utf8');
    }

    const nodeModulesPath = path.join(options.repoRoot, 'node_modules');
    const realNodeModulesDir =
      needsNodeModulesRead(options.executionProfile) && fs.existsSync(nodeModulesPath)
        ? fs.realpathSync(nodeModulesPath)
        : null;

    const guardPath = path.join(realInternalDir, 'guard.mjs');
    const guardSource = generateGuardScript({
      networkMode: getNetworkMode(options.executionProfile),
      workspaceDirUrl: pathToFileURL(realWorkspaceDir).href,
      realNodeModulesDir,
      allowedPackages: ALLOWED_SANDBOX_PACKAGES,
    });
    fs.writeFileSync(guardPath, guardSource, 'utf8');

    let targetScriptPath = path.join(realWorkspaceDir, options.entryFile);

    const visibleTests = options.visibleTests ?? [];
    const mandatoryTests = options.mandatoryTests ?? [];

    if (options.mode === 'test') {
      const specs: HarnessTestSpec[] = [];
      let index = 0;

      for (const testCase of visibleTests) {
        const modFile = path.join(realTestsDir, `test_${index++}.mjs`);
        fs.writeFileSync(modFile, generateTestCaseModule(testCase.testCode), 'utf8');
        specs.push({
          id: testCase.id,
          name: testCase.name,
          visibility: 'visible',
          moduleFile: modFile,
        });
      }

      for (const testCase of mandatoryTests) {
        const modFile = path.join(realTestsDir, `test_${index++}.mjs`);
        fs.writeFileSync(modFile, generateTestCaseModule(testCase.testCode), 'utf8');
        specs.push({
          id: testCase.id,
          name: testCase.name,
          visibility: 'mandatory',
          moduleFile: modFile,
        });
      }

      const harnessPath = path.join(realInternalDir, 'harness.mjs');
      fs.writeFileSync(
        harnessPath,
        generateHarnessScript({
          workspaceDir: realWorkspaceDir,
          entryFile: options.entryFile,
          tests: specs,
        }),
        'utf8',
      );
      targetScriptPath = harnessPath;
    }

    const nodeArgs: string[] = [
      '--permission',
      `--allow-fs-read=${realInternalDir}`,
      `--allow-fs-read=${realWorkspaceDir}`,
    ];

    if (realNodeModulesDir) {
      nodeArgs.push(`--allow-fs-read=${realNodeModulesDir}`);
    }
    if (isWriteEnabled(options.executionProfile)) {
      nodeArgs.push(`--allow-fs-write=${realWorkspaceDir}`);
    }

    nodeArgs.push(
      '--max-old-space-size=128',
      '--no-warnings',
      `--import=${guardPath}`,
      targetScriptPath,
    );

    const execOutcome = await new Promise<{
      exitCode: number | null;
      signal: string | null;
      timedOut: boolean;
      stdout: string;
      stderr: string;
      truncated: boolean;
      ipcReport: IpcTestReport | null;
    }>((resolve) => {
      const child = spawn(process.execPath, nodeArgs, {
        cwd: realWorkspaceDir,
        shell: false,
        detached: process.platform !== 'win32',
        env: {
          NODE_ENV: 'sandbox',
          PATH: '',
        },
        stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
      });

      const stdoutChunks: Buffer[] = [];
      const stderrChunks: Buffer[] = [];
      let totalBytes = 0;
      let truncated = false;
      let timedOut = false;
      let ipcReport: IpcTestReport | null = null;
      let settled = false;

      const appendChunk = (chunks: Buffer[], chunk: Buffer) => {
        if (totalBytes >= MAX_OUTPUT_BYTES) {
          truncated = true;
          return;
        }
        const remaining = MAX_OUTPUT_BYTES - totalBytes;
        if (chunk.byteLength > remaining) {
          chunks.push(chunk.subarray(0, remaining));
          totalBytes += remaining;
          truncated = true;
        } else {
          chunks.push(chunk);
          totalBytes += chunk.byteLength;
        }
      };

      child.stdout?.on('data', (chunk: Buffer) => appendChunk(stdoutChunks, chunk));
      child.stderr?.on('data', (chunk: Buffer) => appendChunk(stderrChunks, chunk));

      child.on('message', (msg: unknown) => {
        if (
          msg &&
          typeof msg === 'object' &&
          'type' in msg &&
          (msg as { type: unknown }).type === 'test-report'
        ) {
          ipcReport = msg as IpcTestReport;
        }
      });

      const timer = setTimeout(() => {
        timedOut = true;
        killProcessTree(child.pid);
      }, timeoutMs);

      const finish = (exitCode: number | null, signal: string | null) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        const stdout = Buffer.concat(stdoutChunks).toString('utf8');
        let stderr = Buffer.concat(stderrChunks).toString('utf8');
        if (timedOut) {
          const timeoutMsg = `\n[Sandbox Timeout] Execution exceeded ${timeoutMs}ms limit and was terminated.`;
          stderr = stderr ? `${stderr}${timeoutMsg}` : timeoutMsg.trim();
        }
        resolve({
          exitCode,
          signal,
          timedOut,
          stdout,
          stderr,
          truncated,
          ipcReport,
        });
      };

      child.on('error', (err) => {
        appendChunk(stderrChunks, Buffer.from(err.message, 'utf8'));
        finish(1, null);
      });

      child.on('close', (code, signal) => {
        finish(code, signal);
      });
    });

    const durationMs = Math.max(1, Math.round(performance.now() - start));

    let visibleResults: ExecutionTestCaseResult[] = [];
    let mandatoryResults: ExecutionTestCaseResult[] = [];

    if (options.mode === 'test') {
      if (execOutcome.ipcReport) {
        visibleResults = execOutcome.ipcReport.visibleResults;
        mandatoryResults = execOutcome.ipcReport.mandatoryResults;
      } else {
        const failureReason = execOutcome.timedOut
          ? `Execution timed out after ${timeoutMs}ms`
          : execOutcome.stderr || `Process exited unexpectedly (code ${String(execOutcome.exitCode)})`;

        visibleResults = visibleTests.map((t) => ({
          id: t.id,
          name: t.name,
          visibility: 'visible' as const,
          passed: false,
          durationMs,
          error: failureReason,
        }));
        mandatoryResults = mandatoryTests.map((t) => ({
          id: t.id,
          name: t.name,
          visibility: 'mandatory' as const,
          passed: false,
          durationMs,
          error: failureReason,
        }));
      }
    }

    const visibleTotal = visibleResults.length;
    const visiblePassed = visibleResults.filter((r) => r.passed).length;
    const mandatoryTotal = mandatoryResults.length;
    const mandatoryPassed = mandatoryResults.filter((r) => r.passed).length;
    const totalTests = visibleTotal + mandatoryTotal;
    const passedTests = visiblePassed + mandatoryPassed;
    const allMandatoryPassed =
      mandatoryTotal > 0 ? mandatoryPassed === mandatoryTotal : execOutcome.exitCode === 0;

    const success =
      options.mode === 'run'
        ? !execOutcome.timedOut && execOutcome.exitCode === 0
        : !execOutcome.timedOut &&
          visiblePassed === visibleTotal &&
          mandatoryPassed === mandatoryTotal;

    return {
      runId,
      mode: options.mode,
      executionProfile: options.executionProfile,
      success,
      exitCode: execOutcome.exitCode,
      signal: execOutcome.signal,
      timedOut: execOutcome.timedOut,
      stdout: execOutcome.stdout,
      stderr: execOutcome.stderr,
      truncated: execOutcome.truncated,
      durationMs,
      visibleResults,
      mandatoryResults,
      summary: {
        totalTests,
        passedTests,
        visiblePassed,
        visibleTotal,
        mandatoryPassed,
        mandatoryTotal,
        allMandatoryPassed,
      },
    };
  } finally {
    fs.rmSync(runRoot, { recursive: true, force: true });
  }
}
