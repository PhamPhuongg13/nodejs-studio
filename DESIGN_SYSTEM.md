# DESIGN_SYSTEM.md — Node.js Studio

> **Version**: 1.0 (Locked Design Specification)
> **Owner**: Agent C (UI/UX Designer)
> **Status**: APPROVED FOR IMPLEMENTATION (`apps/web`)
> **References**: `PRODUCT_SPEC.md`, `QUALITY_GATE.md`, `ARCHITECTURE.md`, Solidity Studio Reference Screenshots

---

## 1. Reference Analysis

### 1.1 What Works in the Solidity Studio Reference Screenshots
Inspection of the two reference screenshots (`media_1796180821424_4b7e35a7.jpg` — Video tab; `media_1796180837122_6ff7d029.jpg` — Code tab) reveals a disciplined, high-signal IDE learning architecture:

1. **Dark Slate Topbar Anchor (`#0f172a`)**:
   - A 52px–56px dark slate header frames the entire application above the bright workspace, creating an immediate visual boundary between global navigation (`Logo`, `Find a lesson ⌘K`, `Light/Dark toggle`, `43 / 95 topics` overall progress) and lesson content.
   - The dark-pill search trigger (`#1e293b` fill, `#334155` border, `⌘K` kbd badge) feels native to VS Code / Linear without dominating the header.
2. **Crisp Light Sidebar (`#f8fafc`) + Pure White Learning Canvas (`#ffffff`)**:
   - Clear tonal separation between navigation (`#f8fafc`) and reading (`#ffffff`) using only 1px hairline borders (`#e2e8f0`) — zero drop-shadow clutter.
   - Left sidebar packs high information density cleanly: overall progress bar, `CONTINUE LEARNING` action card, inline `Search /` filter, and collapsible module cards (`COURSE 01` .. `COURSE 04`) with completion ratio (`14/14`) and status (`Complete • 100%` green vs `In progress • 63%` blue).
3. **Structured Center Learning Pane**:
   - Uppercase cobalt-blue breadcrumb (`APPLICATIONS & TOKENS / TOPIC 7 / 18`), concise H1 title, embedded module progress card, clean prose, and bordered `EXAMPLE` code blocks (`#f8fafc` header strip with language label) keep the reader oriented.
   - Sticky bottom footer (`← Previous` | `54 of 95` | `Next lesson →`) guarantees effortless linear navigation regardless of scroll position.
4. **Tabbed Right Workspace + Dark Editor Pane**:
   - Sub-header (`Workspace` + status indicator + `Focus` toggle + compiler/runtime status badge) sits cleanly above crisp bottom-bordered tabs (`Code`, `Video`, `Solution`).
   - In the Code tab, keeping the Monaco-style editor dark (`#0b1120` / `#111827`) even in Light Mode provides high syntax legibility and eliminates bright-white glare during long coding sessions.
   - Collapsible `Output` drawer (`Clear`, `Hide ⌄`) separates editor input from runtime feedback without stealing permanent vertical height.
   - Sticky bottom action bar (`Changes saved locally` left + solid green primary `▶ Run code` CTA + secondary `Mark studied & next →` right) anchors the core action loop cleanly.

---

### 1.2 What We Refine for Node.js Studio
While preserving the structural clarity of the Solidity Studio reference, **Node.js Studio** introduces deeper backend engineering workflows, Vietnamese prose, and strict `QUALITY_GATE.md` requirements that require targeted refinements:

| Area | Reference Limitation | Node.js Studio Refinement |
|---|---|---|
| **Importance Tags (`P0`–`P3`)** | Not present; all lessons look equally critical. | Add compact, restrained `P0` (Red), `P1` (Amber-Orange), `P2` (Blue), `P3` (Neutral Gray) badges + clickable `importanceReason` popover/drawer. **Anti-clutter rule**: keep all surrounding chrome neutral slate/white so Importance tags carry clear signal without creating a "rainbow dashboard". |
| **Tab Architecture** | `Code`, `Video`, `Solution` (no dedicated Quiz tab). | Lock right workspace tabs to **`Video`** (with duration/timestamp pill), **`Code`** (with dirty/draft dot), and **`Quiz`** (with mastery score pill / check). Move **Hints** (collapsible drawer) and **Solution** (explicit reveal toggle with confirmation) *inside* the `Code` tab so learners try solving exercises before peeking. |
| **True Light & True Dark Mode** | Reference only demonstrates Light Mode with a dark topbar and dark Monaco pane. | Handcraft **two independent palettes** (Light Mode and Dark Mode — never `filter: invert()`). In Dark Mode, elevate surfaces using layered obsidian/slate (`#0b1120` → `#111827` → `#182235`) and 1px `#1e293b` hairlines while preserving WCAG AA+ contrast on every muted label and semantic badge. |
| **Resizable Panels & Independent Scroll** | Fixed static column proportions visible. | Use `react-resizable-panels` with 1px hairline dividers that expand to a 3px `#2563eb` active drag rail on hover/drag. Lock viewport height (`100dvh`) on desktop (`≥1024px`) so Left Sidebar, Center Learn, and Right Workspace scroll independently without outer page scrollbars. |
| **Focus Learning Mode** | `Focus` button shown in Workspace bar, behavior unspecified. | Implement true **Focus Mode**: (1) collapses Left Sidebar, (2) expands Center Learn + Right Workspace to optimal 45% / 55% split (or 100% single-pane maximize toggle inside Right Workspace), and (3) offers a `Focus P0+P1` curriculum filter across Roadmap and Dashboard. |
| **Dashboard & Backup Views** | Course-only view; no weak-topic review or JSON backup. | Add a `Roadmap | Dashboard` switcher in the topbar. Dashboard displays Overall Progress, P0 Mastery (`≥90%`), P1 Mastery (`≥80%`), Weak Topics (failed quizzes / incomplete P0s), Recommended Review queue, Mini-Projects, and JSON Export/Import backup. |
| **Vietnamese + English Technical Prose** | English-only short stubs. | Enforce `65ch–72ch` prose measure, `1.65` line-height for clean Vietnamese diacritics (`dấu thanh`, `dấu mũ`), subtle inline code chips for preserved English terms (`Event Loop`, `libuv`, `ReadableStream`), and 4 distinct callout treatments (`Why This Matters`, `Under the Hood`, `Common Mistakes`, `Ghi vào vở`). |
| **Sandbox & Execution Transparency** | Generic `SOLIDITY COMPILER` pill. | Replace with live sandbox profile indicator (`NODE 24 SANDBOX · ISOLATED` / `HTTP-SANDBOX` / `SQLITE-LAB`), plus structured Visible vs Mandatory Test Case pass/fail rows, stdout/stderr tabs, execution time (`ms`), and memory/timeout indicators in the Output drawer. |

