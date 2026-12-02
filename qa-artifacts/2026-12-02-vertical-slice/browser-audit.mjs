import { spawn } from 'node:child_process';
import { writeFile } from 'node:fs/promises';

const chrome = spawn(
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  [
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--remote-debugging-port=9224',
    '--user-data-dir=/private/tmp/nodejs-studio-cdp-audit',
    'about:blank',
  ],
  { stdio: ['ignore', 'ignore', 'pipe'] },
);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getPageTarget() {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      const targets = await fetch('http://127.0.0.1:9224/json/list').then((res) => res.json());
      const target = targets.find((item) => item.type === 'page');
      if (target) return target;
    } catch {}
    await sleep(100);
  }
  throw new Error('Chrome DevTools endpoint did not become ready');
}

const target = await getPageTarget();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  ws.addEventListener('open', resolve, { once: true });
  ws.addEventListener('error', reject, { once: true });
});

let nextId = 0;
const pending = new Map();
const events = [];
ws.addEventListener('message', ({ data }) => {
  const message = JSON.parse(data);
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result);
    return;
  }
  if (message.method) events.push(message);
});

function send(method, params = {}) {
  const id = ++nextId;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}

await Promise.all([
  send('Page.enable'),
  send('Runtime.enable'),
  send('Log.enable'),
  send('Network.enable'),
]);

async function auditViewport(name, width, height) {
  events.length = 0;
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: width <= 480,
  });
  await send('Page.navigate', {
    url: 'http://127.0.0.1:3458/?lesson=js-event-loop-promises',
  });
  await sleep(8000);

  const metrics = await send('Runtime.evaluate', {
    expression: `({
      viewport: { width: innerWidth, height: innerHeight },
      document: {
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
        clientHeight: document.documentElement.clientHeight,
        scrollHeight: document.documentElement.scrollHeight
      },
      body: {
        clientWidth: document.body.clientWidth,
        scrollWidth: document.body.scrollWidth
      },
      clippedInteractiveElements: Array.from(
        document.querySelectorAll('button, a, input, textarea, [role="tab"]')
      ).map((element) => {
        const rect = element.getBoundingClientRect();
        return {
          text: (element.getAttribute('aria-label') || element.textContent || '').trim().slice(0, 80),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          top: Math.round(rect.top),
          bottom: Math.round(rect.bottom)
        };
      }).filter((item) =>
        item.bottom > 0 && item.top < innerHeight && (item.left < 0 || item.right > innerWidth)
      ),
      title: document.title,
      readyState: document.readyState
    })`,
    returnByValue: true,
  });

  const consoleEvents = events
    .filter((event) => event.method === 'Runtime.consoleAPICalled')
    .map((event) => ({
      type: event.params.type,
      values: event.params.args.map((arg) => arg.value ?? arg.description),
    }));
  const exceptions = events
    .filter((event) => event.method === 'Runtime.exceptionThrown')
    .map((event) => event.params.exceptionDetails.text);
  const logErrors = events
    .filter((event) => event.method === 'Log.entryAdded')
    .filter((event) => ['error', 'warning'].includes(event.params.entry.level))
    .map((event) => ({
      level: event.params.entry.level,
      source: event.params.entry.source,
      text: event.params.entry.text,
      url: event.params.entry.url,
    }));
  const failedRequests = events
    .filter((event) => event.method === 'Network.loadingFailed')
    .map((event) => ({
      url: event.params.url,
      errorText: event.params.errorText,
      canceled: event.params.canceled ?? false,
    }));
  const badResponses = events
    .filter((event) => event.method === 'Network.responseReceived')
    .filter((event) => event.params.response.status >= 400)
    .map((event) => ({
      status: event.params.response.status,
      url: event.params.response.url,
    }));

  return {
    name,
    metrics: metrics.result.value,
    consoleEvents,
    exceptions,
    logErrors,
    failedRequests,
    badResponses,
  };
}

const report = {
  capturedAt: new Date().toISOString(),
  target: 'http://127.0.0.1:3458/?lesson=js-event-loop-promises',
  viewports: [
    await auditViewport('desktop', 1440, 900),
    await auditViewport('laptop', 1280, 800),
    await auditViewport('mobile', 390, 844),
  ],
};

await writeFile(
  new URL('./console-network-audit.json', import.meta.url),
  `${JSON.stringify(report, null, 2)}\n`,
);
ws.close();
chrome.kill('SIGTERM');

