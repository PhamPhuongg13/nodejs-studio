# DECISIONS.md — Technical & Product Decisions Log

## 2026-12-03 — Learn article presentation

- Reuse the existing Learn pane and CodeBlock for Markdown article examples. Keep output and diagrams as separate read-only frames, and use existing light/dark CSS tokens. Do not change lesson JSON, progress, Neon, or other tabs.

## DEC-011: Calibration revision and production data boundary — 2026-12-02
- **Status:** READY_FOR_REVIEW.
- **Decision:** Required Event Loop work tests only the foundational order model. Timeout and `Promise.race` remain optional advanced material. All curriculum objectives use the 2–4 range and must map to taught examples or required practice.
- **Production evidence:** Vercel is configured with Neon/PostgreSQL variables and live health reports the PostgreSQL adapter. Do not inspect learner backup contents for verification; use count-only SQL supplied in `EDUCATIONAL_REVIEW.md`.
- **Isolation:** Keep single-owner storage for the personal deployment. Before multiuser access, backfill existing records to a legacy owner and scope every table, query, and backup by authenticated `owner_id`.


## DEC-010: Educational Director gate for V2 — 2026-12-02
- **Status:** CHANGES REQUESTED; mass rewrite remains on hold.
- **Decision:** Keep the three calibration lessons as drafts. Align objectives, runnable examples, exercises and quizzes for beginners before using them as templates. Closure is closest; Execution Context needs a function declaration example and stack trace; Event Loop needs a staged exercise and corrected `Promise.race` hint. Roadmap may keep its shared curriculum/progress source, while desktop validation and fixed stage boundaries remain follow-up checks. Neon production remains unverified; PostgreSQL health alone does not identify the provider.
- **Review:** See `EDUCATIONAL_REVIEW.md` for evidence and acceptance conditions.

## DEC-009: V2 educational calibration — 2026-12-02
- **Status:** IMPLEMENTED, Educational Director review pending.
- **Decision:** Shorten all 218 lesson titles while retaining curriculum IDs and progress keys. Use three rewritten P0 lessons to calibrate a patient Vietnamese tutor style before editing the other 215 lesson bodies. Add a Roadmap view over existing curriculum and progress, grouped into five stages without duplicating lesson data.
- **Persistence finding:** Keep current storage unchanged in this checkpoint. PostgreSQL support is conditional and live Neon activation could not be verified; user isolation and versioned migrations remain open decisions.


## DEC-001: Runtime & Target Node.js LTS
- **Date**: 2026-12-02
- **Status**: ACCEPTED
- **Context**: Local machine runs Node.js `v24.18.0` (Node 24 Krypton LTS). Official Node.js release schedule shows Node.js 26 (Lithium) entered Active LTS on Oct 28, 2026, while Node 24 remains supported LTS through Apr 2028.
- **Decision**: Target Node.js 24+ (Active/Maintenance LTS compatible with Node 24 & Node 26). All code examples and platform server code must execute cleanly on the local `v24.18.0` runtime without requiring unavailable binaries.

## DEC-002: Application Stack (Vite + React 19 + Express 5 + node:sqlite)
- **Date**: 2026-12-02
- **Status**: ACCEPTED
- **Context**: Mac Apple M1 with 8GB RAM and 24GB free disk. Section 12 suggests React/Next.js, Express 5, Tailwind CSS, Monaco Editor, Resizable Panels, SQLite, Zustand, Vitest, Playwright, and allows Lead Engineer to pick a better technical option for local-first 8GB RAM constraints.
- **Decision**: Use a lightweight TypeScript monorepo (`apps/web` + `apps/server` + `packages/shared`):
  - **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS v4 + `@monaco-editor/react` + `react-resizable-panels` + `lucide-react` + `zustand`.
  - **Backend**: Express 5 (`express@^5`) + TypeScript (`tsx` in dev, compiled JS in prod) + built-in `node:sqlite` (`DatabaseSync` — zero native C++ addon builds on M1!) + Zod v4.
  - **Testing**: `vitest` (unit/integration) + Playwright / browser automation (E2E & visual review).
