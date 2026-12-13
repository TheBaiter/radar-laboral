# DEV-01 - Local client and fresh-host acceptance

- Issue: [#41](https://github.com/TheBaiter/radar-laboral/issues/41)
- Status: blocked
- Owner: #41 / development
- Last reviewed: 2026-12-12
- Blocker: authorized local checkout, fresh agent session and desktop browser unavailable.

The user confirmed JSON-only storage; provider runtime, SQL SDKs and migrations were retired in the current change. The 92 retained code/script files were checked for missing literal internal imports after removal; the subsequent regression test adds no imports. The unchanged path helper behavior passed three native Linux assertions against its exact Git blob. Dependency installation, full tests and runtime were unavailable. Prior [CI 49035991735](https://github.com/TheBaiter/radar-laboral/actions/runs/49035991735) passed 236 tests per OS, privacy (8), lint, typecheck, build, demo and configured Windows coverage. That does not establish real local acceptance. See [test_case.md](../../../../test_case.md).

CI [49044590025](https://github.com/TheBaiter/radar-laboral/actions/runs/49044590025): Linux install, dependency audit, privacy, conventions, lint, typecheck, 118 tests and build/demo passed. Chrome failed before opening a page with `Socket path too long` because TMPDIR included the staging path and UUID. Keep the browser temp directory in the existing ignored project tmp/ with a short mkdtemp prefix and remove the exact directory at cleanup. Re-run desktop QA on the corrected revision before claiming success.

Windows [49044590025](https://github.com/TheBaiter/radar-laboral/actions/runs/49044590025) passed installation, privacy, conventions, lint, typecheck and 118 tests; strict coverage failed solely in local-employer-sources.ts. The retired connector test file also owned live registry validation cases. Restore TC-239 in the offline registry's own test file and remove the unused scan projection/resolver (no provider runner remains). Keep source JSON and URL validation, and require unchanged 100% coverage thresholds on the final revision.

## Next check

- On the final local-only checkout run `npm ci` and required privacy/Husky, conventions, lint, typecheck, unit/coverage, build and demo gates. Use synthetic catalog integration and desktop `npm run qa:visual` (1366x768); verify cleanup safeguards, concurrency, timed refresh, existing JSON metadata, and the new no-remote-selection regression. Confirm no provider/SQL SDK remains in the installed dependency tree. No real cleanup without approved preview and backup.
- In a fresh local agent session verify actual installed skill, correct domain routing, issue-linked memory capture/closeout (exclude planned work, reuse/group related checks, retire redundant backlog copies without claiming completion) and ignored/untracked private workspace with synthetic fixtures.
- Record observed results on #41; remove this file only when both required checks pass. Operational search acceptance belongs to #36.

History: [DEV-01](https://github.com/TheBaiter/radar-laboral/blob/30a6e7b7be63017da50ff17d03b0b1a1cfdd9080/Agent/development/error-memory/pending/issue-41-dev-01.md), [DEV-03](https://github.com/TheBaiter/radar-laboral/blob/30a6e7b7be63017da50ff17d03b0b1a1cfdd9080/Agent/development/error-memory/pending/issue-41-dev-03.md). DEV-02 retirement is implemented in source; runtime acceptance remains here and in #41; [prior record](https://github.com/TheBaiter/radar-laboral/blob/30a6e7b7be63017da50ff17d03b0b1a1cfdd9080/Agent/development/error-memory/pending/issue-41-dev-02.md).
