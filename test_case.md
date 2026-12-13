# Current Test Case Inventory

Current scope: offline CLI, public source reference directory, local JSON catalog, existing catalog metadata and Next.js presentation. No provider execution, remote database, SQL migrations, application workflow or scheduler.

The complete previous inventory and historical test IDs are preserved in [the immutable pre-retirement revision](https://github.com/TheBaiter/radar-laboral/blob/eb71e988798a6f62f6f819a517c196cdcaa1d972/test_case.md). Do not read that history by default; open it only for relevant evidence. Earlier provider/SQL tests are retired, not failed current requirements.

## 2026-12-12 - Initial local-only retirement (historical checkpoint, #41)

- User confirmed JSON-only storage. Removed obsolete acquisition, Apify/Supabase SDKs, SQL schema/migrations, old collectors and remote verification scripts. Kept the existing local schema/locks, explicit CLI, demo, source directory, local markers/status data, existing mutation safeguards and side-effect-free 410 route. No user data, remote service or provider was accessed.
- Static review: scanned 92 surviving TS/TSX/MJS scripts and source files for missing literal internal imports after deletion; no missing imports found. Additional no-remote-selection regression adds no import. Reviewed unchanged local store schema and active CLI/source consumers. Lock graph pruned unreachable dependencies without upgrading retained versions; the final install is still untested. Removed coverage targets only for retired modules; existing 100% thresholds remain, and the native project-path helper/test is preserved.
- Executed: Node 22 native path assertions (3/3) against exact Git blob be6bb5944673548da1c56a390a9be2c0b7cd2f21. Checked inside-project path, relative escape and absolute sibling escape. Windows cross-drive check is still unrun on this revision. Synthetic audit directory removed.
- Environment blocker: GitHub and npm DNS resolution failed in the local execution container; no installed project dependencies or authorized actual local checkout. No independent subagent review available; independent manual read-back/tree audit instead. No GitHub Actions run. Required full npm suite and real-host/browser checks remain unverified. No current PASS claim.

## 2026-12-12 - Final synthetic CI acceptance (#41)

- Validated commit: [c955371](https://github.com/TheBaiter/radar-laboral/commit/c9553710e7450ff942836dc82fb6759ff808152f), [run 49044992225](https://github.com/TheBaiter/radar-laboral/actions/runs/49044992225) (both jobs completed successfully). User authorized this bounded Actions task on main; no schedule, deployment, private data or provider execution.
- Both Windows/Linux: npm ci, installed dependency tree (no Apify/Supabase), eight privacy tests, conventions, source index sync, lint, typecheck, 30 test files / 120 tests, build, demo validation. Windows: all 16 configured coverage modules at 100% statements/branches/functions/lines; Linux coverage not run. This is not whole-repository coverage.
- Linux desktop: production CLI/server round trip, empty catalog then explicit save/readback, live refresh, closed/archive/saved states, filtering and 28-offer pagination. Browser checks reject external requests and console errors; obsolete collection POST returns 410. Eight actual captures downloaded and reviewed at 1366-pixel desktop width (viewport 1366x768, some full-page captures taller); no material overlap observed in sampled states. [Synthetic screenshot artifact](https://github.com/TheBaiter/radar-laboral/actions/runs/49044992225/artifacts/16647230878), retention 3 days. Temporary review copy removed.
- Failures in [first run](https://github.com/TheBaiter/radar-laboral/actions/runs/49044590025): Chrome Linux socket path too long (fixed by short ignored project tmp/ directory, RUNTIME019); registry coverage dropped when mixed connector/schema tests were removed (restored active TC-239, removed unused scan projection/resolver, TEST009 recurrence). Second run verified Chrome; final run verifies both fixes without changing thresholds. All 45 Agent/data files and 93 protected source/data/UI/catalog/config files match the retirement revision. Static audit of 61 non-test source/scripts found only same-origin browser calls and synthetic loopback QA among inspected network-call patterns; not a formal network security proof.
- Review: reused the existing QA runner, workflow and schema, no new production dependency or functionality. Manual source/commit/tree review and actual screenshots completed. Independent read-only subagent unavailable. No actual user workstation, installed Codex fresh session or local Husky execution observed. CI is not evidence of those checks.

## Remaining acceptance

- DEV-01 / #41: authorized local checkout and its required local gates, same-catalog CLI/browser operation and fresh-agent activation/privacy/issue-linked memory behavior. No real cleanup apply without exact approved preview and backup.
- SEARCH-01 / #36: actual external search and repeat-search acceptance; not exercised by synthetic CI.

Status: synthetic technical QA PASS; overall local/agent acceptance PARTIAL. See [DEV-01](Agent/development/error-memory/pending/issue-41-dev-01.md) and [SEARCH-01](Agent/job-search/error-memory/pending/issue-36-search-01.md). No new pending file or issue.