- **Rationale**: Uses ~3–4x less RAM than Next.js dev server + separate heavy ORM binaries, dogfoods Express 5 (which the curriculum teaches), and provides a real local Express backend for the isolated Code Execution Engine and SQLite persistence.

## DEC-003: Code Execution Engine Isolation Strategy
- **Date**: 2026-12-02
- **Status**: ACCEPTED
- **Context**: Docker is not installed on the local machine (`docker not found`). Section 14 strictly forbids `eval`, `vm` alone, or running learner code in the main server process, and requires CPU/time, memory, output, filesystem, and network limits.
- **Decision**: Multi-layer OS/Node process sandbox per execution:
  1. Ephemeral per-run workspace directory under `/tmp/nodejs-studio-runs/<uuid>` (cleaned up in `finally`).
  2. Separate child `node` process (`spawn` with `shell: false`, `env` stripped to safe minimal vars, `cwd` set to temp run dir).
  3. Node 24 Permission Model (`--permission --allow-fs-read=<runDir> --allow-fs-write=<runDir>` where appropriate per execution profile, plus `--max-old-space-size=128` heap cap, no `--allow-child-process`, no `--allow-worker` unless profile requires).
  4. Strict wall-clock timeout (e.g. 5s default, `SIGKILL` process group), stdout/stderr byte cap (e.g. 64KB), and network-blocked preload guard for non-HTTP profiles (disabling `fetch`, `http`, `https`, `net`, `dgram`, `tls` unless profile is `http-sandbox` bound only to ephemeral loopback/in-process test harness).
  5. Profile-driven execution (`pure-js`, `node-core`, `http-sandbox`, `express-sandbox`, `sqlite-lab`) so HTTP/Express/SQLite exercises run real Node/Express/SQLite tests against ephemeral resources without exposing host files, secrets, or external network.

## DEC-004: Content-Driven Curriculum Storage
- **Date**: 2026-12-02
- **Status**: ACCEPTED
- **Context**: Curriculum will span 20+ modules (200–250 planned lessons). Hardcoding into React components or loading one monolithic file would bloat memory and token usage.
- **Decision**: Store `curriculum/CURRICULUM_INDEX.json` (lightweight module & lesson metadata, prerequisites, importance, order) plus per-module folders `curriculum/modules/<moduleId>/<lessonSlug>.json` validated strictly by a Zod schema script (`scripts/validate-curriculum.ts`). Server indexes and serves lessons on demand with in-memory caching.

## DEC-005: Teach Runtime-Specific Event Loop and SQLite Status
- **Date**: 2026-12-02
- **Status**: ACCEPTED
- **Context**: Node.js queue ordering differs between some CommonJS and top-level ES module contexts; `node:sqlite` stability changed during Node 24.
- **Decision**: Curriculum must qualify `process.nextTick()` ordering by execution context and state that `node:sqlite` is Release Candidate (Stability 1.2) from Node.js 24.15+, rather than describing it as production-stable without qualification.

## DEC-006: Isolate Browser QA Data
- **Date**: 2026-12-02
- **Status**: ACCEPTED
- **Context**: The Chrome QA run used the repository's default SQLite database and wrote a draft, progress, and execution logs while validating the learner workflow.
- **Decision**: Browser QA must set `DB_PATH` to a dedicated disposable database under `/private/tmp` before starting the server. Do not point interactive test runs at the learner's default `data/nodejs-studio.db`.

## DEC-007: Desktop-First Scope (Product Owner Approved)
- **Date**: 2026-12-02
- **Status**: ACCEPTED
- **Decision**: Preserve the desktop three-panel experience as primary for personal MacBook learning. Mobile optimization is optional backlog work and must be labeled `DEFERRED_BY_OWNER`, never PASS. Desktop UI/UX, independent security review, and final QA remain mandatory. Curriculum production may proceed while platform reviews are pending.

## 2026-12-02 — Curriculum Batch 001
Use MDN topic pages as primary reading sources and topic-specific YouTube videos with search-verified metadata. Keep P0/P1 importance aligned with the curriculum blueprint. Exercise reference solutions must pass embedded mandatory tests before counting a lesson as complete. The local tsx CLI cannot open its IPC pipe in this sandbox; run curriculum validation through `node --import tsx scripts/validate-curriculum.ts`.