---

## 2. Two Distinct Design Options

### Option A — "Crisp Slate Studio"
- **Visual Identity**: Preserves the high-contrast dark slate topbar anchor (`#0f172a`) paired with crisp alabaster/white surfaces (`#f8fafc` sidebar, `#ffffff` reading canvas) in **Light Mode**, and transitions into a deep graphite/obsidian IDE (`#0b1120` app shell, `#111827` panels, `#182235` elevated cards) in **Dark Mode**.
- **Color Roles**:
  - Primary Navigation & Active State Accent: **Cobalt Blue** (`#2563eb` Light / `#3b82f6` Dark).
  - Primary Code Execution & Mastery CTA: **Node Emerald** (`#10b981` brand accent; `#047857` AA-verified button fill with `#ffffff` ink in Light Mode, `#10b981` fill with `#022c22` ink in Dark Mode).
  - Structural Framing: Strict `1px` hairline borders (`#e2e8f0` Light / `#1e293b` Dark); zero decorative gradients or glassmorphism.
- **Editor Surface**: Dark Monaco pane (`#0b1120`) in both modes, giving immediate visual distinction between reading prose and writing executable backend code.

### Option B — "Linear Monochrome Studio"
- **Visual Identity**: Unified all-light or all-dark shell (light `#ffffff` / `#fafafa` topbar in Light Mode, `#09090b` zinc shell in Dark Mode) with no dark topbar anchor in Light Mode.
- **Color Roles**:
  - Ultra-neutral Zinc scale (`#fafafa`, `#f4f4f5`, `#e4e4e7`) with **Violet/Indigo** (`#6366f1`) primary accents and monochrome run buttons (`#18181b` in Light / `#f4f4f5` in Dark).
  - Subtle translucent hover states and borderless card groupings relying on background tint shifts.
- **Editor Surface**: Light Monaco theme in Light Mode, Dark Monaco theme in Dark Mode.

---

### Option Comparison & Scoring Matrix

| Criterion (Weight) | Option A — "Crisp Slate Studio" | Option B — "Linear Monochrome Studio" | Winner |
|---|---:|---:|---|
| **1. Visual Hierarchy & Focus** (30%) | **9.5 / 10** — Dark `#0f172a` header clearly separates global navigation from study content; dark editor pane naturally separates reading from coding; emerald Run CTA is unmistakable without shouting. | **8.0 / 10** — Clean and minimal, but monochrome topbar + monochrome buttons flatten hierarchy; learners take slightly longer to distinguish global chrome, reading prose, and executable actions. | **Option A** |
| **2. Reference Fidelity** (25%) | **9.8 / 10** — Directly honors the Solidity Studio reference architecture (dark slate header, light alabaster sidebar, pure white learn pane, dark Monaco editor, green run CTA, sticky footers) while evolving it for Node.js. | **6.0 / 10** — Drops the signature dark slate topbar anchor and emerald run CTA, drifting away from the Solidity Studio visual language. | **Option A** |
| **3. Light/Dark Readability & WCAG AA+ Contrast** (25%) | **9.6 / 10** — Handcrafted Slate palettes achieve `17.85:1` (Light) and `16.19:1` (Dark) primary text contrast, verified `≥4.55:1` muted metadata, and `≥4.88:1` on all P0–P3 tags in both themes. | **9.0 / 10** — Zinc scale has strong contrast, though light-mode Monaco syntax colors often suffer lower contrast on pale backgrounds compared to dark-surface editors. | **Option A** |
| **4. Zero AI-Slop Restraint** (20%) | **9.6 / 10** — Zero purple/neon gradients, zero glowing cards, strict 1px borders, muted semantic P0–P3 pills, authentic IDE utility. | **8.2 / 10** — Purple/indigo accents risk overlapping with generic SaaS/AI templates if not heavily muted. | **Option A** |
| **Weighted Total** | **9.63 / 10** | **7.77 / 10** | **Option A** |

