# TASK_BOARD.md — Node.js Studio Task Board

## Learn reading presentation — 2026-12-03

| Task | Status | Evidence |
| --- | --- | --- |
| Golden Sample Lesson 1 Learn presentation | IMPLEMENTED, browser QA pending | Typecheck pass; renderer test pass; full Vitest 19/25 with six sandbox HTTP binding failures; independent read-only QA completed |

## V2 continuous curriculum rewrite — CLOSED

| Task | Status | Evidence |
| --- | --- | --- |
| Rewrite remaining 215 lessons | DONE (218/218 V2) | All 21 modules (00–20) upgraded/verified to V2 standard |
| Module 00-js-backend-foundations (13 lessons) | DONE | `97fa0c5`; verify-all-lessons 93 tests, 0 failed |
| Module 01-web-node-runtime (11 lessons) | DONE | `ce4b86b`; verify-all-lessons 48 tests, 0 failed |
| Module 02-node-core-events-streams (11 lessons) | DONE | `1b80b3a`; verify-all-lessons 46 tests, 0 failed |
| Module 03-async-libuv-internals (9 lessons) | DONE | `75e0daa`; verify-all-lessons 36 tests, 0 failed |
| Module 04-native-http-networking (10 lessons) | DONE | `f8bcb6b`; verify-all-lessons 41 tests, 0 failed |
| Module 05-express5-fundamentals-routing (11 lessons) | DONE | `d2aae3e`; verify-all-lessons 44 tests, 0 failed |
| Module 06-middleware-error-handling (9 lessons) | DONE | `3068803`; verify-all-lessons 37 tests, 0 failed |
| Module 07-relational-databases-sql (13 lessons) | DONE | `4a1df21`; verify-all-lessons 52 tests, 0 failed |
| Module 08-orms-nosql-mongodb (11 lessons) | DONE | `1f37f18`; verify-all-lessons 44 tests, 0 failed |
| Module 09-rest-api-validation (10 lessons) | DONE | `a9765ff`; verify-all-lessons 41 tests, 0 failed |
| Module 10-authentication-authorization (12 lessons) | DONE | `5f745dd`; verify-all-lessons 48 tests, 0 failed |
| Module 11-realtime-integrations (9 lessons) | DONE | `23cb6fe`; verify-all-lessons 36 tests, 0 failed |
| Module 12-owasp-backend-security (11 lessons) | DONE | `a10bebf`; verify-all-lessons 44 tests, 0 failed |
| Module 13-typescript-for-backend (10 lessons) | DONE | `ab3bf9d`; verify-all-lessons 38 tests, 0 failed |
| Module 14-automated-testing (11 lessons) | DONE | `7f1b461`; verify-all-lessons 22 tests, 0 failed |
| Module 15-production-docker-cicd (10 lessons) | DONE | `b675f47`; verify-all-lessons 31 tests, 0 failed |
| Module 16-performance-concurrency-profiling (9 lessons) | DONE | `b6d6d66`; verify-all-lessons 24 tests, 0 failed |
| Module 17-redis-bullmq-scaling (10 lessons) | DONE | `44b49a3`; verify-all-lessons 20 tests, 0 failed |
| Module 18-clean-architecture-solid-nestjs (10 lessons) | DONE | `verify-all-lessons` 10/10 lessons, 20 tests, 0 failed (pre-rich V2 verified) |
| Module 19-system-design-kafka-observability (10 lessons) | DONE | `verify-all-lessons` 10/10 lessons, 20 tests, 0 failed (pre-rich V2 verified) |
| Module 20-capstone-project (8 lessons) | DONE | `verify-all-lessons` 8/8 lessons, 16 tests, 0 failed (pre-rich V2 verified) |

## V2 calibration revision — 2026-12-02

| Task | Status | Evidence |
| --- | --- | --- |
| Apply Educational Director feedback to 3 samples | READY_FOR_REVIEW | Learn/Code/Quiz aligned; advanced timeout is optional |
| Unify teaching guidelines | DONE | Both guidelines use 2–4 objectives and the same review gate |
| Roadmap data and wording check | DONE, desktop verification pending | Dynamic curriculum/progress counts; prerequisite described as guidance |
| Production Neon verification | PARTIAL | Live PostgreSQL/Neon adapter verified; count-only data check requires Product Owner in Neon SQL Editor |
| Rewrite remaining 215 lessons | BLOCKED_BY_REVIEW | Must wait for Educational Director approval |


