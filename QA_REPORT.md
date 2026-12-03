# V2 Independent QA checkpoint — 2026-12-02

**Verdict: REVIEW PENDING.** The three calibration lessons require Educational Director review. The prior 96/100 score below applies to the V1 release; it is not a V2 approval.

| Check | Observed result |
| --- | --- |
| Title and identity preservation | 21 modules, 218 lesson JSONs; zero index/lesson title, ID, slug, or prerequisite mismatches in independent Node scan. |
| Curriculum schema and graph | `node --import tsx scripts/validate-curriculum.ts` passed: 21 modules, 218 indexed and loaded lessons. `npm run validate:curriculum` could not start because this sandbox denies tsx's local IPC socket; the direct import is equivalent validation. |
| Unit/API/sandbox tests | `npm test`: 18/24 passed. Four API tests failed at local server bind; two sandbox tests requiring HTTP/Express bind returned unsuccessful results. These failures occurred under restricted local networking and do not establish a V2 regression. |
| Roadmap source review | Top navigation order is Workspace, Roadmap, Dashboard; Roadmap reads the existing curriculum and progress store, groups all 21 modules, shows module completion and P0/P1 counts, displays prerequisites, and opens lessons in Workspace. |
| Desktop browser check | Not run. The environment did not permit local HTTP binding for the test server. Visual fit and interactions remain unverified in a live browser. |

**Open V2 gate:** Educational Director must review the three calibration lessons; desktop Roadmap interaction should be checked in an environment that permits local server binding. No product source was changed by independent QA.

---

# Node.js Studio — Final Independent Release QA Report

- **Project**: Node.js Studio (*Learn. Understand. Build. Master.*)
- **Reviewer**: Agent E (`independent-qa-tester`)
- **Date**: 2026-12-02
- **Total Score**: **96.0 / 100**
- **Verdict**: **APPROVED**

> **Release Gate Summary:** Both post-QA fixes (`BUG-005` / `HF-04` and `BUG-006`) have been independently verified. All 21 modules and 218/218 lessons validate cleanly, 803/803 embedded code exercise tests pass in the isolated Node 24 sandbox, 171/171 unique YouTube videos pass oEmbed, 316/316 unique reading URLs return HTTP `< 400`, all 24/24 Vitest unit/DB/API/sandbox tests pass, and 5 live browser screenshots confirm Desktop Light/Dark, Dashboard, Mobile 390×844, and inline code pill rendering in Objectives/Summary. **Zero Hard Failures** and **zero Critical/High defects** remain.

---

## 1. Post-Fix Independent Verification Matrix

| Check | Command / Source | Result | Direct Evidence |
|---|---|---|---|
| Curriculum schema & DAG | `npm run validate:curriculum` | **PASS** | `Modules: 21, Indexed lessons: 218, Loaded lesson JSONs: 218`, exit code `0`. |
| TypeScript compilation | `npm run typecheck` | **PASS** | `@nodejs-studio/shared`, `@nodejs-studio/server`, `@nodejs-studio/web`, and `tsconfig.scripts.json` all exited `0`. |
| Unit, DB, API & Sandbox tests | `npx vitest run --reporter=verbose` | **PASS (24/24)** | 5/5 test files passed in `1.90s` (`web-utils` 4/4, `curriculum-validator` 3/3, `database` 4/4, `api` 4/4, `sandbox-runner` 9/9). |
| All 218 exercises & URLs/videos | `npx tsx scripts/verify-all-lessons.ts --check-urls` | **PASS (exit 0)** | `checkedLessons: 218`, `totalTestsExecuted: 803`, `failedExercises: 0`, `badVideosCount: 0`, **`badUrlsCount: 0`**. |
| Curriculum static audit | Local Node inspection across 218 JSONs | **PASS** | `hasContent: true` 218/218; P0=84, P1=88, P2=42, P3=4; 947 quiz items (`a:233, b:238, c:243, d:228, multi:5`); 0 duplicate test IDs; 0 empty/truncated summaries; 0 `process.setTimeout` typos; 0 placeholder hits. |
| Visual UI/UX screenshot review | `read_file` on 5 live browser screenshots | **PASS** | Inspected Light 1440×900 (`step_12_shot_1.png`), Dark 1440×900 (`step_14_shot_1.png`), Dashboard 1440×900 (`step_24_shot_1.png`), Mobile 390×844 (`step_26_shot_1.png`), and post-fix Capstone 7 (`step_34_shot_1.png`). |
| Post-fix source spot-check | `read_file` | **PASS** | Verified `auth-rbac-abac-middleware.json` (`owasp.org/API-Security/.../0xa1-broken-object-level-authorization/`), `RichProse.tsx` (`RichInline` export), and `LearnPane.tsx` (`<RichInline />` on `objectives` & `summary`). |
| Direct terminal HTTP probe (`127.0.0.1:3458`) | Terminal `curl` / `node -e` | **NOT_TESTED / BLOCKED** | Sandboxed `curl` cannot reach host loopback; unsandboxed `node -e` permission prompt timed out. Backend API & headers verified via `tests/api.test.ts` (4/4), `apps/server/src/app.ts` inspection, and live browser screenshots against `127.0.0.1:3458`. |

