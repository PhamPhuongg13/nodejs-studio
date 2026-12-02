# Node.js Studio — Independent Security Review

**Review date:** 2026-12-02  
**Scope:** Current five-lesson Vertical Slice; code execution engine, API validation, SQLite persistence, filesystem/process/memory/time/network isolation  
**Reviewer constraint:** Independent review only; no product source was modified  
**Security verdict:** **APPROVED FOR THE VERTICAL SLICE** — SEC-001 was fixed and independently regression-tested; SEC-002 and SEC-003 remain non-blocking hardening items

## Executive summary

The runner has several meaningful containment layers: a fresh per-run workspace, Node's Permission Model, narrow filesystem grants, a separate child process, an empty `PATH`, a 128 MB V8 heap limit, an 8 second maximum runtime, process-group termination, output limiting, and cleanup in `finally`. The current automated suite passes and exercises these controls.

The original review found a package-allowlist bypass through an absolute `file:` URL into `node_modules`. The builder subsequently changed resolution policy and added regression coverage for both the direct absolute URL and a `data:` intermediary. Independent regression testing on 2026-12-02 passed all 9 sandbox tests, including the bypass cases and a real Express 5 API test that imports both allowlisted packages (`express` and `zod`) and their transitive dependencies. SEC-001 is therefore closed. No host escape was demonstrated in either review cycle.

## Findings

### SEC-001 — Package allowlist bypass via absolute `file:` URL

**Severity:** High (historical)  
**Status:** **Closed — independently verified 2026-12-02**  
**Affected profiles:** `http-sandbox`, `express-sandbox`, `sqlite-lab`, `local-lab`

**Evidence**

- The runner gives affected profiles read permission to the repository's complete `node_modules` tree (`apps/server/src/runner/sandboxRunner.ts:66-72`, `:133-145`, `:198-200`).
- The resolution hook explicitly excludes `file:` specifiers from its bare-package check and only enforces the allowlist when the importing module's URL starts with the generated workspace URL (`apps/server/src/runner/guard.template.ts:43-75`).
- The configured allowlist contains only `express` and `zod` (`apps/server/src/runner/sandboxRunner.ts:21-25`).
- Existing tests reject a bare non-allowlisted package, but do not test absolute `file:` imports into `node_modules`.

Original independent proof executed against the compiled runner before remediation:

```text
profile: express-sandbox
learner code: await import("file:///.../node_modules/vitest/dist/index.js")

result:
{
  "success": true,
  "stdout": "BYPASS:function\n",
  "stderr": ""
}
```

`vitest` is not allowlisted, yet its module loaded and executed successfully in the original build.

**Remediation evidence**

- The resolver now examines the resolved URL and blocks a direct resolution under `node_modules` when the parent is not already a dependency.
- Workspace and nested `data:` module imports are blocked from using a `data:` intermediary to change trust provenance.
- The existing sandbox regression test covers both the direct `file:` URL and `data:` intermediary and requires `ERR_SANDBOX_PACKAGE_BLOCKED` for both.
- Independent execution of `npx vitest run tests/sandbox-runner.test.ts --reporter=verbose` passed **9/9** tests.
- The same suite's real Express 5 test imports `express` and `zod`, starts the API, and passes one visible plus two mandatory tests. This confirms allowlisted packages and the transitive dependency chain still load after the fix.

**Risk**

Learner-controlled code can execute any importable dependency already installed in the repository and read its package files. That increases the available gadget and vulnerability surface and defeats an explicit sandbox policy. Node's Permission Model still blocked ungranted inspector/process/filesystem capabilities in the reviewed environment, and no host escape was demonstrated; those controls reduce impact but do not restore the allowlist.

**Closure assessment**

The demonstrated direct and intermediary bypasses are no longer reproducible through the checked-in regression cases, while approved Express/Zod execution remains functional. Broader URL-normalization and dependency-provenance fuzzing remains useful defense-in-depth work, but it is not an open High finding based on current evidence.

### SEC-002 — Remote binding would expose an unauthenticated mutation and execution API

**Severity:** Medium as a deployment/configuration risk; default local configuration is safe  
**Status:** Open hardening item

The default host is `127.0.0.1`, which matches a local-first trust model (`apps/server/src/config.ts:30-36`). The configuration also accepts arbitrary `HOST` values. There is no authentication or authorization layer on progress, notes, drafts, backup import, or `/api/execute`. If an operator sets `HOST=0.0.0.0` or otherwise exposes the listener, another reachable client could modify learning data, replace imported state, and consume runner resources.

**Recommendation:** Refuse non-loopback binding unless an explicit remote-mode opt-in is present. If remote use is supported, add authentication, origin/CSRF controls, request-rate/concurrency limits, and deployment documentation. This is not a blocker for loopback-only use.