### Selected Design Direction: **Option A — "Crisp Slate Studio"**
**Justification**:
1. **Direct Reference Alignment**: Matches the exact cognitive ergonomics proven in the Solidity Studio screenshots—global dark anchor (`#0f172a`), low-fatigue white reading canvas (`#ffffff`), calm alabaster navigation (`#f8fafc`), and dark code editor (`#0b1120`)—maximizing the 7/7 *"Fidelity to IDE reference & polish"* score in `QUALITY_GATE.md`.
2. **Domain Fit for Node.js**: Pairing Slate (`#0f172a`) with Cobalt (`#2563eb`) for navigation and Node Emerald (`#10b981` / `#047857`) for execution/mastery immediately communicates *Node.js backend engineering* without resorting to decorative neon or generic violet AI gradients.
3. **Cognitive Load Control**: Neutral slate/white chrome keeps `P0`–`P3` badges instantly scannable without visual noise across 20+ modules and 200+ lessons.

---

## 3. Locked Design Tokens & Component Specifications

### 3.1 Handcrafted Light & Dark CSS Custom Properties
> **Rule**: Never use CSS `invert()` or opacity hacks to generate Dark Mode. Both palettes are explicitly tuned and contrast-verified (`WCAG 2.1 AA+`).

```css
/* ==========================================================================
   NODE.JS STUDIO — DESIGN TOKENS ("Crisp Slate Studio")
   ========================================================================== */

:root,
[data-theme="light"] {
  color-scheme: light;

  /* --- Surfaces --- */
  --bg-topbar: #0f172a;          /* Signature dark slate anchor */
  --bg-topbar-control: #1e293b;  /* Search pill & theme switch container */
  --bg-topbar-hover: #334155;
  --bg-app: #f1f5f9;             /* Subtle gap / outer shell */
  --bg-sidebar: #f8fafc;         /* Crisp alabaster navigation rail */
  --bg-canvas: #ffffff;          /* Primary reading & workspace surface */
  --bg-surface-subtle: #f8fafc;  /* Progress cards, code block headers, table zebra */
  --bg-surface-muted: #f1f5f9;   /* Secondary buttons, kbd caps, inline code */
  --bg-hover: #f1f5f9;
  --bg-active-row: #eff6ff;      /* Selected lesson row tint */

  /* --- Code Editor Surface (Always Dark IDE Pane for Syntax Contrast) --- */
  --bg-editor: #0b1120;
  --bg-editor-chrome: #111827;   /* File tabs bar & status footer */
  --bg-editor-tab-active: #0b1120;
  --bg-editor-gutter: #0b1120;
  --border-editor: #1e293b;
  --text-editor-muted: #94a3b8;

  /* --- Borders & Dividers --- */
  --border-subtle: #e2e8f0;      /* Standard 1px hairline */
  --border-strong: #cbd5e1;      /* Interactive controls, inputs, secondary buttons */
  --border-topbar: #1e293b;
  --divider-handle: #e2e8f0;
  --divider-handle-active: #2563eb;

  /* --- Text Hierarchy (All verified >= 4.55:1 on target surface) --- */
  --text-primary: #0f172a;       /* 17.85:1 on #ffffff */
  --text-secondary: #475569;     /* 7.58:1 on #ffffff, 7.24:1 on #f8fafc */
  --text-muted: #64748b;         /* 4.76:1 on #ffffff, 4.55:1 on #f8fafc */
  --text-topbar-primary: #f8fafc;/* 17.06:1 on #0f172a */
  --text-topbar-muted: #94a3b8;  /* 6.96:1 on #0f172a */
  --text-inverse: #ffffff;

  /* --- Brand & Navigation Accents --- */
  --accent-nav: #2563eb;         /* Cobalt blue: active tabs, breadcrumbs, links (5.17:1 on #fff) */
  --accent-nav-hover: #1d4ed8;   /* 6.70:1 on #fff */
  --accent-nav-subtle: #eff6ff;
  --accent-nav-border: #bfdbfe;

  /* --- Node.js Execution & Mastery Accents --- */
  --accent-run-brand: #10b981;   /* Node emerald status dot, icons, focus rings */
  --accent-run-bg: #047857;      /* Solid Run CTA fill (5.48:1 with #ffffff ink) */
  --accent-run-hover: #065f46;   /* 7.68:1 with #ffffff ink */
  --accent-run-text: #ffffff;

  /* --- Semantic Status --- */
  --status-success-text: #15803d;/* 4.79:1 on #f0fdf4, 5.02:1 inverse */
  --status-success-bg: #f0fdf4;
  --status-success-border: #bbf7d0;
  --status-warning-text: #b45309;/* 4.84:1 on #fffbeb */
  --status-warning-bg: #fffbeb;
  --status-warning-border: #fde68a;
  --status-error-text: #b91c1c;  /* 5.91:1 on #fef2f2 */
  --status-error-bg: #fef2f2;
  --status-error-border: #fecaca;

  /* --- Importance Tags (P0–P3) --- */
  --tag-p0-bg: #fef2f2;
  --tag-p0-text: #b91c1c;        /* 5.91:1 */
  --tag-p0-border: #fecaca;

  --tag-p1-bg: #fff7ed;
  --tag-p1-text: #c2410c;        /* 4.88:1 */
  --tag-p1-border: #fed7aa;

  --tag-p2-bg: #eff6ff;
  --tag-p2-text: #1d4ed8;        /* 6.16:1 */
  --tag-p2-border: #bfdbfe;

  --tag-p3-bg: #f1f5f9;
  --tag-p3-text: #475569;        /* 6.92:1 */
  --tag-p3-border: #cbd5e1;

  /* --- Elevation & Focus --- */
  --shadow-popover: 0 10px 25px -5px rgba(15, 23, 42, 0.12), 0 4px 10px -4px rgba(15, 23, 42, 0.06);
  --focus-ring: 0 0 0 2px #ffffff, 0 0 0 4px #2563eb;
}

[data-theme="dark"] {
  color-scheme: dark;

  /* --- Surfaces (Handcrafted Deep Graphite / Obsidian Hierarchy) --- */
  --bg-topbar: #090e1a;          /* Deepest header anchor */
  --bg-topbar-control: #131c2e;
  --bg-topbar-hover: #1e293b;
  --bg-app: #0b1120;             /* Base obsidian frame */
  --bg-sidebar: #0d1424;         /* Sidebar rail */
  --bg-canvas: #111827;          /* Primary Learn & Right Workspace surface */
  --bg-surface-subtle: #161f33;  /* Cards, code block headers, output drawer */
  --bg-surface-muted: #1e293b;   /* Secondary buttons, kbd caps, inline code */
  --bg-hover: #1a2438;
  --bg-active-row: #172554;      /* Restrained navy selection tint */

  /* --- Code Editor Surface --- */
  --bg-editor: #090e1a;
  --bg-editor-chrome: #0d1424;
  --bg-editor-tab-active: #090e1a;
  --bg-editor-gutter: #090e1a;
  --border-editor: #1e293b;
  --text-editor-muted: #8b9bb4;

  /* --- Borders & Dividers --- */
  --border-subtle: #1e293b;      /* Crisp 1px dark hairline */
  --border-strong: #334155;      /* Interactive controls & inputs */
  --border-topbar: #1e293b;
  --divider-handle: #1e293b;
  --divider-handle-active: #3b82f6;

  /* --- Text Hierarchy (All verified >= 5.64:1 on target surface) --- */
  --text-primary: #f1f5f9;       /* 16.19:1 on #111827 */
  --text-secondary: #94a3b8;     /* 6.92:1 on #111827 */
  --text-muted: #8b9bb4;         /* 6.29:1 on #111827, 5.64:1 on #182235 (vs #64748b which fails at 3.73:1) */
  --text-topbar-primary: #f8fafc;/* 17.5:1 on #090e1a */
  --text-topbar-muted: #94a3b8;
  --text-inverse: #0b1120;

  /* --- Brand & Navigation Accents --- */
  --accent-nav: #60a5fa;         /* 6.98:1 on #111827 */
  --accent-nav-hover: #93c5fd;
  --accent-nav-subtle: #132238;
  --accent-nav-border: #1e3a5f;

  /* --- Node.js Execution & Mastery Accents --- */
  --accent-run-brand: #34d399;   /* 9.23:1 on #111827 */
  --accent-run-bg: #10b981;      /* Vivid Node emerald CTA with crisp dark ink (5.97:1) */
  --accent-run-hover: #34d399;   /* 7.88:1 with #022c22 ink */
  --accent-run-text: #022c22;

  /* --- Semantic Status --- */
  --status-success-text: #4ade80;/* 8.89:1 on #0f291e */
  --status-success-bg: #0f291e;
  --status-success-border: #166534;
  --status-warning-text: #fbbf24;/* 9.79:1 on #291e0b */
  --status-warning-bg: #291e0b;
  --status-warning-border: #78350f;
  --status-error-text: #f87171;  /* 6.30:1 on #2c1215 */
  --status-error-bg: #2c1215;
  --status-error-border: #7f1d1d;

  /* --- Importance Tags (P0–P3) --- */
  --tag-p0-bg: #2a1215;
  --tag-p0-text: #fca5a5;        /* 9.25:1 */
  --tag-p0-border: #7f1d1d;

  --tag-p1-bg: #2a180d;
  --tag-p1-text: #fdba74;        /* 10.08:1 */
  --tag-p1-border: #7c2d12;

  --tag-p2-bg: #132238;
  --tag-p2-text: #93c5fd;        /* 8.87:1 */
  --tag-p2-border: #1e3a5f;

  --tag-p3-bg: #1e293b;
  --tag-p3-text: #cbd5e1;        /* 9.85:1 */
  --tag-p3-border: #334155;

  /* --- Elevation & Focus --- */
  --shadow-popover: 0 16px 32px -8px rgba(0, 0, 0, 0.55), 0 0 0 1px #1e293b;
  --focus-ring: 0 0 0 2px #111827, 0 0 0 4px #60a5fa;
}
```