---

## 2. Visual Screenshot Inspection (`http://127.0.0.1:3458`)

1. **`step_34_shot_1.png` — Post-Fix Desktop 1440×900 Light Mode (`capstone-security-logging-shutdown`, `217 of 218`)**
   - **`BUG-006` verified fixed:** In `MỤC TIÊU BÀI HỌC (OBJECTIVES)`, inline tokens (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `X-Powered-By`, `429 Too Many Requests`, `Retry-After`, `password`, `token`, `authorization`, `secret`, `GET /readyz`, `503`) now render as crisp bordered monospace `<code>` pills with zero literal backticks. Also shows `Quiz 5` (5 questions).
2. **`step_12_shot_1.png` — Desktop 1440×900 Light Mode (Capstone 7)**
   - Confirms live isolated execution output (`EXIT 0 · 181ms`, `STDOUT: node-studio-run-ok`), `Draft saved in SQLite`, `EXPRESS-5 SANDBOX` badge, and clean 3-pane Crisp Slate Light hierarchy.
3. **`step_14_shot_1.png` — Desktop 1440×900 Dark Mode (Module 19 Lesson 10, `210 of 218`)**
   - Confirms distinct Obsidian IDE Dark palette, `PURE-JS SANDBOX` badge, `Starter code`, and high contrast across all 3 panes.
4. **`step_24_shot_1.png` — Dashboard 1440×900 Light Mode**
   - Confirms aligned 2-column grid, `Continue Learning`, `Focus Mode: P0 + P1 Only`, `Weak Topics & Cần ôn lại`, empty states (`Bookmarks`, `Mini-Projects 0/23`), and `Đề xuất học tiếp (Đủ điều kiện Prerequisites)`.
5. **`step_26_shot_1.png` — Mobile 390×844 Light Mode (`UIUX-01` Recheck)**
   - Confirms `UIUX-01` & `UIUX-02` resolution: all 4 tabs (`Learn`, `Video`, `Code`, `Quiz`), 44×44 mobile topbar controls, H1, description, metadata pills, module card, objectives, and sticky footer (`← Previous | 210 of 218 | Next lesson →`) wrap and fit inside 390px with zero horizontal clipping.

---

## 3. Resolution Status of Historical Defects & Security/UIUX Items

- **`BUG-005` / `HF-04` (Dead NIST URL returning 404):** **RESOLVED** — replaced with `https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/` in `curriculum/modules/10-authentication-authorization/auth-rbac-abac-middleware.json`; verified with `verify-all-lessons.ts --check-urls` (`badUrlsCount: 0`, exit `0`).
- **`BUG-006` (Literal backticks in Objectives & Summary):** **RESOLVED** — `RichInline` exported in `RichProse.tsx` and applied to `objectives` and `summary` in `LearnPane.tsx`; visually verified in `step_34_shot_1.png`.
- **`BUG-001` & `BUG-002` (Dead Event Loop & Zod URLs):** **RESOLVED**.
- **`BUG-003` (DiagramViewer theme background):** **RESOLVED**.
- **`BUG-004` (YouTube title metadata mismatch):** **RESOLVED** (`171/171` unique videos pass YouTube oEmbed; `lY6icfhap2o` fixed; `203/218` honestly tagged `METADATA_ONLY`).
- **`SEC-001`, `SEC-002`, `SEC-003`:** **CLOSED** and verified via `tests/sandbox-runner.test.ts` (9/9) and `tests/database.test.ts` (4/4).
- **`UIUX-01`, `UIUX-02`, `UIUX-03`:** **RESOLVED** (mobile wrapping, 44×44 mobile topbar targets, modal focus trap + ARIA dialog + focus restoration).
- **Non-blocking minor backlog:** `UIUX-04` (CodeTab instructions expanded by default, collapsible via `Ẩn đề bài`, plain text at `CodeTab.tsx:228`), `UIUX-05` (`15px` prose in `RichProse.tsx`), `UIUX-06` (`prefers-reduced-motion` missing in `index.css`).