## V2 educational quality checkpoint — 2026-12-02

| Task | Status | Evidence |
| --- | --- | --- |
| Simplify 218 lesson titles | DONE | Index and 218 lesson JSON titles match; IDs/slugs/prerequisites retained |
| Write three calibration lessons | DONE, review pending | JavaScript execution, Closure, Event Loop JSONs; eight code examples checked |
| Add dedicated Roadmap | DONE, QA pending | Top nav and `RoadmapView` use existing curriculum/progress |
| Verify Neon deployment | SOURCE AUDIT DONE, live status unknown | Conditional PostgreSQL adapter; production environment/health unavailable |
| Independent QA | REVIEW PENDING | Agent E: curriculum pass; 18/24 tests pass, six local HTTP bind failures in restricted sandbox; desktop browser check unavailable |
| Educational Director review | CHANGES REQUESTED | Ba bài mẫu chưa đạt cổng duyệt; sửa Learn/Code/Quiz theo `EDUCATIONAL_REVIEW.md` rồi duyệt lại trước khi viết 215 bài |


| Task ID | Owner | Description | Dependencies | Deliverables | Acceptance Criteria | Status | Evidence |
|---|---|---|---|---|---|---|---|
| `T-001` | AGY | Inspect workspace, Node, Git, Codex CLI, RAM | - | Env verification | Node 24.18, Git repo, tools verified | `DONE` | Verified in Phase 0 |
| `T-002` | AGY | Create governance & architecture docs | `T-001` | Governance docs | Coordination and architecture docs present | `DONE` | Workspace root docs |
| `T-003` | Agent A | Research Hỏi Dân IT, Thapa Technical 2025, supplemental catalog & official docs | `T-002` | Verified playlist catalog, `oembed-verified.json` | 171/171 unique video IDs + 316/316 reading URLs live | `DONE` | `verify-all-lessons.ts --check-urls`: `badVideosCount: 0`, `badUrlsCount: 0` |
| `T-004` | Agent C | Compare design options and lock design system | `T-002` | `DESIGN_SYSTEM.md` | Crisp Slate Studio Light + Obsidian Dark tokens | `DONE` | Contrast & UI/UX verified |
| `T-005` | Agent A/B | Build Curriculum Blueprint Modules 00–20 and validator | `T-003` | Index + validator | 21 modules, 218 lessons, acyclic DAG, P0–P3 balance | `DONE` | `validate:curriculum`: `218 / 218 PASSED` |
| `T-006` | Agent D | Build Express 5 + Vite + `node:sqlite` app and schema | `T-002`, `T-004` | Monorepo app + SEC-002/SEC-003 hardening | Typecheck, build, DB & API tests pass | `DONE` | `vitest run`: `24/24` pass |
| `T-007` | Agent D | Implement isolated code runner (`SEC-001` closed) | `T-006` | Runner + security tests | Blocks host fs/env/net/non-allowlisted packages; limits enforced | `DONE` | `tests/sandbox-runner.test.ts`: `9/9` pass |
| `T-008` | Agent C + D | Build 3-pane IDE, Monaco, Video/Quiz, Dashboard, `RichInline` | `T-004`, `T-006` | Interactive UI | Light/Dark, Desktop 1440/1280, Mobile `UIUX-01..03` & `BUG-006` resolved | `DONE` | Browser E2E 0 errors + 5 screenshots |
| `T-009` | Agent B | Author 5 Vertical Slice lessons | `T-003`, `T-005` | Initial Vertical Slice | Schema & sandbox tests pass | `DONE` | Included in 218/218 verified suite |
| `T-010` | Agent E + F | Vertical Slice & intermediate QA checkpoints | `T-007`, `T-008`, `T-009` | Intermediate reports | Superseded by final 218/218 gate | `DONE` | Archived into final QA gate |
| `T-011` | AGY / Codex | Author full Modules 00–20 curriculum (218 lessons), sync index & remediate audit items | `T-005` | 218 lesson JSONs (`00`–`20`), Capstone 1–8 | 218/218 schema valid, 803/803 sandbox tests pass, 947 balanced quizzes | `DONE` | `verify-all-lessons.ts`: `failedExercises: 0` |
| `T-012` | Agent E + F | Final Independent Curriculum Audit & Release QA Gate | `T-011` | `QA_REPORT.md`, `BUG_REPORT.md`, `QUALITY_SCORECARD.json` | Score >= 90/100, >= 90% Curriculum & UI/UX, 0 Hard Failures | `DONE` | **Agent F: `APPROVED` (`91/100` pre-minor-cleanup)**; **Agent E: `APPROVED` (`96.0/100`, 0 Hard Failures)** |

