# Pending Development Error Memory

Only unresolved checks for the current passive CLI/catalog mission. Historical investigation and partial evidence remain in the [previous ledger](https://github.com/TheBaiter/radar-laboral/blob/7d4cf88f4e9e7a5d5062ca036b166ee4661506aa/Agent/development/error-memory/PENDING.md) and [test_case.md](../../../test_case.md). Consolidation is not a runtime PASS. Reconcile this queue against #41 and #37, not retired collection epics.

## DEV-01 - Current checkout technical QA (#41)

- Status: BLOCKED on full dependency-based checkout verification in the previous host; last review 2026-12-12.
- Evidence: test_case.md records 226 passing tests for an earlier revision, exact-blob isolated privacy/cleanup/lifecycle assertions, and source-directory checks. Those do not validate current main.
- Owner: #41 / development. Next: install locked dependencies; run privacy tests, conventions, lint, typecheck, unit/coverage, build and demo validation sequentially. Validate the real offline CLI/store, concurrency, explicit cleanup with synthetic data only, aliases/bookmarks/suppression and timed refresh. Source directory synchronization and strict typecheck also cover the #37 projection changes; do not freeze public record counts. Keep local Windows/Husky and desktop browser integration separately pending until observed. Never run actual catalog cleanup without approved preview and backup.

## DEV-02 - Residual acquisition and remote compatibility (#41)

- Status: OPEN; last review 2026-12-12.
- Evidence: acquisition triggers retired; legacy provider/runner/Apify and Supabase compatibility imports remain (project-overview.md, #41).
- Owner: #41 / development. Next: audit consumers and legacy data before removing obsolete modules, coverage targets and dependencies together; verify no external acquisition from routes/CLI/startup. Preserve offline parsers, provenance, IDs and catalog data. No live provider execution, remote migration or data deletion.

## DEV-03 - Real host routing and private workspace (#41)

- Status: BLOCKED on access to a fresh local agent checkout; last review 2026-12-12.
- Evidence: documented development/search separation and privacy guard; eight synthetic privacy cases previously passed, not a fresh-host check. Current memory lifecycle changes are instruction-level only.
- Owner: #41 / development; #36 owns operational acceptance. Next: on fresh host verify selected-domain reading, correct memory write/closeout, actual installed skills, ignored/untracked private workspace and configured Husky gates. Use synthetic private fixtures, never actual private contents. Verify current GUI/runtime only with isolated catalog. Do not claim host activation from GitHub files or CI.

## DEV-04 - Public directory synchronization (#37)

- Status: PARTIAL; last review 2026-12-12.
- Evidence: 42 generated pages and 808 unique namespaced references matched canonical records at the earlier revision; strict isolated TypeScript and Node assertions passed. Full dependency tests remain unobserved.
- Owner: #37 / source knowledge; #41 owns executable projection QA. Next: run npm run sources:index -- --check and source directory regression tests against the current checkout; compare canonical records dynamically. Do not treat public directory metadata as verified vacancies.