### 3.2 Mathematically Verified Contrast Matrix (WCAG 2.1 AA+ Compliance)

| Pair | Light Mode Hex | Light Ratio | Dark Mode Hex | Dark Ratio | Standard |
|---|---|---:|---|---:|---|
| Primary text / Canvas | `#0f172a` / `#ffffff` | **17.85:1** | `#f1f5f9` / `#111827` | **16.19:1** | AAA (≥7:1) |
| Secondary text / Canvas | `#475569` / `#ffffff` | **7.58:1** | `#94a3b8` / `#111827` | **6.92:1** | AA+ |
| Muted text / Canvas | `#64748b` / `#ffffff` | **4.76:1** | `#8b9bb4` / `#111827` | **6.29:1** | AA |
| Muted text / Sidebar | `#64748b` / `#f8fafc` | **4.55:1** | `#8b9bb4` / `#0d1424` | **6.50:1+** | AA |
| Topbar primary / Topbar | `#f8fafc` / `#0f172a` | **17.06:1** | `#f8fafc` / `#090e1a` | **17.50:1+** | AAA |
| Nav link / Canvas | `#2563eb` / `#ffffff` | **5.17:1** | `#60a5fa` / `#111827` | **6.98:1** | AA+ |
| Run CTA text / fill | `#ffffff` / `#047857` | **5.48:1** | `#022c22` / `#10b981` | **5.97:1** | AA+ |
| `P0` MUST MASTER badge | `#b91c1c` / `#fef2f2` | **5.91:1** | `#fca5a5` / `#2a1215` | **9.25:1** | AA+ |
| `P1` IMPORTANT badge | `#c2410c` / `#fff7ed` | **4.88:1** | `#fdba74` / `#2a180d` | **10.08:1** | AA+ |
| `P2` GOOD TO KNOW badge | `#1d4ed8` / `#eff6ff` | **6.16:1** | `#93c5fd` / `#132238` | **8.87:1** | AA+ |
| `P3` OPTIONAL badge | `#475569` / `#f1f5f9` | **6.92:1** | `#cbd5e1` / `#1e293b` | **9.85:1** | AA+ |