## Drive Markdown integration — 2026-12-03

| Task | Status | Evidence |
| --- | --- | --- |
| Safe Markdown reader in Learn pane | DONE | React node renderer; only HTTP(S) links become anchors; HTML remains text |
| Private Drive export → repo sync script | DONE | Manifest ID/path checks, complete preflight, atomic replacement, idempotent run |
| Sync existing completed lessons | DONE (17) | Drive articles 1–15 copied into `curriculum/articles/`; repeat sync reports 0 changes |
| Production publish | NOT STARTED | Requires pushed source commit and deployment approval path |


## Video audit batch — 2026-12-03

| Batch | Status | Evidence |
| --- | --- | --- |
| Modules 00–02 verified replacement videos | DONE (11 lessons) | 9 new lesson video fields; 2 previously integrated in `df1091e`; map synchronized |
| Validation | DONE | 218/218 curriculum rows; focused tests 3/3 |
| Full suite | PARTIAL (21/27) | 6 failures require localhost/sandbox binds blocked by execution environment |
| Modules 03+ | NOT INTEGRATED | Candidate timestamps/evidence incomplete |


## Video Audit & Replacement — 2026-12-03 batch 2

| Task | Status | Evidence |
| --- | --- | --- |
| Integrate verified replacement videos in Modules 04, 06–10, 13, 15, 20 | DONE (10 lessons) | Curriculum validation 218/218; focused validator 3/3; full suite 21/27 with 6 sandbox bind/network failures; production playback pending |
| Resolve remaining verified candidates | BLOCKED (3 lessons, Module 03) | Candidate content lacks reliable lesson-specific timestamp boundaries; no guessed ranges added |


## Production playback verification — 2026-12-03

| Task | Status | Evidence |
| --- | --- | --- |
| Production smoke check for batch 2 embeds | PARTIAL | Vercel success; Generics playback observed at 00:52; Middleware iframe rendered, playback not confirmed; remaining IDs unconfirmed |


## Video Audit & Replacement — 2026-12-03 research batch

- Six more lesson replacements integrated: four Module 05 Express lessons using Traversy Media 2024 chapter ranges, one native HTTP body lesson, and one SQL DDL lesson. Mapping: 30 verified replacement lessons, 27 integrated, 18 likely candidates, 3 verified Module 03 candidates still lack safe per-lesson ranges.
- Express source predates Express 5; version differences remain explicitly in video reasons. Production playback for new IDs remains unconfirmed.
- Five new source IDs researched for 2026 Event Loop, Node.js CI/CD, Prisma, and BullMQ. They remain candidates until spoken language, version, and exact lesson fit are checked. No source code or learner data changed.


## Video source research — 2026-12-03 follow-up

- Confirmed ByteMonk worker-threads video title, 2025-04-12 publish date and 05:44/07:19 chapters from its YouTube description; corrected lesson metadata, kept pending because spoken language/embed playback are not confirmed.
- Logged four more 2025 candidate video IDs. Five BullMQ pending lessons now share a Node.js/Redis candidate with explicit content/audio gaps; no pending lesson was counted as verified.

## Video V3 integration — 2026-12-03

| Task | Status | Evidence |
| --- | --- | --- |
| Integrate V3 lesson videos | DONE | 218 files: 215 verified, 3 pending; rerun is a no-op |
| Schema, pending UI, validator | DONE | `npm run validate:curriculum` 218/218; typecheck and build pass |
| Independent QA | DONE WITH LIMITATIONS | 0 mapping mismatches; 4 playback instances across 3 video IDs; see `QA_REPORT.md` |
| Duration and playback | BACKLOG | 44 supplementary durations unknown; actual spoken audio and automatic segment end not confirmed |

# Final release QA — 2026-12-03

- DONE: 218-lesson V3 mapping integrity, technical validation/typecheck/build, GitHub commit verification.
- CLOSED: curriculum production and Video V3 integration; Product Owner accepted **READY FOR LEARNING WITH LIMITATIONS**.

Verification backlog: six `EPERM` tests in a bind-capable environment; actual spoken audio and automatic segment end; Code execution and progress persistence with isolated test data; production alias deployment ID. See `QA_REPORT.md`.
