# TOKEN_BUDGET.md — Resource & Token Usage Governance

## Allocation Target
- AGY (Orchestration, Research, Content, QA): ~65%
- Codex Medium (Implementation & CRUD/UI): ~15%
- Codex High (Architecture, Security, Code Runner): ~10%
- Lightweight models (`flash` / `flash_lite` for browser checks & lookups): ~8%
- Deep reviews: ~2%

## Operating Rules
1. Do not replay the full Master Prompt across agents; point agents to `PRODUCT_SPEC.md`, `CONTENT_GUIDELINES.md`, and `QUALITY_GATE.md`.
2. Batch curriculum work into 5–10 lessons per batch.
3. Use `scripts/validate-curriculum.ts` and `vitest` for deterministic checks rather than LLM token loops.
4. Establish Pilot Benchmark after Vertical Slice (5 lessons + IDE shell) before scaling to all 200+ lessons.

## Pilot Benchmark Log
- **Status**: Pending Vertical Slice completion.
- **Measured Metrics**: To be recorded truthfully after Phase 3 (wall-clock duration, test pass rate, RAM footprint on M1 8GB, lesson build throughput). Exact provider token counters are not fabricated when unavailable from runtime APIs.