---

### 3.3 Typography, Spacing & Vietnamese Prose Rules

- **Font Families**:
  - **UI & Vietnamese Prose (`--font-sans`)**: `'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` (supports full Vietnamese glyph set & diacritics cleanly; self-hosted or system-fallback for zero network dependency).
  - **Code, Terminal, Shortcuts & Monospace Counters (`--font-mono`)**: `'JetBrains Mono', 'SF Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` with `font-variant-numeric: tabular-nums`.
- **Type Scale**:

| Token / Role | Size | Line Height | Weight | Tracking | Usage |
|---|---:|---:|---:|---:|---|
| `text-h1` | `26px` (`1.625rem`) | `1.30` | `700` | `-0.02em` | Lesson H1 title, Dashboard H1 |
| `text-h2` | `18px` (`1.125rem`) | `1.40` | `650` | `-0.015em` | Lesson major sections (`Vì sao quan trọng`, `Under the Hood`) |
| `text-h3` | `15px` (`0.9375rem`) | `1.45` | `600` | `-0.01em` | Card titles, sub-sections, Quiz prompt headings |
| `text-prose` | `15px` (`0.9375rem`) | `1.65` | `400` | `0` | Vietnamese lesson body copy (**1.65** prevents stacked Vietnamese diacritics from clipping) |
| `text-ui` | `13px` (`0.8125rem`) | `1.45` | `500` | `0` | Sidebar lesson rows, tabs, buttons, dropdowns |
| `text-code` | `13px` (`0.8125rem`) | `1.55` | `400` | `0` | Monaco Editor (`13.5px` / `21px`), embedded code blocks, stdout |
| `text-micro` | `11px` (`0.6875rem`) | `1.30` | `600` | `0.06em` | Uppercase section eyebrows (`COURSE CONTENT`, `MODULE 03`, `P0`) |

- **Reading Measure & Rhythm**:
  - Center Learn prose wrapper: `max-width: 68ch` (locked inside the `65ch–72ch` sweet spot), `margin: 0 auto` when center pane widens beyond `760px` (e.g., Focus Mode), `padding: 24px 28px 40px`.
  - Paragraph spacing: `14px`; section spacing: `28px`; code block vertical margin: `16px`.
  - Inline English technical terms inside Vietnamese prose (e.g., `Event Loop`, `Buffer`, `middleware`) use clean inline code chips (`font-mono text-[12.5px] px-1.5 py-0.5 rounded bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)]`) without jarring color shifts.

---

### 3.4 3-Pane Desktop Layout & Responsive Breakpoints

```text
+-----------------------------------------------------------------------------+
| TOPBAR (52px fixed)                                                         |
| [Logo] Node.js Studio | [Roadmap | Dashboard] | [Search ⌘K]  [?] [◐] [P0] [⚙]|
+----------------+----------------------------------+-------------------------+
| LEFT SIDEBAR   | CENTER LEARN PANE                | RIGHT WORKSPACE         |
| (Roadmap)      | (Independent scroll + Sticky ftr)| [Video] [Code] [Quiz]   |
|                |                                  |                         |
| Min: 220px     | Min: 360px                       | Min: 400px              |
| Default: 256px | Default: ~36%                    | Default: ~46%           |
| Max: 360px     | Measure: max 68ch                |                         |
|                |                                  |  Monaco / Video / Quiz  |
|                |                                  |  + Collapsible Output   |
|                | <--- 1px hairline / 6px hit ---> |  + Sticky Action Bar    |
+----------------+----------------------------------+-------------------------+
```

- **Desktop (`≥ 1280px`, tested at `1440×900` & `1280×800`)**:
  - Full 3-pane `react-resizable-panels` layout inside `h-dvh overflow-hidden flex flex-col`.
  - Default proportions (`1440px`): Sidebar `256px` (~18%), Learn `~520px` (~36%), Workspace `~664px` (~46%).
  - At `1280px`: Sidebar `232px` (~18%), Learn `~460px` (~36%), Workspace `~588px` (~46%); topbar secondary labels condense cleanly (`Node.js Studio` wordmark stays visible, progress reads `43/220` compact).
  - Resizable divider handles: visual `1px` line (`var(--divider-handle)`), invisible `6px` hit target, transitions to `2px` `var(--divider-handle-active)` on hover/drag; double-click resets default split. Sizes persist via `PUT /api/preferences`.
