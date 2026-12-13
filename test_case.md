# Current Test Case Inventory

Current scope: offline CLI, public source reference directory, local JSON catalog, existing catalog metadata and Next.js presentation. No provider execution, remote database, SQL migrations, application workflow or scheduler.

The complete previous inventory and historical test IDs are preserved in [the immutable pre-retirement revision](https://github.com/TheBaiter/radar-laboral/blob/eb71e988798a6f62f6f819a517c196cdcaa1d972/test_case.md). Do not read that history by default; open it only for relevant evidence. Earlier provider/SQL tests are retired, not failed current requirements.

## 2026-12-12 - Local-only architecture retirement (#41)

- User confirmed JSON-only storage. Removed obsolete acquisition, Apify/Supabase SDKs, SQL schema/migrations, old collectors and remote verification scripts. Kept the existing local schema/locks, explicit CLI, demo, source directory, local markers/status data, existing mutation safeguards and side-effect-free 410 route. No user data, remote service or provider was accessed.
- Static review: scanned 92 surviving TS/TSX/MJS scripts and source files for missing literal internal imports after deletion; no missing imports found. Additional no-remote-selection regression adds no import. Reviewed unchanged local store schema and active CLI/source consumers. Lock graph pruned unreachable dependencies without upgrading retained versions; the final install is still untested. Removed coverage targets only for retired modules; existing 100% thresholds remain, and the native project-path helper/test is preserved.
- Executed: Node 22 native path assertions (3/3) against exact Git blob be6bb5944673548da1c56a390a9be2c0b7cd2f21. Checked inside-project path, relative escape and absolute sibling escape. Windows cross-drive check is still unrun on this revision. Synthetic audit directory removed.
- Environment blocker: GitHub and npm DNS resolution failed in the local execution container; no installed project dependencies or authorized actual local checkout. No independent subagent review available; independent manual read-back/tree audit instead. No GitHub Actions run. Required full npm suite and real-host/browser checks remain unverified. No current PASS claim.

## Required current acceptance

| Area | Evidence owner / executable check |
| --- | --- |
| Privacy and conventions | npm run validate:privacy; npm run test:privacy; npm run validate:conventions |
| Dependency and source integrity | npm ci; npm run sources:index -- --check; lint; typecheck |
| CLI, dedupe, dates, refresh, cleanup, concurrency, persisted metadata | npm test (radar-cli, radar-client, local-store, offer-repository, offer-contract and lifecycle suites) |
| Retired acquisition | collection route test (410); no-remote-selection regression; inspect installed packages |
| Strict configured coverage | npm run test:coverage; native path cross-drive case on Windows |
| UI and demo | npm run build; npm run demo:validate; npm run qa:visual (desktop, isolated synthetic catalog) |
| Actual agent workflow | fresh session and private workspace safeguards under DEV-01/#41; real search under SEARCH-01/#36 |

Previous [synthetic CI run 49035991735](https://github.com/TheBaiter/radar-laboral/actions/runs/49035991735) passed 236 tests on each OS and 100% configured Windows coverage on its older revision. It is not evidence for this reduced dependency graph. Do not compare retired test count to the current suite as a coverage failure.

Status: PARTIAL. Keep one existing [DEV-01](Agent/development/error-memory/pending/issue-41-dev-01.md) until real acceptance passes; [SEARCH-01](Agent/job-search/error-memory/pending/issue-36-search-01.md) owns the separate operational search check. No new pending file or issue.
