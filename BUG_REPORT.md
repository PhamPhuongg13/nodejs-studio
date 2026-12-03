# V2 QA observations — 2026-12-02

- **V2-ENV-01 (verification gap):** Browser Roadmap interaction was not verified because local HTTP server binding is denied in this sandbox. Static structure and curriculum/progress wiring were reviewed. Recheck at desktop size in a browser with a disposable database.
- **V2-DATA-01 (deployment risk):** The app currently has no per-user data isolation. This is a pre-existing architectural limitation; Neon activation alone does not make public multiuser learning data private. See `EDUCATIONAL_REVIEW.md`.
- No new source-level Roadmap or title defect was confirmed by the independent checks below.

---

# Node.js Studio — Independent Defect Tracker

- **Reviewer**: Agent E (`independent-qa-tester`)
- **Date**: 2026-12-02
- **Open Critical/High Defects**: **0**
- **Open Hard Failures**: **0**
- **Open Minor Polish (Non-blocking)**: `UIUX-04` (partial + plain text prompt at `CodeTab.tsx:228`), `UIUX-05`, `UIUX-06`

---

## Resolved Defects & Hardening Items

| ID | Title | Original Severity | Current Status | Verification Evidence |
|---|---|---|---|---|
| `BUG-005` (`HF-04`) | Dead NIST SP 800-162 reading URL (HTTP 404) in `auth-rbac-abac-middleware.json` | **High (Hard Failure)** | **RESOLVED** | Replaced with `https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/` (`OWASP API1:2023 Broken Object Level Authorization`); `npx tsx scripts/verify-all-lessons.ts --check-urls` passed with `badUrlsCount: 0`, `badVideosCount: 0`, `failedExercises: 0`, exit code `0`. |
| `BUG-006` | Literal backticks rendered in Objectives and Summary lists | **Low** | **RESOLVED** | `RichInline` exported in `apps/web/src/components/common/RichProse.tsx:46` and applied to `objectives` (`LearnPane.tsx:346`) and `summary` (`LearnPane.tsx:526`); visually verified in `step_34_shot_1.png`. |
| `BUG-001` | Dead Node.js Event Loop reading URL | High | **RESOLVED** | Replaced with `https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick`; verified `badUrlsCount: 0`. |
| `BUG-002` | Dead Zod reading URL | High | **RESOLVED** | Replaced with `https://zod.dev/basics`; verified `badUrlsCount: 0`. |
| `BUG-003` | SVG diagram background ignores app theme | Low | **RESOLVED** | `apps/web/src/components/learn/DiagramViewer.tsx:76` uses `var(--bg-surface-subtle)`; `index.css:2` defines `@custom-variant dark`. |
| `BUG-004` | YouTube title metadata mismatch | Low | **RESOLVED** | 171/171 unique video IDs passed YouTube oEmbed HTTP 200; `lY6icfhap2o` metadata corrected; `METADATA_ONLY` applied honestly where unverified. |
| `SEC-001` | Sandbox package allowlist bypass via `file:`/`data:` URL | High | **CLOSED** | `npx vitest run tests/sandbox-runner.test.ts` passed 9/9 including `file:` and `data:` bypass regression tests. |
| `SEC-002` | Unauthenticated remote binding via arbitrary `HOST` | Medium | **CLOSED** | `apps/server/src/config.ts:34-39` refuses non-loopback `HOST` unless `ALLOW_REMOTE_BIND=true`; verified in `tests/database.test.ts` (4/4). |
| `SEC-003` | Unbounded `execution_logs` growth | Low | **CLOSED** | `apps/server/src/db/database.ts:522-529` prunes `execution_logs` to the latest 500 rows; verified in `tests/database.test.ts` (4/4). |
| `UIUX-01` | Mobile 390×844 Learn pane horizontal clipping | High | **RESOLVED** | Fixed in `IdeWorkspace.tsx` & `LearnPane.tsx`; visually verified in `step_26_shot_1.png` (all 4 tabs, H1, objectives, footer fit cleanly inside 390px). |
| `UIUX-02` | Mobile topbar touch targets < 44×44 | Medium | **RESOLVED** | `TopNavBar.tsx:58,247,273` use `h-11 w-11 sm:h-8 sm:w-8` on mobile controls. |
| `UIUX-03` | Mobile drawer modal accessibility | Medium | **RESOLVED** | `IdeWorkspace.tsx:104-138,279-282` implements `role="dialog"`, `aria-modal="true"`, `aria-label`, Tab/Shift+Tab focus trap, initial focus, and focus restoration. |

---

## Remaining Minor Backlog (Non-Blocking)

- **`UIUX-04` (Low — Partially Mitigated)**: `CodeTab.tsx` provides `Ẩn đề bài` and `max-h-36 sm:max-h-44 overflow-y-auto`, starts expanded (~150px) above Monaco, and renders `exercise.instructions` as plain text (`CodeTab.tsx:228`) with literal backticks.
- **`UIUX-05` (Low)**: `RichProse.tsx:96` uses `text-[15px]` instead of `16px` for long-form Vietnamese reading prose.
- **`UIUX-06` (Low)**: `apps/web/src/index.css` does not include a `@media (prefers-reduced-motion: reduce)` rule for transitions/shimmer animation.

---

## Video V3 checkpoint — 2026-12-03

- **`VIDEO-V3-01` (Low, metadata gap):** 44 verified supplementary sources display `Chưa xác minh` for duration. V3 provides no duration for these sources, and the previous lesson records lack a known value. Exact durations need source verification before replacing the label. This does not imply a broken or rejected video.
- No wrong video ID, retained video in a pending lesson, or non-video lesson field change was found in the independent 218-file scan.
- **Environment verification gap:** The original tsx CLI launcher hit IPC EPERM; after switching the package script to `node --import tsx`, the exact `npm run validate:curriculum` command passed. Six of 27 tests could not pass local bind operations (four API, two sandbox HTTP). No source defect was inferred from those failures.