- **Small Desktop / Large Tablet (`1024px – 1279px`)**:
  - Left Sidebar auto-collapses to an icon/drawer toggle (`[☰ Roadmap]`) unless explicitly pinned, leaving a roomy 2-pane split (Learn 46% | Workspace 54%).
- **Tablet (`768px – 1023px`, tested at `768×1024`)**:
  - Left Sidebar renders as a slide-over drawer (`280px` width + subtle backdrop).
  - Center Learn and Right Workspace stack or switch via a clean top sub-bar (`Learn | Video | Code | Quiz`) or 50/50 vertical split depending on viewport height; default is clean **2-tab / drawer mode** (`Learn` + `Workspace` drawer/split) so Monaco editor retains ≥ 360px height.
- **Mobile (`< 768px`, tested at `390×844`)**:
  - Single-pane tabbed workspace anchored by a 4-tab switcher (`Learn` | `Video` | `Code` | `Quiz`) + slide-over Roadmap drawer triggered from Topbar `[☰]`.
  - Topbar compresses to: `[☰]` + Logo icon + `[Search 🔍]` + `[◐ Theme]` + `[Dashboard]`.
  - Sticky bottom action bar adapts to compact button labels (`Run` / `Tests` / `Next →`) with 44px minimum touch targets.

---

### 3.5 Component Specifications

#### A. Top Navigation Bar (`52px` fixed height)
- **Background**: `var(--bg-topbar)` with `1px solid var(--border-topbar)` bottom border.
- **Left Cluster**:
  - Brand mark (`28×28` rounded-md Node-emerald/cobalt monogram) + `Node.js Studio` (`font-semibold text-[14px] text-white`) + `v24 LTS` muted badge.
  - Segmented View Switcher (`Roadmap` | `Dashboard`) inside a `#1e293b` pill container.
  - Global Search button (`Find a lesson...` + `⌘K` kbd chip) opening the command palette modal (filters by title, module, tag, or `P0`–`P3`).
- **Right Cluster**:
  - Overall Progress + Mastery Pill: `43 / 220` + compact `64px` progress bar + `P0: 62%` emerald/blue micro-pill.
  - Keyboard Shortcuts button (`?` icon button).
  - Theme Toggle pill (`◐ Light` / `☾ Dark`).
  - Settings & Backup button (`⚙` opens modal with JSON Export, JSON Import with validation preview, and Reset Preferences).

#### B. Left Sidebar — Learning Roadmap
- **Header & Summary**:
  - Eyebrow `LEARNING ROADMAP`, overall progress percentage + bar, `CONTINUE LEARNING` white/elevated card showing active lesson title + `P0`–`P3` tag + `→` jump icon.
- **Search & Importance Filters**:
  - Search input (`Filter lessons...` + `/` shortcut).
  - Horizontal compact filter strip: `All` | `Focus P0+P1` | `P0` | `P1` | `P2` | `P3`. Active filter uses `var(--accent-nav-subtle)` + `var(--accent-nav)` border/text.
- **Module Accordions (`00` – `20`)**:
  - Card container (`var(--bg-canvas)` on `var(--bg-sidebar)`, `1px solid var(--border-subtle)`, `rounded-lg`).
  - Displays `MODULE 03`, module title, `X/Y` completion ratio, and slim `3px` progress bar (`#15803d` green when 100%, `var(--accent-nav)` when in progress).
- **Lesson Rows (inside expanded module)**:
  - Compact `36px`–`40px` min-height row, `px-2.5 py-2`, `rounded-md`.
  - Left status icon (`14px`):
    - `not_started`: hollow muted circle
    - `viewed`: half-filled/eye slate icon
    - `studied`: cobalt blue dot/book check
    - `practiced`: amber/blue terminal check
    - `mastered`: emerald filled checkmark (`var(--status-success-text)`)
  - Title (`truncate` or 2-line clamp) + **1** compact right-aligned Importance pill (`P0`–`P3`, `10px` uppercase bold). Never stack multiple colorful tags per row.

#### C. Importance Tag Component (`P0`–`P3`)
- **Rule**: Compact pill (`px-1.5 py-0.5 rounded text-[10px] font-semibold tracking-wider uppercase border`), monospace or tabular font.
- Clicking or hovering the badge in the **Center Learn Header** opens the **`importanceReason` popover/inline disclosure**, showing:
  - Tier label (`P0 — MUST MASTER`, `P1 — IMPORTANT`, `P2 — GOOD TO KNOW`, `P3 — OPTIONAL`)
  - Mastery gate rule (e.g., *"Requires passing mandatory tests + Quiz ≥ 90%"* for P0; *"Mandatory tests + Quiz ≥ 80%"* for P1)
  - Concise Vietnamese `importanceReason` explanation.

#### D. Center Panel — Learn (`65ch–72ch` prose container)
1. **Header Block**:
   - Breadcrumb (`MODULE 04 · ASYNC & EVENT LOOP / LESSON 2 OF 10`) in `var(--accent-nav)`.
   - Importance Badge (`P0 — MUST MASTER`) + clickable `Why P0?` info trigger + Bookmark toggle (`☆`/`★`).
   - Lesson H1 + 1–2 line summary + Module Progress mini-card (`4 / 10 lessons`, slim progress bar).
