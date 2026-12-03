# PROJECT_STATE.md — Shared Source of Truth

## Final release QA — 2026-12-03

- Mapping integrity passed for all 218 lessons (215 verified, 3 pending); Learn, Code, Quiz, and lesson IDs unchanged by V3 integration.
- Validation, typecheck, and build passed. Tests: 21/27; six localhost-dependent failures remain under `EPERM` binding restriction. GitHub main matches integration commit `54409a3`.
- Initial browser checkpoint could confirm rendering only; the follow-up below supersedes that provisional result.

### Follow-up result

- Final verdict: **READY FOR LEARNING WITH LIMITATIONS**. Chrome verified four short playback instances (two Ace segments sharing one video ID, two supplementary videos), all three pending cards, and Learn/Code/Quiz rendering. Product Owner progress was not changed.
- Six localhost-dependent tests remain unverified under `EPERM` (21/27 pass). Audio language, automatic segment end, code execution and persisted progress were not checked in this session. Vercel reported a successful deployment of `54409a3`; production alias identity was not independently proven.
- Product Owner accepted this verdict. Curriculum production and Video V3 integration are closed; outstanding verification is retained as backlog, not active development. No product code was changed for final QA.

## Learn reading presentation — 2026-12-03

- Golden Sample Lesson 1 now uses framed examples, output, diagrams, tables, callouts, and a summary card in the Learn pane. Approved article content and lesson IDs remain untouched by this batch.
- Typecheck passes. Focused Markdown renderer test passes. Full Vitest: 19/25 pass; six existing HTTP binding tests fail in this sandbox. Independent read-only QA reviewed the diff; no browser QA was claimed.

## V2 continuous curriculum rewrite — 2026-12-02

- **Status:** `DONE` (**218 / 218 V2**): Modules `00`–`20` DONE (`218/218` lessons, `verify-all-lessons` 100% pass).
- **Roadmap:** giữ năm chặng; tổng module/bài và tiến độ lấy từ curriculum/progress; prerequisite được mô tả là gợi ý.
- **Production DB:** Vercel Production có cấu hình Neon/PostgreSQL; live health xác nhận PostgreSQL adapter `postgres-neon`. Kiểm tra count-only trong Neon còn cần Product Owner thực hiện theo `EDUCATIONAL_REVIEW.md`.


## V2 educational quality checkpoint — 2026-12-02

- **Current phase:** Educational Director requested changes to three calibration lessons. Do not mass-rewrite the other 215 lessons.
- **Educational Director review (2026-12-02):** Checkpoint `89e6d54` chưa được duyệt làm mẫu để viết lại 215 bài. Closure gần đạt; Execution Context thiếu ví dụ cho function declaration và stack trace; Event Loop có bài tập vượt mức nhập môn và gợi ý `Promise.race` sai. Xem `EDUCATIONAL_REVIEW.md`. Roadmap được duyệt về nguồn dữ liệu, còn kiểm tra desktop mở; Neon production chưa xác minh.
- **Implemented:** 218 shorter lesson titles (index and lesson JSON aligned); tutor-style lessons for JavaScript execution, Closure, Event Loop; dedicated Roadmap view with 21 modules, five stages, prerequisites, priorities and live progress.
- **Neon:** PostgreSQL adapter exists behind `DATABASE_URL`/`POSTGRES_URL`, but deployed activation was not verified. No versioned migrations or user isolation. See `EDUCATIONAL_REVIEW.md`.
- **Preservation:** IDs, slugs, prerequisites, videos, exercises and progress keys unchanged. Existing uncommitted curriculum edits found at task start were preserved.
- **Review docs:** `TEACHING_GUIDELINES.md` and `EDUCATIONAL_REVIEW.md`.
- **Independent V2 QA:** Curriculum and web TypeScript checks pass. `npm test` passed 18/24; six tests require local HTTP binding denied by this sandbox. Desktop Roadmap browser check and V2 approval remain open; V1 96/100 score below is historical.


