import { spawn } from 'node:child_process';
import path from 'node:path';

const rootDir = path.resolve(import.meta.dirname, '..');

function launch(name, command, args) {
  const child = spawn(command, args, {
    cwd: rootDir,
    stdio: 'inherit',
    env: process.env,
  });
  child.on('exit', (code, signal) => {
    if (signal !== 'SIGINT' && signal !== 'SIGTERM' && code && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
      shutdown(code);
    }
  });
  return child;
}

const server = launch('server', 'npm', ['run', 'dev', '-w', '@nodejs-studio/server']);
const web = launch('web', 'npm', ['run', 'dev', '-w', '@nodejs-studio/web']);

let closing = false;
function shutdown(exitCode = 0) {
  if (closing) return;
  closing = true;
  server.kill('SIGTERM');
  web.kill('SIGTERM');
  setTimeout(() => process.exit(exitCode), 500).unref();
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
