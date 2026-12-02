# HANDOFF.md — Release & Continuation Checkpoint

## Final Release Checkpoint (2026-12-02)

- **Status**: **`APPROVED` (`96.0 / 100`) — Production Local-First Release Ready**
- **Curriculum**: All **21 modules (`00`–`20`) and 218 / 218 lessons** authored, indexed (`hasContent: true`), schema-validated, exercise-tested (`803 / 803` visible + mandatory tests passing inside isolated Node 24 sandbox), and source-checked (`171 / 171` unique YouTube videos OK, `316 / 316` unique reading URLs HTTP `< 400`).
- **Platform & Security**:
  - `SEC-001` (sandbox `file:`/`data:` allowlist bypass): closed & tested (`tests/sandbox-runner.test.ts` `9/9`).
  - `SEC-002` (fail-closed loopback host unless `ALLOW_REMOTE_BIND=true`): closed & tested (`tests/database.test.ts`).
  - `SEC-003` (`execution_logs` retention capped to latest 500 rows): closed & tested (`tests/database.test.ts`).
- **UI/UX**:
  - 3-pane Learning IDE (Roadmaps + Learn + Video/Code/Quiz), Light & Dark themes, Monaco multi-file IDE, Search `⌘K`, Focus `P0/P1`, Dashboard, Backup JSON Export/Import, and `RichInline` inline code pills (`BUG-006` fixed).
  - Live browser E2E (`1440×900`, `1280×800`, `390×844`) passed with `0` console/page/network errors.

## How to Start Node.js Studio Locally

```bash
npm run build
npm start
# Open http://127.0.0.1:3000
```

Data persists in local SQLite (`data/nodejs-studio.db`, WAL mode). QA temporary files under `/tmp/qa-final-studio.db*` and background test server processes have been cleaned up.