- **Last Updated**: 2026-12-02
- **Current Phase**: **RELEASE READY — Independent QA APPROVED (`96.0 / 100`)**
- **Owner scope update**: Desktop-first approved (`1440×900`, `1280×800`, Light & Dark themes); Mobile (`390×844`) was marked `DEFERRED_BY_OWNER`, and historical `UIUX-01`/`UIUX-02` fixes were nonetheless verified resolved cleanly in browser screenshots.
- **Runtime**: Node.js `v24.18.0`; npm `11.16.0`; `node:sqlite` (WAL mode)
- **Git**: Repository initialized on `main` (`Learn-Nodejs`); all source, curriculum, test, build, and QA artifacts reside in workspace
- **Completed**:
  - Governance, design system, architecture, Express 5 REST API, `node:sqlite` WAL persistence, isolated Node 24 `--permission` sandbox (`SEC-001`, `SEC-002`, `SEC-003` all closed & regression-tested).
  - Full React 19 + Vite 8 + Tailwind v4 + Monaco 3-pane Learning IDE + Dashboard + Search `⌘K` + Focus P0/P1 + Backup JSON Export/Import + `RichInline` rendering (`BUG-006` fixed).
  - **218 / 218 authored lesson JSONs across all 21 modules (`00`–`20`)**, all `hasContent: true` in `curriculum/CURRICULUM_INDEX.json`, acyclic DAG, 947 quiz items evenly balanced across `a/b/c/d` (`P0 >= 5`, `P1 >= 4`), 171/171 unique YouTube videos passing oEmbed, and 316/316 unique reading URLs returning HTTP `< 400`.