## 2026-12-02 — Batch 001 continuation
Search-verified YouTube pages supply lesson-specific videos. When exact duration is unavailable, record `Chưa xác minh` rather than inventing a timestamp. Keep content and exercise tests available while metadata verification remains open.

## DEC-008: Simplified personal learning workspace — 2026-12-02
- **Status**: ACCEPTED (owner direction)
- **Decision**: Reuse the single existing three-panel Learning Workspace and LessonSchema for all lessons. Produce lesson data directly in batches of 10–15; no content subagents, YouTube API, cloud database, authentication, paid services, or mobile release requirement. Store one accurate YouTube URL/ID and optional timestamps per lesson; unknown duration or publication metadata may remain explicitly unverified. Keep isolated local execution and persistent progress. Independent QA and security review remain release gates.

## 2026-12-02 — Curriculum Batch 002
Authored Module 00 lessons 12–13 and Module 01 lessons 1–8. Independent review prompted specific quiz explanations, concept-aligned exercises and stronger boundary tests; 30 mandatory runner tests pass. Reused the existing lesson schema and runner without UI or architecture changes. Official documentation and the existing verified playlist catalog supply sources. The reference site was unavailable to web retrieval and browser inspection was blocked by automatic approval review for possible exposure of unrelated private Chrome tabs; visual comparison is unverified.

## 2026-12-02 — Continuous curriculum production
Continue authoring directly in index order using the existing schema and sandbox runner. Module 01 is complete and Module 02 is in progress. No platform architecture change.

Module 03 completed using built-in Node APIs and direct lesson data. Keep explicit qualification for CJS/ESM nextTick ordering and cancellation semantics.

Module 04 uses the existing `http-sandbox` profile for HTTP semantics and route-core exercises. Network server binding is still an unresolved sandbox test constraint; do not claim full HTTP integration coverage. Keep optional video metadata explicitly unverified.

Module 05 exercises use the existing `express-sandbox` profile and test real Express route registration plus handler behavior without opening a listening socket in this restricted environment. Final app-level integration tests remain pending.

Module 06 Multer lesson tests the runnable upload policy object within the existing Express sandbox because Multer is not installed or allowlisted in the runner. The lesson states this boundary explicitly and describes applying the policy in a local integration lab; real multipart integration remains a final QA item.

Module 07 tests use real `node:sqlite` in-memory execution for SQL. PostgreSQL `pg` is not installed and no server is available, so that lesson validates the parameterized query contract with a test double; live pg integration remains open for final QA. Avoid inventing a live database result.

Module 08 uses version-pinned Prisma ORM 7 documentation because Prisma 8 is changing schema/CLI conventions; library behavior exercises use injected client contracts since Prisma, Drizzle, Mongoose, and MongoDB are not installed. No paid Atlas account or cloud DB is required. Live integrations remain final QA work.

## 2026-12-02 — Module 09 complete
- Range parsing, OpenAPI document construction and inventory transaction lab use the existing LessonSchema and runner. Inventory lab executes real SQLite and Zod; Range/OpenAPI lessons test real JS contract logic without claiming HTTP upload or deployment integration.

## Update 2026-12-02
Authentication labs use real Node crypto and SQLite. Scrypt test cost is explicitly educational, with OWASP production guidance linked; JWT HMAC verifier is explicitly narrow lab code, with JOSE library recommended for production.

## Update 2026-12-02
Auth lessons use narrowly scoped local labs for crypto, JWT, OAuth URL, and SQLite token lifecycle. They explicitly distinguish lab verification from provider integration, deployment, and production authentication.

## Update 2026-12-02
Realtime lessons use actual JS/SQLite logic in the current runner and explicitly say when no WebSocket/SSE/SMTP network integration was exercised. Stored notification replay is the durable path; fanout is transient.

## Update 2026-12-02
Security lessons use real sandbox logic but do not claim full network/production verification. Direct topic reading links replaced two documentation root URLs caught by curriculum validator.

## Handoff update — 2026-12-02
TypeScript lessons use real `.ts` entry files where appropriate. Node 24 sandbox executes type stripping for runtime mandatory tests; seven TypeScript reference solutions were also checked separately with strict `tsc --noEmit`. The tsconfig lesson is a configuration exercise and not a `.ts` source file.

