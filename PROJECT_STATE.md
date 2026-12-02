# PROJECT_STATE.md — Shared Source of Truth

## V2 continuous curriculum rewrite — 2026-12-02

- **Status:** `IN_PROGRESS` (**108 / 218 V2**): Module `00` (13/13 DONE), Module `01` (11/11 DONE), Module `02` (11/11 DONE), Module `03` (9/9 DONE), Module `04` (10/10 DONE), Module `05` (11/11 DONE), Module `06` (9/9 DONE), Module `07` (13/13 DONE), Module `08` (11/11 DONE), Module `09` (10/10 DONE; `verify-all-lessons` 41/41 tests pass). Next module: `10-authentication-authorization`.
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
