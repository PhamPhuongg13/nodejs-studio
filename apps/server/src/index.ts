import { createApp } from './app.js';

const instance = createApp();
const { app, config, close } = instance;

const server = app.listen(config.port, config.host, () => {
  console.log(
    `[Node.js Studio] API server listening on http://${config.host}:${config.port} (DB: ${config.dbPath})`,
  );
});

let shuttingDown = false;
function shutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`[Node.js Studio] Received ${signal}, shutting down cleanly...`);
  server.close(() => {
    close();
    process.exit(0);
  });
  setTimeout(() => {
    close();
    process.exit(1);
  }, 5000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
