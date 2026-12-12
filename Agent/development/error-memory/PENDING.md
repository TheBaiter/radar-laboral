# Pending Development Error Memory

Only unresolved checks for the current passive CLI/catalog mission. Historical investigation and partial evidence remain in the [previous ledger](https://github.com/TheBaiter/radar-laboral/blob/7d4cf88f4e9e7a5d5062ca036b166ee4661506aa/Agent/development/error-memory/PENDING.md) and [test_case.md](../../../test_case.md). Consolidation is not a runtime PASS. Reconcile this queue against #41 and #37, not retired collection epics.

## DEV-01 - Current checkout technical QA (#41)

- Status: IN VERIFICATION; last review 2026-12-12.
- Evidence: main CI run 49035673546 passed dependency installation, privacy (8), conventions, source synchronization, lint and typecheck; Vitest passed 235/236. TC-030 had a Windows-specific test fixture; corrected in 3d908431 without production changes. Follow-up Linux/Windows run 49035991735 is pending; see test_case.md.
- Owner: #41 / development. Next: inspect follow-up run 49035991735; verify unit tests, Windows coverage, build and demo validation, then resolve only observed checks. Confirm offline store concurrency, cleanup with synthetic data, aliases/bookmarks/suppression and timed refresh where not already covered by actual passing tests. Keep local Windows/Husky and desktop browser integration separately pending until observed. Never run actual catalog cleanup without approved preview and backup.

## DEV-02 - Residual acquisition and remote compatibility (#41)

- Status: OPEN; last review 2026-12-12.
- Evidence: acquisition triggers retired; legacy provider/runner/Apify and Supabase compatibility imports remain (project-overview.md, #41).
- Owner: #41 / development. Next: audit consumers and legacy data before removing obsolete modules, coverage targets and dependencies together; verify no external acquisition from routes/CLI/startup. Preserve offline parsers, provenance, IDs and catalog data. No live provider execution, remote migration or data deletion.

## DEV-03 - Real host routing and private workspace (#41)

- Status: BLOCKED on access to a fresh local agent checkout; last review 2026-12-12.
- Evidence: documented development/search separation and privacy guard; eight synthetic privacy cases passed on Linux CI, not a fresh-host check. Current memory lifecycle changes are instruction-level only.
- Owner: #41 / development; #36 owns operational acceptance. Next: on fresh host verify selected-domain reading, correct memory write/closeout, actual installed skills, ignored/untracked private workspace and configured Husky gates. Use synthetic private fixtures, never actual private contents. Verify current GUI/runtime only with isolated catalog. Do not claim host activation from GitHub files or CI.
