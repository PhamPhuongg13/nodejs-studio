import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApp, type AppInstance } from '../apps/server/dist/app.js';

let cachedApp: AppInstance | null = null;

function getApp(): AppInstance {
  if (!cachedApp) {
    cachedApp = createApp({
      isProduction: true,
    });
  }
  return cachedApp;
}

export default function handler(req: IncomingMessage, res: ServerResponse): void {
  const { app } = getApp();
  app(req, res);
}
