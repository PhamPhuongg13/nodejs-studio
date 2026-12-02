import { spawn } from 'node:child_process';
import { writeFile } from 'node:fs/promises';

const chrome = spawn(
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  [
    '--headless=new', '--disable-gpu', '--no-first-run',
    '--remote-debugging-port=9225',
    '--user-data-dir=/private/tmp/nodejs-studio-cdp-editor-audit',
    'about:blank',
  ],
  { stdio: ['ignore', 'ignore', 'pipe'] },
);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let target;
for (let attempt = 0; attempt < 50 && !target; attempt += 1) {
  try {
    const targets = await fetch('http://127.0.0.1:9225/json/list').then((res) => res.json());
    target = targets.find((item) => item.type === 'page');
  } catch {}
  if (!target) await sleep(100);
}
if (!target) throw new Error('Chrome DevTools endpoint did not become ready');

const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  ws.addEventListener('open', resolve, { once: true });
  ws.addEventListener('error', reject, { once: true });
});
let nextId = 0;
const pending = new Map();
ws.addEventListener('message', ({ data }) => {
  const message = JSON.parse(data);
  if (!message.id || !pending.has(message.id)) return;
  const { resolve, reject } = pending.get(message.id);
  pending.delete(message.id);
  if (message.error) reject(new Error(message.error.message));
  else resolve(message.result);
});
function send(method, params = {}) {
  const id = ++nextId;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  return result.result.value;
}
async function clickExact(text) {
  return evaluate(`(() => {
    const target = Array.from(document.querySelectorAll('button,[role="tab"]'))
      .find((node) => (node.textContent || '').trim() === ${JSON.stringify(text)});
    if (!target) return false;
    target.click();
    return true;
  })()`);
}
async function navigate(lessonId) {
  await send('Page.navigate', { url: `http://127.0.0.1:3458/?lesson=${lessonId}` });
  await sleep(8000);
}
await fetch('http://127.0.0.1:3458/api/drafts/js-event-loop-promises', {
  method: 'PUT',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    exerciseId: 'ex-event-loop-microtask-order',
    files: { 'index.js': '// QA modified draft\nthrow new Error("QA_RESET_SENTINEL");\n' },
  }),
});
await Promise.all([send('Page.enable'), send('Runtime.enable')]);
await send('Emulation.setDeviceMetricsOverride', {
  width: 1440, height: 900, deviceScaleFactor: 1, mobile: false,
});

const evidence = { capturedAt: new Date().toISOString(), checks: [] };
await navigate('js-event-loop-promises');
evidence.checks.push({ name: 'event-loop-loaded', value: await evaluate(`document.body.innerText.includes('Thực hành Event Loop Ordering')`) });
evidence.checks.push({ name: 'seeded-draft-loaded', value: await evaluate(`document.body.innerText.includes('Draft saved in SQLite')`) });
const editorFocused = await evaluate(`(() => {
  const input = document.querySelector('.monaco-editor textarea.inputarea');
  if (!input) return false;
  input.focus();
  return document.activeElement === input;
})()`);
if (editorFocused) {
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'a', code: 'KeyA', modifiers: 2 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'a', code: 'KeyA', modifiers: 2 });
  await send('Input.insertText', { text: '// QA_AUTOSAVE_SENTINEL\nthrow new Error("EXPECTED_QA_ERROR");\n' });
  await sleep(1800);
}
const savedDraft = await fetch('http://127.0.0.1:3458/api/drafts/js-event-loop-promises?exerciseId=ex-event-loop-microtask-order').then((res) => res.json());
evidence.checks.push({
  name: 'editor-autosave-sqlite',
  value: {
    editorFocused,
    uiSaved: await evaluate(`document.body.innerText.includes('Draft saved in SQLite')`),
    persistedSentinel: savedDraft?.draft?.files?.['index.js']?.includes('QA_AUTOSAVE_SENTINEL') === true,
  },
});
evidence.checks.push({ name: 'hint-button-clicked', value: await clickExact('Hints (3)') });
await sleep(500);
evidence.checks.push({ name: 'first-hint-visible', value: await evaluate(`document.body.innerText.includes("Sau 'sync-1' và 'sync-2'")`) });
evidence.checks.push({ name: 'reset-opened', value: await clickExact('Reset') });
await sleep(300);
evidence.checks.push({ name: 'reset-confirm-visible', value: await evaluate(`document.body.innerText.includes('Reset code')`) });
evidence.checks.push({ name: 'reset-confirmed', value: await clickExact('Reset code') });
await sleep(500);
evidence.checks.push({ name: 'starter-status-after-reset', value: await evaluate(`document.body.innerText.includes('Starter code')`) });

await navigate('rest-zod-validation-sqlite');
const fileTabs = await evaluate(`Array.from(document.querySelectorAll('button'))
  .map((node) => (node.textContent || '').trim())
  .filter((text) => ['db.js','schemas.js','productRepo.js','app.js'].includes(text))`);
evidence.checks.push({ name: 'multiple-file-tabs', value: fileTabs });
evidence.checks.push({ name: 'schemas-tab-clicked', value: await clickExact('schemas.js') });
await sleep(300);
evidence.checks.push({ name: 'schemas-tab-active', value: await evaluate(`document.body.innerText.includes('JAVASCRIPT')`) });
evidence.checks.push({ name: 'solution-opened', value: await clickExact('Solution') });
await sleep(300);
const revealNeeded = await evaluate(`document.body.innerText.includes('Reveal Solution')`);
if (revealNeeded) await clickExact('Reveal Solution');
await sleep(300);
evidence.checks.push({ name: 'reference-solution-visible', value: await evaluate(`document.body.innerText.includes('Reference Solution')`) });
evidence.checks.push({ name: 'apply-solution-visible', value: await evaluate(`document.body.innerText.includes('Apply to Editor')`) });

await navigate('js-event-loop-promises');
const panelBefore = await evaluate(`Array.from(document.querySelectorAll('.studio-resize-handle')).map((node) => {
  const rect = node.getBoundingClientRect();
  return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
})`);
const learnBefore = await evaluate(`document.querySelectorAll('[data-panel]')[1]?.getBoundingClientRect().width ?? null`);
if (panelBefore.length > 1) {
  const handle = panelBefore[1];
  const x = handle.x + handle.width / 2;
  const y = handle.y + Math.min(100, handle.height / 2);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x + 90, y, button: 'left', buttons: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x + 90, y, button: 'left', clickCount: 1 });
  await sleep(500);
}
const learnAfter = await evaluate(`document.querySelectorAll('[data-panel]')[1]?.getBoundingClientRect().width ?? null`);
evidence.checks.push({ name: 'panel-resize', value: { handles: panelBefore, learnBefore, learnAfter, changed: learnBefore !== null && learnAfter !== null && Math.abs(learnAfter - learnBefore) > 20 } });

await writeFile(new URL('./editor-workflow-audit.json', import.meta.url), `${JSON.stringify(evidence, null, 2)}\n`);
ws.close();
chrome.kill('SIGTERM');