### SEC-003 — Execution log growth is unbounded

**Severity:** Low  
**Status:** Open reliability/security hardening item

Every run inserts a persistent row into `execution_logs` (`apps/server/src/db/database.ts:145-162`, `:496-520`). No retention, maximum-row policy, or request throttling was found. A local client can repeatedly execute code and grow the SQLite database over time. Request bodies and run duration are bounded, limiting per-request cost, but cumulative disk use is not.

**Recommendation:** Add bounded retention (for example, most recent N rows or age-based pruning) and a small execution concurrency/rate limit.

## Controls verified

| Control | Evidence | Result |
|---|---|---|
| Workspace path validation | Maximum 20 files, 256 KiB total, safe relative paths, resolved-path containment | Pass |
| API body validation | Zod request schemas; JSON body limit 512 KiB; clean validation/malformed JSON responses | Pass |
| Test integrity for curriculum exercises | With `lessonId`, execution profile, time limit, visible tests, and mandatory tests are taken from curriculum rather than the client | Pass |
| Quiz answer secrecy | Public lesson response omits correct answers; grading is server-side | Pass |
| Process isolation | Separate Node child, `shell: false`, detached process group, minimal environment and empty `PATH` | Pass |
| Filesystem isolation | Node Permission Model grants only internal/workspace paths plus `node_modules` for selected profiles; writes limited to run workspace | Pass with SEC-001 exception |
| Memory/output/time bounds | 128 MB V8 old-space cap, 64 KiB combined output cap, 500–8000 ms runtime clamp, process-tree kill | Pass |
| Network restriction | Guard patches HTTP(S), HTTP/2, TCP/TLS, UDP, DNS, WebSocket/fetch paths; loopback profiles connect only to a port opened by the same run | Pass for covered APIs |
| Inspector restriction | Adversarial `node:inspector.open()` test failed with `ERR_ACCESS_DENIED` because `--allow-inspector` is not granted | Pass |
| Temporary data cleanup | UUID run directory and cleanup in `finally`; timeout test verifies child termination/cleanup | Pass |
| SQL injection resistance | Reviewed database writes use prepared statements; backup import validates first and uses transaction/rollback | Pass |
| Backup validation | 512 KiB HTTP limit, full `BackupSchema` parse, transactional replacement | Pass |
| Baseline browser headers | `nosniff`, frame denial, referrer policy, COOP, permissions policy; `x-powered-by` disabled | Pass (basic set) |

## Test evidence

Command executed:

```text
npm test
```

Final result in an environment permitted to bind loopback sockets:

```text
Test Files  5 passed (5)
Tests       23 passed (23)
Duration    3.15s
```

This includes nine runner security/integration tests covering filesystem and environment access, workspace writes, path escape, process/worker/network blocking, timeout and cleanup, output cap, `process.binding`, package blocking, and forged IPC reports.

The first run inside the restricted command sandbox reported 6 socket-related failures because the environment denied loopback `listen`; rerunning with the required permission produced the clean result above. Those initial failures were environmental, not product failures.

Additional adversarial checks:

- Non-allowlisted absolute package import: **unexpected success** — SEC-001.
- `node:inspector.open()` under `pure-js`: **blocked** with `ERR_ACCESS_DENIED`.

### SEC-001 remediation regression — 2026-12-02

Command executed independently against the builder's fix:

```text
npx vitest run tests/sandbox-runner.test.ts --reporter=verbose
```

Final result with loopback socket permission:

```text
Test Files  1 passed (1)
Tests       9 passed (9)
Duration    2.27s
```

The targeted suite includes the original absolute `file:` bypass, the `data:` intermediary case, a bare non-allowlisted package, host filesystem/environment isolation, process and worker blocking, network restrictions, timeout cleanup, output limits, SQLite, native HTTP, and real Express/Zod execution. The first restricted command-sandbox run passed 7/9; only the two tests requiring loopback `listen` failed. The permitted rerun passed 9/9, confirming these were test-environment restrictions rather than product regressions.

## Gate status

There are no open Critical or High findings in this review. SEC-001's closure criteria were met: the direct and intermediary non-allowlisted imports are rejected, approved Express/Zod imports and transitive dependencies still execute, and the complete targeted sandbox suite passes 9/9. SEC-002 and SEC-003 should remain tracked as non-blocking hardening work.

## Scope limits

- No dependency vulnerability scan was treated as evidence; this review did not have a verified current registry/advisory result.
- No claim is made about container-level isolation because execution uses a local Node child process, not a VM/container boundary.
- Network review covered source and current tests plus the inspector adversarial check; it was not a complete audit of every Node core or native-addon networking surface.
- Native addons were not granted with `--allow-addons` and were not separately exercised.