2. **Structured Lesson Sections (Vietnamese + Preserved English Tech Terms)**:
   - **Prerequisites & Objectives card**: Left accent hairline (`2px var(--accent-nav)`), clickable prerequisite chips that navigate straight to prerequisite lessons and show green checkmark if already mastered.
   - **Why This Matters**: Subtle slate callout (`var(--bg-surface-subtle)`, `1px solid var(--border-subtle)`).
   - **Concept Explanation**: Clean H2/H3 hierarchy, tables, bullet lists.
   - **Under the Hood**: Distinct technical callout with `Cpu` icon and monospace header eyebrow (`UNDER THE HOOD`).
   - **Code Examples**: Card with `#f8fafc` (Light) / `#161f33` (Dark) header bar (`EXAMPLE` + language badge + `Copy` button with 1.5s `Copied ✓` feedback) and syntax-highlighted monospace body (`font-size: 13px`).
   - **Visual Diagram**: Crisp inline SVG / clean schematic block inside a bordered frame with generous `16px` padding (supports both Light and Dark via CSS vars — never hardcode black text on transparent SVG!).
   - **Common Mistakes**: Restrained warning-tinted left border (`3px solid var(--status-warning-text)`) + `var(--status-warning-bg)` subtle surface.
   - **Chốt kiến thức – Ghi vào vở**: Restrained emerald/success-tinted summary box (`1px solid var(--status-success-border)` + `var(--status-success-bg)`).
   - **Selected Reading Sources**: Clean list of external reference cards with title, domain badge, verification badge (`Verified ✓`), and external link icon.
   - **Personal Notes Box**: Collapsible or inline textarea (`border-subtle`, auto-save indicator `Saved to SQLite ✓`).
3. **Sticky Footer (`48px`)**:
   - `var(--bg-canvas)`, `1px solid var(--border-subtle)` top border.
   - `← Previous` | `Lesson 14 of 220` (`tabular-nums`) | `Next lesson →`.

#### E. Right Workspace (`Video` | `Code` | `Quiz`)
- **Workspace Sub-header (`44px`)**:
  - Left: emerald live dot + `Workspace` + concise subtitle (`Video, isolated code runner & quiz`).
  - Right: `[ ] Focus` toggle button + Sandbox status pill (`NODE 24 SANDBOX · ISOLATED` in `var(--status-success-bg)` / `var(--status-success-text)`).
- **Tab Bar (`40px`)**:
  - `Video` (shows duration e.g. `14:20` + watched dot)
  - `Code` (shows modified draft dot if unsaved/edited)
  - `Quiz` (shows best score badge e.g. `90% ✓` or question count)
  - Active tab has `2px solid var(--accent-nav)` bottom bar and `var(--text-primary)` label; inactive tabs are `var(--text-muted)`.
  - Switching tabs **never** destroys unsaved code edits, scroll position, or quiz state.
- **Tab 1 — Video**:
  - Top row: `VIDEO WALKTHROUGH` eyebrow + `Open on YouTube ↗` fallback link.
  - 16:9 responsive rounded-xl embed container (`bg-[#0b1120] border border-[var(--border-subtle)]`).
  - Metadata strip: Instructor, Year/Date, Language (`EN` / `VI`), Subtitle badge (`Subtitles: EN/VI`), Timestamp jump chips (e.g., `03:45 — Microtask Queue` clicking seeks player or opens timestamped URL), Selection Rationale box, and `Mark Video Watched` toggle button.
- **Tab 2 — Code (Monaco + Output/Tests)**:
  - **Editor Header (`36px`, `var(--bg-editor-chrome)`)**: Multi-file tabs (`index.js`, `test.js`, `package.json` etc.), active tab highlighted with `2px` `#2563eb` top border and `var(--bg-editor)` fill; right actions: `Hint` toggle, `Solution` reveal toggle (guarded by confirmation pill if unsolved), `Reset code`.
  - **Monaco Editor**: Dedicated custom themes (`nodejs-studio-dark` using `#0b1120` in Light Mode and `#090e1a` in Dark Mode), `13.5px` `JetBrains Mono`, line numbers, subtle indent guides, `⌘/Ctrl + Enter` runs code.
  - **Editor Status Strip (`26px`, `var(--bg-editor-chrome)`)**: `UTF-8 · JavaScript (ESM) · Node 24` | `Ln 12, Col 4 · ⌘/Ctrl+Enter to run`.
  - **Hint / Solution Drawer** (collapsible above Output when toggled): Shows progressive hints (Hint 1, Hint 2) or side-by-side / read-only solution diff with `Apply Solution` action.
  - **Output & Test Cases Drawer** (resizable/collapsible, `var(--bg-canvas)` / `var(--bg-surface-subtle)`):
    - Header: `Output` + execution status pill (`PASS 4/4 · 38ms` or `FAIL 2/4` or `TIMEOUT 5000ms`) + tabs `Console` | `Tests (Visible & Mandatory)` + `Clear` + `Hide ⌄`.
    - Test Case List: Shows visible tests with inputs/expected/actual and mandatory test summary with clear pass (`✓`) / fail (`✗`) diffs; `stderr` rendered in `var(--status-error-text)` monospace.
  - **Sticky Action Bar (`52px`, `var(--bg-canvas)`)**:
    - Left: Draft persistence status (`● Draft saved in SQLite` or `Starter code`).
    - Right: Secondary `Run Tests` (`border-[var(--border-strong)]`), Primary `▶ Run Code` (`bg-[var(--accent-run-bg)] text-[var(--accent-run-text)]`), and `Mark Studied & Next →`.
