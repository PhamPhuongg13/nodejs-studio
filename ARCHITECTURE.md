# ARCHITECTURE.md — Node.js Studio Technical Architecture

## 1. Monorepo Structure
```text
Learn-Nodejs/
├── apps/
│   ├── web/                  # React 19 + Vite + TypeScript + Tailwind v4 IDE UI
│   └── server/               # Express 5 API + SQLite Persistence + Isolated Code Runner
├── packages/
│   └── shared/               # Zod schemas, TypeScript types (Lesson, Quiz, Progress, Execution)
├── curriculum/
│   ├── CURRICULUM_INDEX.json # Master index of modules & lessons
│   └── modules/              # Per-module lesson JSON files (00-js-backend/, 01-node-fundamentals/, ...)
├── scripts/                  # Validation, indexing, and audit scripts
├── tests/                    # Integration, security, and E2E verification tests
└── *.md / *.json             # Project governance, QA, scorecard, decisions
```

## 2. Backend (`apps/server`) — Express 5 + `node:sqlite`
- **Runtime**: Node.js 24 (`v24.18.0`), TypeScript via `tsx` (dev) / `tsc` (build).
- **Database**: SQLite via Node built-in `node:sqlite` (`DatabaseSync`), stored at `data/nodejs-studio.db` (WAL mode enabled).
  - Tables: `lesson_progress`, `code_drafts`, `quiz_attempts`, `notes_bookmarks`, `ui_preferences`, `execution_logs`.
- **REST API Endpoints**:
  - `GET /api/health` — Server, SQLite, and sandbox runner health check
  - `GET /api/curriculum` — Full index (modules + lesson summaries + prerequisites)
  - `GET /api/lessons/:slug` — Complete 4-part lesson payload
  - `GET /api/progress` / `PUT /api/progress/:lessonId` — Persist status (`viewed`, `studied`, `practiced`, `mastered`), video progress, last opened lesson
  - `GET /api/drafts/:lessonId` / `PUT /api/drafts/:lessonId` / `DELETE /api/drafts/:lessonId` — Persist & reset multi-file code drafts
  - `POST /api/execute` — Execute learner code or run exercise visible + mandatory test suite in isolated sandbox
  - `POST /api/quiz/:lessonId/submit` — Grade quiz server-side, compute P0/P1 mastery status, persist attempt
  - `GET /api/notes/:lessonId` / `PUT /api/notes/:lessonId` — Personal notes & bookmarks
  - `GET /api/preferences` / `PUT /api/preferences` — Theme, panel sizes, focus mode
  - `GET /api/backup/export` / `POST /api/backup/import` — Full progress backup & restore with Zod validation

## 3. Code Execution Engine (`apps/server/src/runner/`)
- **Never** uses `eval`, `new Function`, or `node:vm` inside the Express server process.
- Spawns an isolated child `node` process (`shell: false`) in a fresh temp directory `/tmp/nodejs-studio-runs/<runId>`:
  - Uses Node `--permission` (`--allow-fs-read=<runDir>`, `--allow-fs-write=<runDir>` for `node-core`/`sqlite-lab` profiles; read-only `<runDir>` for `pure-js`), `--max-old-space-size=128`.
  - Strips `process.env` to `{ NODE_ENV: 'sandbox', PATH: '' }`.
  - Injects a `--import` preload guard that freezes/blocks outbound network modules (`http`, `https`, `net`, `tls`, `dgram`, `dns`, `fetch`) for non-network profiles, and restricts HTTP/Express sandbox profiles to loopback ephemeral `port: 0` / in-process supertest-style dispatch without outbound internet access.
  - Enforces wall-clock timeout (default 4000ms, max 8000ms) with process-tree `SIGKILL`, plus 64KB stdout/stderr truncation cap.
  - Always deletes `/tmp/nodejs-studio-runs/<runId>` in `finally`.

## 4. Frontend (`apps/web`) — Learning IDE
- **State**: Zustand store synced with Express API (`localStorage` optimistic cache + SQLite authoritative persistence).
- **Layout**: `react-resizable-panels` for Left Sidebar, Center Learn Panel, and Right Workspace (with Focus Mode collapsing Left Sidebar and maximizing Right or Center).
- **Editor**: `@monaco-editor/react` configured for JavaScript/TypeScript/JSON/SQL with custom Light and Dark IDE themes, multi-file tabs, `⌘/Ctrl+Enter` run shortcut.
- **Markdown/Code Rendering**: Structured lesson renderer with syntax-highlighted code blocks, copy buttons, callouts (Why it matters, Under the hood, Common mistakes, Ghi vào vở), and visual SVG/Mermaid-free crisp architectural diagrams.
