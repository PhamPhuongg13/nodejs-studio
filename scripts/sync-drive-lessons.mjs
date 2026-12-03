#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function parseCsv(source) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (quoted) {
      if (ch === '"' && source[i + 1] === '"') { field += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"' && field.length === 0) quoted = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n') { row.push(field.replace(/\r$/, '')); rows.push(row); row = []; field = ''; }
    else field += ch;
  }
  if (quoted) throw new Error('Manifest CSV có dấu ngoặc kép chưa đóng.');
  if (row.length || field) { row.push(field.replace(/\r$/, '')); rows.push(row); }
  return rows.filter((item) => item.some((cell) => cell.length));
}

function csvEscape(value) {
  return /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

function within(root, candidate) {
  const resolved = path.resolve(root, candidate);
  if (!resolved.startsWith(`${path.resolve(root)}${path.sep}`)) throw new Error(`Đường dẫn nằm ngoài thư mục cho phép: ${candidate}`);
  return resolved;
}

function readArg(name) {
  const at = process.argv.indexOf(name);
  if (at < 0 || !process.argv[at + 1]) return null;
  return path.resolve(process.argv[at + 1]);
}

const sourceDir = readArg('--source-dir');
const manifestPath = readArg('--manifest');
if (!sourceDir || !manifestPath) {
  console.error('Cách dùng: node scripts/sync-drive-lessons.mjs --source-dir <thu-muc-bai-tu-Drive> --manifest <manifest.csv>');
  process.exit(2);
}

const records = parseCsv(fs.readFileSync(manifestPath, 'utf8'));
const [headers, ...data] = records;
const index = new Map(headers.map((value, position) => [value, position]));
for (const required of ['ordinal', 'module', 'lesson_id', 'filename', 'status']) {
  if (!index.has(required)) throw new Error(`Manifest thiếu cột ${required}.`);
}

const completed = [];
const seen = new Set();
for (const values of data) {
  const get = (key) => values[index.get(key)] ?? '';
  if (get('status') !== 'complete') continue;
  const ordinal = get('ordinal');
  const module = get('module');
  const id = get('lesson_id');
  const relative = get('filename');
  if (!/^\d+$/.test(ordinal) || !/^[a-z0-9-]+$/.test(module) || !/^[a-z0-9-]+$/.test(id)) throw new Error(`Manifest có định danh không hợp lệ ở dòng ${completed.length + 2}.`);
  if (path.posix.normalize(relative) !== relative || relative.startsWith('/') || !relative.endsWith('.md') || !relative.split('/').every((part) => part && part !== '.' && part !== '..')) throw new Error(`Đường dẫn bài không hợp lệ: ${relative}`);
  if (seen.has(relative)) throw new Error(`Manifest lặp đường dẫn: ${relative}`);
  seen.add(relative);
  completed.push({ relative, module, id, ordinal });
}

if (completed.length === 0) throw new Error('Manifest không có bài complete để đồng bộ.');
const targetRoot = path.join(repoRoot, 'curriculum', 'articles');
const staged = completed.map((lesson) => {
  const expected = `${lesson.module}/${lesson.id}.md`;
  if (lesson.relative !== expected) throw new Error(`Bài ${lesson.ordinal} phải có tên ${expected}, manifest lại ghi ${lesson.relative}.`);
  const source = within(sourceDir, lesson.relative);
  const target = within(targetRoot, lesson.relative);
  if (!fs.existsSync(source) || !fs.statSync(source).isFile()) throw new Error(`Thiếu bài ${lesson.ordinal} trong bản xuất Drive: ${lesson.relative}`);
  const bytes = fs.readFileSync(source);
  if (bytes.length === 0) throw new Error(`Bài rỗng: ${lesson.relative}`);
  return { lesson, target, bytes };
});
let copied = 0;
let unchanged = 0;
for (const { lesson, target, bytes } of staged) {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  if (fs.existsSync(target) && fs.readFileSync(target).equals(bytes)) { unchanged += 1; continue; }
  const temporary = `${target}.tmp-${process.pid}`;
  fs.writeFileSync(temporary, bytes, { flag: 'wx' });
  fs.renameSync(temporary, target);
  copied += 1;
}

console.log(`Đồng bộ xong: ${copied} bài được cập nhật, ${unchanged} bài đã khớp; ${completed.length} bài complete trong manifest.`);
