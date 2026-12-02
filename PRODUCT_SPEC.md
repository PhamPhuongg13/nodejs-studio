# PRODUCT_SPEC.md — Node.js Studio

> **Owner scope update (2026-12-02):** Desktop-first for personal MacBook learning. Preserve the desktop three-panel workspace. Mobile optimization is optional backlog work (`DEFERRED_BY_OWNER`), not a release criterion. Desktop UI/UX remains mandatory.

## 1. Product Vision
**Node.js Studio** (*Learn. Understand. Build. Master.*) is a local-first, IDE-inspired learning platform for mastering Node.js and Backend Engineering from JavaScript runtime fundamentals through Production Backend, System Design, and a Capstone Project.

## 2. Target Audience
Students who already know basic programming and algorithms and want deep, practical mastery of backend engineering—understanding internals, writing real code, passing automated tests, and building production systems.

## 3. Core Workspace Experience (3-Pane IDE Layout)
1. **Top Navigation Bar**:
   - Node.js Studio logo & title
   - Roadmap / Dashboard view switcher
   - Global lesson search (`⌘K` / `/`)
   - Keyboard shortcuts modal (`?`)
   - Light / Dark theme toggle (separate handcrafted Light & Dark palettes)
   - Overall progress indicator + P0/P1 mastery pill
   - Settings & Progress Backup (Export/Import JSON)
2. **Left Sidebar — Learning Roadmap** (collapsible & resizable):
   - Overall progress & Continue Learning card
   - Quick search & Importance filter (`All`, `P0`, `P1`, `P2`, `P3`, `Focus P0+P1`)
   - Expand/collapse modules (00–20) with per-module progress bars
   - Lesson rows with status (`not_started`, `viewed`, `studied`, `practiced`, `mastered`) and Importance badge
3. **Center Panel — Learn** (independent scroll):
   - Breadcrumb (`MODULE / LESSON X OF Y`) + Importance Badge + `importanceReason` tooltip/drawer
   - Title, short description, Module progress card
   - Learning Objectives & Prerequisites (with clickable links)
   - Why This Matters
   - Vietnamese Concept Explanation (structured, accurate, English technical terms preserved)
   - Under the Hood (where relevant)
   - Code Examples (syntax-highlighted, copyable)
   - Visual Diagram (SVG/Mermaid/ASCII schematic where helpful)
   - Common Mistakes
   - Chốt kiến thức – Ghi vào vở
   - Selected Reading Sources (verified direct URLs + verification status)
   - Personal Notes box (persisted in SQLite) & Bookmark toggle
   - Sticky footer: `← Previous` | `X of Y` | `Next lesson →`
4. **Right Workspace** (resizable, Focus Mode, independent scroll, state preserved across tabs):
   - **Tab 1: Video**: Curated YouTube embed, title, instructor, date, duration, language, subtitle availability, start/end timestamps, selection rationale, fallback YouTube link, mark video watched.
   - **Tab 2: Code**: Monaco Editor (multi-file tabs, Reset code, Save draft, Hint drawer, Solution reveal toggle, `⌘/Ctrl + Enter` run shortcut), Output & Test Cases pane (visible + mandatory test results, stdout/stderr, execution timing, security sandbox profile badge), `Run Code` & `Run Tests` & `Mark Studied & Next`.
   - **Tab 3: Quiz**: Conceptual, Predict Output, Debugging, Scenario, Multiple Choice & Multiple Answer questions; instant grading, explanation of correct answer & common misconceptions, retry support, persisted best/latest score & mastery check (P0 ≥ 90%, P1 ≥ 80%).

## 4. Dashboard & Review Views
- Overall progress, P0 mastery, P1 mastery, current module, weak topics (failed quizzes / incomplete P0s), recommended review, completed mini-projects, Focus P0/P1 learning mode.
- Export / Import progress backup (JSON) without ever deleting user data unintentionally.

## 5. Importance Tag System
- **P0 — MUST MASTER** (Red): Core backend survival skills. Mandatory tests + Quiz ≥ 90% required for mastery.
- **P1 — IMPORTANT** (Orange): Frequent production skills. Mandatory tests + Quiz ≥ 80% required for mastery.
- **P2 — GOOD TO KNOW** (Blue): Supporting skills. Short practice completion.
- **P3 — OPTIONAL** (Gray): Specialized/extended topics. Never blocks main roadmap progress.
