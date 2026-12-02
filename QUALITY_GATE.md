# QUALITY_GATE.md — Mandatory Quality Standards & Scorecard Rubric

## 1. Release Acceptance Criteria
The product is `APPROVED` ONLY when **ALL** of the following hold simultaneously:
1. Overall QA Score **≥ 90/100** (Aspiration target: **≥ 95/100**).
2. Curriculum Quality ≥ **22.5 / 25** (90%).
3. UI/UX & Visual Design ≥ **22.5 / 25** (90%).
4. **Zero Hard Failures** (listed below).
5. **Zero unresolved Critical or High severity defects**.
6. All mandatory automated unit, integration, schema, security, and browser E2E checks executed and passing with real evidence.
7. Zero unapproved paid services or cloud cost generation.
8. Mobile responsiveness is `DEFERRED_BY_OWNER` and excluded from mandatory acceptance; desktop UI/UX remains mandatory.

## 2. Hard Failures (Automatic REJECTED)
1. Missing any lesson from the approved curriculum scope.
2. Any lesson missing Learn, Video, Code, or Quiz.
3. Missing Importance tag (`P0`–`P3`) or `importanceReason`.
4. Fabricated or dead video/reading source URLs.
5. Placeholder / stub content marked as complete.
6. Severe technical inaccuracy or outdated broken API taught as current without update note.
7. Simulated / mocked code runner output instead of real isolated execution.
8. Code runner lacking isolation (runs in server process, leaks host env/files, infinite loop hangs server).
9. Incorrect quiz answers or broken mandatory exercise tests.
10. Progress loss across reload / tab switch / restart.
11. Core feature non-functional.
12. Unresolved Critical/High security defect.
13. Missing browser automation evidence & real screenshots.
14. Fabricated QA evidence.
15. Unexpected financial cost.

## 3. Weighted Scorecard Rubric (100 Points)

| Category | Max | Sub-criteria & Weights |
|---|---:|---|
| **Curriculum Quality** | **25** | Coverage & depth (7), Technical accuracy & Node 24/26 modernity (6), Vietnamese clarity & structure (5), Verified video & reading sources (4), Prerequisite DAG & P0–P3 balance (3) |
| **UI/UX & Visual Design** | **25** | Fidelity to IDE reference & polish (7), Light & Dark separate themes & contrast (5), Typography, spacing & visual hierarchy (5), Responsive & panel resize/scroll behavior (5), Empty/loading/error states (3) |
| **Features & Learning Experience** | **15** | 3-pane flow & Focus mode (4), Persistent progress & mastery distinctions (4), Search, filters & navigation (3), Dashboard, notes, bookmarks & backup export/import (4) |
| **Code Editor & Execution** | **10** | Monaco multi-file UX & shortcuts (3), Real isolated Node execution & test runner (4), Output, errors, hints & solution UX (3) |
| **Quiz & Assessment** | **5** | Question quality & variety (2), Instant feedback & misconception explanations (2), P0 ≥ 90% / P1 ≥ 80% mastery gating & retry (1) |
| **Architecture & Code Quality** | **5** | Content-driven schema & validation scripts (2), Clean TypeScript modular code & Express 5 patterns (2), Git checkpoints & test coverage (1) |
| **Performance** | **5** | Fast load & lesson switch (2), Low RAM footprint on M1 8GB (2), Runner execution speed & cleanup (1) |
| **Security** | **5** | Sandbox isolation: no host FS/env/net leak, timeout/memory caps (3), Input validation (Zod), XSS/SQLi protection & safe headers (2) |
| **Accessibility & Reliability** | **5** | Keyboard navigation & shortcuts (2), ARIA roles & contrast (2), Graceful error recovery & zero console errors (1) |