- **Independent Curriculum Audit (`Agent F`)**: **APPROVED** (`91 / 100` on post-remediation re-audit, followed by final cleanup of duplicate test IDs, truncated summaries, and M14 prose).
- **Independent QA Release Verdict (`Agent E`)**: **`APPROVED` (`96.0 / 100`, 0 Hard Failures, 0 Critical/High defects)** — see [QA_REPORT.md](file:///Users/vuphuongpham/Desktop/Learn-Nodejs/QA_REPORT.md), [BUG_REPORT.md](file:///Users/vuphuongpham/Desktop/Learn-Nodejs/BUG_REPORT.md), [QUALITY_SCORECARD.json](file:///Users/vuphuongpham/Desktop/Learn-Nodejs/QUALITY_SCORECARD.json).
- **Verified Checks (latest clean run)**:
  - `npm run validate:curriculum`: `Modules: 21, Indexed lessons: 218, Loaded lesson JSONs: 218` — **PASSED**
  - `npm run typecheck`: `shared`, `server`, `web`, `scripts` — **PASSED**
  - `npm run build`: production bundles built cleanly (`shared`, `server`, `web`) — **PASSED**
  - `npx vitest run --reporter=verbose`: `5/5` files, **`24/24` tests PASSED**
  - `npx tsx scripts/verify-all-lessons.ts --check-urls`: `checkedLessons: 218`, **`totalTestsExecuted: 803` (`failedExercises: 0`)**, `badVideosCount: 0`, `badUrlsCount: 0`
  - Live Browser E2E (`http://127.0.0.1:3458`): Desktop Light/Dark `1440×900`, `1280×800`, Dashboard, Mobile `390×844`, Monaco Run/Test, Quiz grading & SQLite reload persistence, Backup Export, `BUG-006` inline code pills — `0` console/page errors, `0` network errors `>= 400`.
- **Remaining Non-Blocking Backlog**: `UIUX-04` (CodeTab instructions collapsible prompt plain text), `UIUX-05` (`15px` prose vs `16px`), `UIUX-06` (`prefers-reduced-motion` media query in `index.css`).

## Drive lesson integration — 2026-12-03

- Safe Markdown renderer is wired to the Learn pane and keyed by module + lesson ID; existing JSON remains authoritative for Video, Code, Quiz, and progress.
- Private Drive export importer added at `scripts/sync-drive-lessons.mjs`; it copies complete manifest rows into `curriculum/articles/` after path, duplicate, and content checks. Re-running an unchanged export is a no-op.
- As of this update, 17 complete Markdown lessons were fetched from the authorized Drive folder and synced to the repo. The user's Drive→repo integration is functional through a private export, while direct API automation is not configured.
- `npm run build` passed with 15 Markdown articles bundled. Bundle analyzer warns existing CodeTab chunk exceeds 500 kB; deployment not attempted from this task.


## Video audit integration — 2026-12-03

- Integrated 11 verified replacement lessons across Modules 00–02: 2 already present from `df1091e` and 9 added in this batch.
- Replacement IDs: `R8rmfD9Y5-c`, `32M1al-Y6Ag`, and `ENrzD9HAZK4`. Traversy chapter ranges reuse the existing audit and source-repository timestamps; Fireship metadata and short playback were checked.
- Validation: 218/218 lesson JSONs pass; focused validator tests 3/3 pass. Full suite: 21/27 pass; 6 server/sandbox tests could not bind under the execution environment.
- No Learn, UI, Code, Quiz, database, or lesson progress fields changed.


## Video Audit & Replacement — 2026-12-03 batch 2

- Integrated 10 verified replacements across Modules 04, 06–10, 13, 15, and 20. Mapping records 21/24 verified replacement lessons integrated across 11 unique replacement video IDs; 3 Module 03 candidates remain unintegrated because lesson-specific timestamps are not established.
- Curriculum validation passed (21 modules, 218/218 lessons); focused curriculum validator tests passed (3/3).
- Full test suite: 21/27 passed. Six failures are environment-related in this sandbox: four API tests cannot bind a test server, and two isolated-runner tests fail their local-network/bind expectations.
- Metadata, English audio, and chapter ranges were checked against the existing source evidence. Production playback checks for this batch are pending deployment; no full videos were watched.


## Production playback verification — 2026-12-03

- Commit `f064093` is deployed successfully to Vercel. Production displays the corrected TypeScript Generics video ID and 00:49–09:24 range; playback was observed at 00:52 in the “When To Use Generics” section.
- The Middleware lesson rendered its expected video ID and 143:33–178:34 range. Its player controls did not expose a playback result during the short check, so the remaining new video IDs are recorded as unconfirmed for playback.


## Video Audit & Replacement — 2026-12-03 research batch

- Six more lesson replacements integrated: four Module 05 Express lessons using Traversy Media 2024 chapter ranges, one native HTTP body lesson, and one SQL DDL lesson. Mapping: 30 verified replacement lessons, 27 integrated, 18 likely candidates, 3 verified Module 03 candidates still lack safe per-lesson ranges.
- Express source predates Express 5; version differences remain explicitly in video reasons. Production playback for new IDs remains unconfirmed.
- Five new source IDs researched for 2026 Event Loop, Node.js CI/CD, Prisma, and BullMQ. They remain candidates until spoken language, version, and exact lesson fit are checked. No source code or learner data changed.


## Video source research — 2026-12-03 follow-up

- Confirmed ByteMonk worker-threads video title, 2025-04-12 publish date and 05:44/07:19 chapters from its YouTube description; corrected lesson metadata, kept pending because spoken language/embed playback are not confirmed.
- Logged four more 2025 candidate video IDs. Five BullMQ pending lessons now share a Node.js/Redis candidate with explicit content/audio gaps; no pending lesson was counted as verified.

## Video V3 integration — 2026-12-03

- Integrated the V3 mapping into all 218 lessons: 215 `VERIFIED`, 3 `VIDEO_PENDING` with `video: null`.
- Independent QA found 0 mapping mismatches and 0 non-video field changes. The pending UI and validator now handle absent videos.
- `npm run validate:curriculum` passed (21 modules, 218 lessons) after switching its runner from the blocked `tsx` CLI IPC path to `node --import tsx`; typecheck and build passed. Tests passed 21/27, with six server/sandbox bind failures.
- 44 supplementary durations remain `Chưa xác minh` because no verified duration was supplied. Live playback was not checked.