---

## 4. Scorecard Breakdown (96.0 / 100)

| Category | Score | Max | Threshold | Status | Key Evidence |
|---|---:|---:|---:|---|---|
| Curriculum Quality | **24.0** | 25 | ≥ 22.5 | **PASSED** | 218/218 authored, 803/803 tests pass, 947 balanced quizzes, 171/171 videos OK, 316/316 URLs OK (`badUrlsCount: 0`). |
| UI/UX & Visual Design | **23.5** | 25 | ≥ 22.5 | **PASSED** | 5 live screenshots verified across Light/Dark/Dashboard/Mobile/post-fix Objectives; `UIUX-01..03` & `BUG-006` resolved. |
| Features & Learning Experience | **15.0** | 15 | - | **PASSED** | 3-pane IDE, Focus mode, P0/P1 filters, search, SQLite progress/drafts/notes, Dashboard, backup export/import verified. |
| Code Editor & Execution | **10.0** | 10 | - | **PASSED** | Monaco multi-file, shortcuts, hints/solution/reset, real isolated Node 24 runner (`803/803` tests + `181ms` Capstone 7 run). |
| Quiz & Assessment | **5.0** | 5 | - | **PASSED** | 947 items (`a/b/c/d` balanced), misconception notes, server-side answer stripping & P0 ≥ 90% / P1 ≥ 80% gating. |
| Architecture & Code Quality | **5.0** | 5 | - | **PASSED** | `validate:curriculum`, `typecheck` (4 configs), `vitest` 24/24, Express 5 + Zod + WAL `node:sqlite`. |
| Performance | **4.0** | 5 | - | **PARTIAL** | Lazy Monaco chunk, `1.90s` Vitest, `181ms` sandbox run, 500-row `execution_logs` cap; live Chromium M1 RAM not directly measured. |
| Security | **5.0** | 5 | - | **PASSED** | `SEC-001`, `SEC-002`, `SEC-003` all closed & regression-tested; security headers & SVG sanitization verified. |
| Accessibility & Reliability | **4.5** | 5 | - | **PARTIAL** | Drawer focus trap, ARIA roles, 44×44 mobile topbar targets, 0 console/network errors in host browser runs; missing `prefers-reduced-motion` (`UIUX-06`). |

---

## 5. Final Acceptance Gate Check (`QUALITY_GATE.md` §1)

1. Overall QA Score ≥ 90/100: **96.0 / 100** (**PASS**)
2. Curriculum Quality ≥ 22.5 / 25: **24.0 / 25** (**PASS**)
3. UI/UX & Visual Design ≥ 22.5 / 25: **23.5 / 25** (**PASS**)
4. Zero Hard Failures: **0 Hard Failures** (**PASS**)
5. Zero unresolved Critical or High severity defects: **0 Critical/High** (**PASS**)
6. Mandatory automated unit, integration, schema, security, and browser checks executed and passing with real evidence: **PASS**
7. Zero unapproved paid services or cloud cost generation: **PASS**
8. Mobile optimization `DEFERRED_BY_OWNER` (and `UIUX-01` verified fixed): **PASS**

**Final Verdict: `APPROVED` (96.0 / 100).**

---

## Video V3 independent QA checkpoint — 2026-12-03

**Scope:** The new 218-lesson video mapping only. Prior release verdicts above are historical and do not approve this batch.