## 2026-12-03 — Drive Markdown rendering and sync
- Keep each full lesson JSON authoritative for its stable lesson ID, progress key, Video, Code, Quiz, importance, and runtime metadata. Drive Markdown supplements only the Learn pane.
- Render Markdown as React elements with no HTML interpretation. Permit links only for `http:` and `https:` and add `noopener noreferrer` to new tabs.
- Mirror only manifest rows marked `complete`, into `curriculum/articles/<module>/<lesson_id>.md`. The sync script accepts a private Drive export and manifest, validates all files before writing, and is idempotent. It never reads credentials or changes the manifest.
- Automated Drive API access is not configured in the repository. Export with the authenticated Drive connector; keep it private. Do not add a service account or publish the Drive folder to remove that manual export step without an explicit secure setup.


## 2026-12-03 — Video replacement integration
- Integrate only `VERIFIED` replacements with specific lesson IDs and supported timestamp ranges; use whole-video playback only when the lesson fits the complete video.
- Reuse existing chapter evidence for `32M1al-Y6Ag`; record integration status in the mapping so later batches skip completed rows.
- Keep Module 03 candidates out of this batch while timestamp evidence is missing. Preserve Learn, UI, Code, Quiz, and database content.


## 2026-12-03 — Video Audit & Replacement batch 2

- **Decision:** Integrate 10 evidence-backed replacements in one batch and preserve uncertainty explicitly. Keep three Module 03 candidates unintegrated until reliable lesson-specific timestamps are available; do not guess offsets.
- **Validation:** Curriculum validator 218/218 and focused tests 3/3 pass. Full test run is 21/27; six failures are sandbox test-server binding and isolated-network expectations. Production playback checks remain pending deployment.


## 2026-12-03 — Playback evidence boundary

- **Decision:** Treat a rendered iframe as evidence of URL/title wiring only. Mark actual playback confirmed only when the player advances; one short playback was confirmed for TypeScript Generics. Do not claim other batch videos passed playback without that signal.


## Video Audit & Replacement — 2026-12-03 research batch

- Six more lesson replacements integrated: four Module 05 Express lessons using Traversy Media 2024 chapter ranges, one native HTTP body lesson, and one SQL DDL lesson. Mapping: 30 verified replacement lessons, 27 integrated, 18 likely candidates, 3 verified Module 03 candidates still lack safe per-lesson ranges.
- Express source predates Express 5; version differences remain explicitly in video reasons. Production playback for new IDs remains unconfirmed.
- Five new source IDs researched for 2026 Event Loop, Node.js CI/CD, Prisma, and BullMQ. They remain candidates until spoken language, version, and exact lesson fit are checked. No source code or learner data changed.


## Video source research — 2026-12-03 follow-up

- Confirmed ByteMonk worker-threads video title, 2025-04-12 publish date and 05:44/07:19 chapters from its YouTube description; corrected lesson metadata, kept pending because spoken language/embed playback are not confirmed.
- Logged four more 2025 candidate video IDs. Five BullMQ pending lessons now share a Node.js/Redis candidate with explicit content/audio gaps; no pending lesson was counted as verified.

## 2026-12-03 — Video V3 integration

- Use V3 for video IDs, URLs, language, status, and segment bounds; use primary course metadata for course titles and durations.
- Clear rejected videos from the three pending lessons and preserve every non-video lesson field and learner progress.
- Label unknown supplementary durations `Chưa xác minh`. Preserve transcript-level verification only when the mapped ID matches the existing video.

# Final QA decision — 2026-12-03

- Keep release verdict BLOCKED until actual production video playback, segment switching, pending UI and Learn/Code/Quiz/Progress have been observed. Do not treat six `EPERM` localhost test failures as confirmed product regressions or alter tests to hide them.

Follow-up: With four observed playback instances, shared-video segment starts, three pending cards and Learn/Code/Quiz rendering, the Product Owner accepted **READY FOR LEARNING WITH LIMITATIONS** and closed curriculum and Video V3 development. Avoid changing real learner progress to prove persistence; retain unverified audio, segment end, Code execution, progress persistence, production alias deployment ID and six sandbox-bound tests in the verification backlog.