- **Tab 3 — Quiz**:
  - Top mastery requirement bar: *"P0 Mastery requires ≥ 90% (currently 0%)"* or *"Mastered — Best: 100%"*.
  - Question cards (`1px solid var(--border-subtle)`, `rounded-lg`, `p-4`): supports Single Choice (radio), Multiple Answer (checkbox), Predict Output (embedded code block), and Debugging Scenario.
  - Selected option highlights with `var(--accent-nav-subtle)` + `var(--accent-nav)` border.
  - Submit Quiz CTA -> instant server-side grading -> inline green/red feedback banners with **Misconception Explanation** per option + `Retry Quiz` button.

#### F. Focus Learning Mode
Triggered via the `[ ] Focus` button (or keyboard shortcut `F` when not typing in inputs/editor):
1. Collapses Left Sidebar completely (leaving a minimal `[Show Roadmap]` pill in the sub-header).
2. Widens Center Learn + Right Workspace to `44% / 56%` (with optional single-pane `Maximize Code` / `Maximize Learn` toggle inside the Focus bar).
3. Exits cleanly with `Esc` or clicking `Exit Focus`, restoring the user's persisted 3-pane widths.

#### G. Dashboard View
Accessed via the `Roadmap | Dashboard` switcher in the Topbar:
- **Layout**: Centered max-width `1120px` container on `var(--bg-app)` / `var(--bg-canvas)` with generous `24px` grid gaps.
- **Row 1 — 4 KPI Stat Cards**:
  1. `Overall Progress` (`X / Y lessons`, percentage + bar)
  2. `P0 Survival Mastery` (`X / Y P0s mastered`, emerald/red threshold indicator)
  3. `P1 Production Mastery` (`X / Y P1s mastered`)
  4. `Completed Mini-Projects` (`X / Y projects`)
- **Row 2 — Focus & Resume Banner**:
  - `Continue Learning` card for the last active lesson + `Focus Mode: P0 + P1 Only` toggle switch that syncs directly with the Roadmap filter.
- **Row 3 — Two-Column Actionable Review**:
  - **Weak Topics & Needs Review**: Lists lessons with failed quizzes (`<90%` P0 / `<80%` P1) or failed mandatory tests, each with a direct `Review Now →` button.
  - **Recent Activity & Backup**: Quick Export JSON / Import JSON progress cards + Bookmarked Lessons list.

#### H. Empty, Loading, and Error States
Every view must implement explicit, non-jarring states (scored `3/3` in `QUALITY_GATE.md`):
1. **Loading States**:
   - Lesson switch / initial hydration: Structural skeleton matching the exact 3-pane geometry (pulse-free or ultra-subtle `1.6s` linear shimmer in `var(--bg-surface-muted)` — no spinning full-screen overlays).
   - Code execution running: Primary `▶ Run Code` button switches to `Running...` with subtle inline spinner (`disabled` against double-submit) and Output drawer displays `Executing in isolated Node 24 sandbox...`.
2. **Empty States**:
   - Search / Filter returns 0 lessons: Clean centered card in sidebar with icon, *"No lessons match 'xyz' under filter P0"*, and 1-click `Reset Filters` button.
   - Output drawer before first run: Monospace muted prompt `› Run your code (⌘/Ctrl + Enter) or Run Tests to inspect output.`
   - Dashboard Weak Topics when 0 failures: Calm emerald-bordered empty card *"Zero weak topics — all attempted P0/P1 assessments are passing."*
   - Personal Notes empty: Subtle placeholder *"Ghi chú cá nhân cho bài học này (tự động lưu vào SQLite)..."*.
3. **Error States**:
   - Sandbox Timeout / OOM / Blocked Network Attempt: Distinct bordered alert inside Output drawer (`var(--status-error-bg)`, `var(--status-error-border)`) explaining *why* it stopped (e.g., *"Execution timed out after 5000ms (infinite loop protection)"* or *"Outbound network blocked by pure-js sandbox profile"*), keeping user code intact.
   - YouTube Embed Offline / Blocked: Clean fallback card inside Video tab showing lesson title, timestamps, and prominent `Watch on YouTube ↗` external link.
   - API / SQLite Save Failure: Non-blocking top-right toast or inline footer warning (`Could not save to SQLite — Retry` button) without wiping local draft state.

---

### 3.6 Anti-Slop & QA Verification Checklist
Before marking any UI PR complete, Agent D & Agent E must verify:
- [ ] **Zero generic AI gradients**: No purple/pink gradients, no glowing shadows, no blurred glass blobs.
- [ ] **Two independent palettes**: Switching Light ↔ Dark changes every surface, border, text token, and chart/SVG color cleanly with `≥ 4.5:1` contrast.
- [ ] **No visual rainbow**: Importance tags (`P0`–`P3`) are the *only* colored pills in the sidebar; everything else uses neutral slate + cobalt/emerald semantic accents.
- [ ] **Independent pane scroll**: On `1440×900` and `1280×800`, scrolling Center Learn never scrolls Left Sidebar or Right Workspace, and sticky footers stay pinned.
- [ ] **No horizontal overflow**: Zero horizontal scrollbars on `1440px`, `1280px`, `768px`, and `390px`.
- [ ] **Preserved state**: Switching `Video` ↔ `Code` ↔ `Quiz` or toggling `Focus Mode` never resets code drafts or quiz answers.
