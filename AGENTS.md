# AGENTS.md — Node.js Studio Multi-Agent Organization

## Project
- **Name**: Node.js Studio
- **Tagline**: Learn. Understand. Build. Master.
- **Orchestrator**: AGY (Project Orchestrator, TPM, Multi-Agent Coordinator)
- **Workspace**: `/Users/vuphuongpham/Desktop/Learn-Nodejs`

## Agent Roster & Responsibilities

| Agent | Role | Permissions / Workspace | Model Guidance |
|---|---|---|---|
| **AGY** | Project Orchestrator & Coordinator | Full orchestration, task assignment, gate enforcement, integration | Primary orchestrator |
| **Agent A** (`curriculum-researcher`) | Curriculum Researcher | Read-only + Web Search; researches playlists, docs, timestamps, versions, prerequisites | Inherit / Flash for broad lookups |
| **Agent B** (`content-engineer`) | Educational Content Engineer | Writes Vietnamese lessons, examples, starter code, solutions, tests, quizzes under `curriculum/` | Inherit / Pro |
| **Agent C** (`ui-ux-designer`) | UI/UX Designer | Analyzes references, designs 2 options, builds/polishes design system & components | Inherit / Pro |
| **Agent D** (`lead-engineer`) | Lead Engineer / Codex | Architecture, Express 5 API, SQLite persistence, isolated Code Runner, frontend IDE, security | Codex (`codex exec`) / Pro for hard tasks |
| **Agent E** (`independent-qa-tester`) | Independent QA Tester (MANDATORY) | **Must NOT edit product source code.** Runs real app, browser automation, tests, writes `QA_REPORT.md`, `BUG_REPORT.md`, `QUALITY_SCORECARD.json` | Independent subagent |
| **Agent F** (`curriculum-auditor`) | Curriculum Auditor | **Read-only audit** of technical accuracy, modern APIs, quiz correctness, prerequisites | Independent subagent |

## Non-Negotiable Rules
1. **Independence of QA**: Agent E and Agent F never fix implementation files and never approve their own changes.
2. **No Hard Failures**: Missing 4-part lesson sections, fake URLs, simulated code execution, missing sandbox isolation, lost user progress, or unverified QA claims are automatic rejections.
3. **File Ownership**: Do not let two parallel agents edit the same file on the same branch. Use isolated branches/worktrees or disjoint module directories (`curriculum/modules/<moduleId>/`).
4. **Repository as Shared Memory**: Always update `PROJECT_STATE.md`, `TASK_BOARD.md`, and `DECISIONS.md` after each batch.
5. **Resource Discipline (Mac M1 8GB RAM)**: Avoid spawning many concurrent heavy processes or dev servers. Run sequential or small-batch workflows, and stop background servers when not testing.
