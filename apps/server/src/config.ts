import path from 'node:path';
import { existsSync } from 'node:fs';

export interface ServerConfig {
  port: number;
  host: string;
  repoRoot: string;
  dbPath: string;
  databaseUrl: string | null;
  curriculumDir: string;
  webDistDir: string;
  runnerTempBaseDir: string;
  isProduction: boolean;
}

export function resolveRepoRoot(startDir = import.meta.dirname): string {
  let current = path.resolve(startDir);
  for (let i = 0; i < 8; i++) {
    const pkgPath = path.join(current, 'package.json');
    const workspacesPackages = path.join(current, 'packages', 'shared');
    const curriculumIndex = path.join(current, 'curriculum', 'CURRICULUM_INDEX.json');
    if (existsSync(pkgPath) && (existsSync(workspacesPackages) || existsSync(curriculumIndex))) {
      return current;
    }
    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }
  const cwd = process.cwd();
  if (existsSync(path.join(cwd, 'curriculum', 'CURRICULUM_INDEX.json'))) {
    return cwd;
  }
  return path.resolve(startDir, '../../..');
}

export function createConfig(overrides: Partial<ServerConfig> = {}): ServerConfig {
  const repoRoot = overrides.repoRoot ?? resolveRepoRoot();
  const parsedPort = Number(process.env.PORT ?? 3000);
  const host = overrides.host ?? process.env.HOST ?? '127.0.0.1';
  const isLoopback = host === '127.0.0.1' || host === 'localhost' || host === '::1';
  if (!isLoopback && process.env.ALLOW_REMOTE_BIND !== 'true' && process.env.VERCEL !== '1') {
    throw new Error(
      `Refusing non-loopback HOST "${host}" unless ALLOW_REMOTE_BIND=true is explicitly set.`,
    );
  }

  return {
    port: overrides.port ?? (Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 3000),
    host,
    repoRoot,
    dbPath:
      overrides.dbPath ??
      process.env.DB_PATH ??
      (process.env.VERCEL === '1'
        ? '/tmp/nodejs-studio.db'
        : path.join(repoRoot, 'data', 'nodejs-studio.db')),
    databaseUrl:
      overrides.databaseUrl !== undefined
        ? overrides.databaseUrl
        : process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? null,
    curriculumDir:
      overrides.curriculumDir ??
      process.env.CURRICULUM_DIR ??
      path.join(repoRoot, 'curriculum'),
    webDistDir:
      overrides.webDistDir ??
      process.env.WEB_DIST_DIR ??
      path.join(repoRoot, 'apps', 'web', 'dist'),
    runnerTempBaseDir:
      overrides.runnerTempBaseDir ??
      process.env.RUNNER_TEMP_DIR ??
      '/tmp/nodejs-studio-runs',
    isProduction:
      overrides.isProduction ?? process.env.NODE_ENV === 'production',
  };
}