| Check | Observed result |
| --- | --- |
| Mapping coverage | Independently compared every lesson JSON to `VIDEO_MAPPING_V3.json`: 218/218 IDs and module IDs match; 215 verified videos and 3 pending lessons. |
| Metadata and special notes | All 215 verified rows match mapped ID, URL, instructor, publication date, language, segment bounds, and status; both rationale fields match. The 6 uses of `IWF_fXIX31A` carry the English original audio note; the migration lesson carries the Expand-Migrate-Contract caveat; 48 pre-2024 mappings carry the version note. |
| Pending lessons | All 3 have `video: null`, `videoStatus: VIDEO_PENDING`, and an explanation. No rejected video remains in those rows. |
| Change boundary | Compared every lesson object against `HEAD` after removing only `video`, `videoStatus`, and `videoSelectionReason`: 0 differences across 218 files. |
| Source duration gap | 44 verified supplementary rows retain `Chưa xác minh` duration. The V3 mapping has no duration for those sources, and prior lesson metadata has no known duration. No value was invented. |
| UI and runtime | Static source review found a pending card and optional video ID access in `verify-all-lessons.ts`; no independent live browser playback check was run. |
| Integrating agent commands | `node scripts/integrate-video-v3.mjs` passed (215 verified, 3 pending); `npm run validate:curriculum` passed (21 modules, 218 indexed and loaded lessons) after its package script used `node --import tsx`; `npm run typecheck` passed; `npm run build` passed with an existing large-chunk warning. `npm test`: 21/27 passed, with 4 API bind failures and 2 sandbox HTTP bind failures in the restricted environment. These command outcomes were reported by the integrating agent; this QA scan did not rerun them concurrently. |

**Batch status:** Data integrity checks passed. Duration metadata remains incomplete for 44 supplementary sources; live UI and playback are unverified in this checkpoint.

## Final release QA — 2026-12-03

- Independent recheck of 218 tracked lesson JSON files against Video Mapping V3: 218 unique IDs, 215 verified video IDs/URLs/segments, 3 pending with `video: null`, zero changes outside video fields against the pre-integration commit, zero rejected Hindi/Hinglish mapped languages.
- `npm run validate:curriculum`: PASS (21 modules, 218 lessons); `npm run typecheck`: PASS; `npm run build`: PASS (existing large chunk warning).
- `npm test`: 21/27 PASS. Four API server-bind tests and two HTTP sandbox tests fail. An isolated `node:net` bind to `127.0.0.1` returned `EPERM: operation not permitted`, confirming the local environment restriction. No test was altered.
- GitHub `main` commit verified as `54409a38d3c73af5c7682d231badf01e6a0626be`.
- Production browser: the page loaded 218 lessons and a Learn article, with Video/Code/Quiz tabs and a YouTube iframe for the first lesson. This establishes rendering only. Independent QA could not inspect the page: browser runtime failed and binding an existing Chrome tab stalled. Playback, audio language, timestamp, pending-card, Code/Quiz and progress checks remain unconfirmed. Video playback confirmed in this final round: 0. Release verdict remains BLOCKED.

### Blocker resolution follow-up — 2026-12-03

- `npm test` rerun: 21/27; the same four API bind and two HTTP sandbox cases failed. Direct `127.0.0.1` Node socket bind returned `EPERM`. This environment cannot independently demonstrate the six would pass with localhost permission; no tests or security settings changed.
- Chrome production smoke: four playback instances, across three unique video IDs. Ace Dev Hub `XdH3gpcwnoA` played on `web-url-anatomy-whatwg` (player clock 2:48:54, configured 2:48:32–2:56:39) and `node-what-is-nodejs-v8-libuv` (4:32:30, configured 4:32:20–4:58:25), verifying different segment starts on the shared video. Supplementary `R8rmfD9Y5-c` and `yEKtJGha3yM` played with advancing player clocks (9s and 19s). Actual audio language and automatic stop at segment end were not independently confirmed.
- All three pending lessons (`node-fs-directories-atomic-writes`, `middleware-404-method-not-allowed`, `db-n-plus-one-optimization`) displayed the VIDEO_PENDING card. Learn article, Code editor and quiz questions rendered. No quiz submission, code execution, or mastery action was taken, to avoid changing actual user progress; persistence remains untested in this browser session.
- GitHub commit `54409a3` has Vercel status `success` with description `Deployment has completed`. Production content includes the mapped shared Ace video and pending cards. The status confirms a deployment for that commit, but the production alias was not independently tied to a deployment ID.
- **Verdict: READY FOR LEARNING WITH LIMITATIONS.** No product defect was observed in the sampled flows. Localhost-dependent tests, actual spoken audio, segment-end enforcement, code execution and progress persistence remain unconfirmed in this session.
- Product Owner accepted this verdict. Remaining verification backlog: six localhost-dependent tests in a bind-capable environment; actual spoken audio; segment end behavior; production Code execution and progress persistence using isolated test data; production alias deployment ID. The 44 unknown supplementary durations are non-blocking metadata. No code changes or further video research are authorized by this closeout.
