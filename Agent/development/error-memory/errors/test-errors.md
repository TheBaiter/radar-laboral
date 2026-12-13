# Test Error Patterns

## TEST014 - Native path fixture assumed Windows on Linux

Symptoms: TC-030 failed in Linux run 49035673546 while other 235 tests passed.
Cause: The test passed a hardcoded Windows drive path to a helper using the host's native node:path semantics.
Fix: Use resolve("synthetic-project") for portable inside/outside fixtures; retain actual cross-drive rejection on Windows. Production code unchanged (3d908431).
Avoid: Match fixtures to the host path implementation. Exercise platform-specific branches on their actual platform; do not relax coverage or production guards to fix a test fixture.
Evidence: [Linux/Windows run 49035991735](https://github.com/TheBaiter/radar-laboral/actions/runs/49035991735) passed both and strict Windows configured coverage.
Owner: [#41](https://github.com/TheBaiter/radar-laboral/issues/41). Last verified: 2026-12-12.


## TEST013 - New fixture omitted from the immutability expectation

Category:
Test authoring and fixture maintenance

Keywords:
Vitest, immutable input, derived fixture, coverage

Symptoms:
A focused test for the dashboard highlight ordering failed even though the implementation returned the expected order. The test created an additional invalid-date fixture but did not include it in the expected unchanged input array.

Root cause:
The fixture list and its immutability assertion were edited separately, so the assertion described the pre-extension input rather than the actual input passed to the function.

Fix:
Update the full-suite expectation immediately after adding a fixture, then rerun the focused test before the coverage gate.

Avoid:
When testing non-mutation with derived fixtures, keep the input array in one named value and assert that exact complete value after the call. Do not treat an assertion failure as a product defect until the fixture construction and expected snapshot are compared.

Affected modules or artifacts:
`src/lib/jobs/query.test.ts`, `getTechnicalHighlights`

Last updated:
2026-12-03

## TEST012 - Vitest file parallelism timed out the local lock test on Windows

Category:
Test isolation and validation orchestration

Keywords:
Vitest, Windows, file parallelism, Apify usage ledger, timeout

Symptoms:
The full `npm test` run timed out `TC-051` in `src/lib/apify/usage.test.ts`, while the same file passed when run with one worker and file parallelism disabled.

Root cause:
Vitest's default multi-worker file execution contended with Windows filesystem lock-directory operations, making the test's bounded lock retry exceed Vitest's 5-second test timeout. This was validation-environment contention, not a regression in the catalog filter.

Fix:
Run repository validation serially with `--no-file-parallelism --maxWorkers=1`; keep the lock test isolated and do not change product behavior to accommodate a flaky runner.

Avoid:
Do not treat a default parallel Vitest timeout as functional evidence on this Windows workspace. Re-run the complete suite with the serial flags before delivery, and never run the test and coverage commands concurrently.

Affected tools or modules:
Vitest, `src/lib/apify/usage.test.ts`, `src/lib/apify/usage.ts`

Last updated:
2026-12-03

## TEST011 - Concurrent npm test and coverage shared the local catalog

Category:
Test isolation and validation orchestration

Keywords:
Vitest, npm test, coverage, local catalog, parallel processes, Offer not found

Symptoms:
Running `npm test` and `npm run test:coverage` at the same time caused one local offer-repository test to fail with `CatalogError: Oferta no encontrada`, even though the isolated reruns passed.

Root cause:
Both commands exercised tests that mutate the same repository-local catalog fixture concurrently.

Fix:
Stop the contending validation processes, rerun lint/typecheck/tests/coverage/build/demo sequentially, and use only the serial results as delivery evidence.

Avoid:
Do not parallelize npm commands that write or reset `data/local/catalog.json`, coverage output, or `.next` artifacts. Treat a shared-fixture failure under parallel contention as invalid evidence until the serial command passes.

Affected tools or modules:
Vitest, `src/lib/jobs/offer-repository.test.ts`, local validation orchestration.

Last updated:
2026-12-01

## TEST003 - Coverage branch gap hidden by a redundant condition

Category:
Test coverage errors

Keywords:
Vitest, v8 coverage, branch threshold, collection planner

Symptoms:
All tests passed, but the 100% branch threshold failed because one branch in the collection planner had no meaningful fixture.

Root cause:
The blocked-state expression repeated an invariant already guaranteed by the validated search contract, creating an untestable branch.

Fix:
Simplify the condition to the invariant-backed `connectors.length === 0` check and keep explicit ready, partial, and blocked fixtures.

Avoid:
Do not preserve redundant boolean checks solely for defensive appearance when the boundary schema already guarantees the condition; either test the branch meaningfully or remove it.

Affected tools or modules:
Vitest, `src/lib/jobs/collection-service.ts`

Related files:
`src/lib/jobs/collection-service.test.ts`, `vitest.config.ts`, `test_case.md`

Last updated:
2026-11-18

## TEST010 - Scope validation assumed fully qualified locality strings

Category:
Schema validation and fixture maintenance

Keywords:
Zod, local employer catalog, locality scope, fixture shape

Symptoms:
The new catalog scope refinement rejected the valid catalog because the scope included `Cruz del Eje, Cordoba, Argentina` while employer and search entries used `Cruz del Eje, Cordoba`.

Root cause:
The validation compared whole locality strings even though the catalog intentionally stores both city/province and city/province/country representations.

Fix:
Compare a normalized city key derived from the first comma-separated segment, while retaining the full locality strings for display and provenance.

Avoid:
When tightening a scope schema, inspect all existing representations before enforcing exact-string equality; add a negative test for an actually out-of-scope city.

Affected modules or artifacts:
`src/lib/jobs/local-employer-sources.ts`, `src/lib/jobs/local-employer-sources.test.ts`

Related files:
`Agent/data/local-employer-catalog.json`

Last updated:
2026-11-20

## TEST009 - New catalog validation branches were not covered

Category:
Coverage and test authoring errors

Keywords:
Vitest, coverage, Zod, JSON catalog, invalid URL, duplicate identity

Symptoms:
The full suite passed, but the coverage gate failed after adding a validated JSON source catalog because its invalid-input branches had no tests.

Root cause:
The implementation added defensive validation for HTTPS, same-host employment URLs, scan policy and duplicate identities without adding the corresponding negative cases in the same change.

Fix:
Add focused `safeParse` tests for every rejection branch and rerun the coverage command serially. The original local-employer connector test covered the JSON bridge and its invalid memory cases. On 2026-12-12 this failure recurred when that mixed test file was removed with retired collectors. [First CI run](https://github.com/TheBaiter/radar-laboral/actions/runs/49044590025) passed 118 tests but failed coverage in the retained registry. Restored TC-239 in src/lib/jobs/local-employer-sources.test.ts and removed the unused scan projection/resolver. [Final run](https://github.com/TheBaiter/radar-laboral/actions/runs/49044992225) passed 120 tests on each OS and the unchanged 100% Windows coverage gate.

Avoid:
Do not treat a passing happy-path suite as sufficient when adding schema refinements. Inspect the coverage report immediately and add focused rejection tests before delivery. Before deleting a legacy test file, identify and relocate every test that covers a retained module or contract; never lower thresholds to mask lost coverage.

Affected modules or artifacts:
`src/lib/jobs/local-employer-sources.ts`, `src/lib/connectors/local-employers.test.ts`

Related files:
`test_case.md`, `Agent/data/local-employer-catalog.json`

Last updated:
2026-11-20

## TEST007 - Object.assign widened a literal diagnostic state

Category:
Test fixture errors

Keywords:
TypeScript, Object.assign, as const, diagnostics, Vitest

Symptoms:
The typecheck failed because a test fixture passed `state: "partial"` as `string` where the diagnostics contract requires the literal union `"ready" | "partial" | "blocked"`.

Root cause:
`Object.assign` widened the object literal property instead of preserving the discriminated literal type.

Fix:
Mark the fixture state with `as const` before adding extra runtime-only fields for the sanitization regression.

Avoid:
When a test intentionally adds extra properties to a discriminated contract, preserve the literal member type explicitly and run typecheck before the full test gate.

Affected modules or artifacts:
`src/lib/supabase/admin.test.ts`, `SourceRunDiagnostics`

Related files:
`src/lib/supabase/admin.ts`, `src/lib/jobs/local-store.test.ts`

Last updated:
2026-11-20

## TEST008 - Curated registry count expectation stayed stale

Category:
Test fixture errors

Keywords:
Vitest, registry count, connector factory, curated sources

Symptoms:
The local connector factory test expected three curated sources after two verified Cruz del Eje company pages were added, so the focused suite failed with `expected 3 but got 5`.

Root cause:
The source registry and its direct test were updated, but the integration-level connector factory count was not updated with the same contract change.

Fix:
Update the factory assertion to the current curated registry count and rerun both the focused suite and the full suite.

Avoid:
When expanding an allowlist, search all tests for hard-coded counts and prefer a named registry count when the contract does not require a fixed cardinality.

Affected modules or artifacts:
`src/lib/connectors/index.test.ts`, local employer connector registry

Related files:
`src/lib/jobs/local-employer-sources.ts`, `src/lib/connectors/local-employers.ts`

Last updated:
2026-11-20

## TEST005 - Defensive route fixture violated the production enum

Category:
Test authoring errors

Keywords:
Vitest, TypeScript, SearchFilterField, defensive branch, fixture

Symptoms:
The test suite passed at runtime, but `npm run typecheck` failed because a defensive unknown filter value was inserted into a plan typed with the production `SearchFilterField` union.

Root cause:
The test intentionally exercised the route's unknown-key fallback but constructed a fully typed planner result without marking that malformed boundary fixture as exceptional.

Fix:
Keep the route formatter input read-only and string-based, and isolate the intentionally malformed planner fixture cast to the test value only. The production plan remains strictly typed.

Avoid:
Do not weaken the production search-filter union to make an invalid test fixture compile. Keep defensive branch tests explicit and localized.

Affected tools or modules:
TypeScript, Vitest, `src/app/api/collections/run/route.test.ts`

Related files:
`src/app/api/collections/run/route.ts`, `test_case.md`

Last updated:
2026-11-18

## TEST001 - Numeric date matcher applied to ISO strings

Category:
Test assertion errors

Keywords:
Vitest, dates, postedAt, toBeGreaterThanOrEqual, ISO string

Symptoms:
The job-query test failed because a numeric matcher received an ISO date string.

Root cause:
The assertion compared the storage representation instead of the semantic timestamp value.

Fix:
Convert ISO date strings with `Date#getTime()` before numeric comparisons; keep the production contract as ISO strings.

Avoid:
Do not use numeric matchers directly on serialized dates. Assert parsed timestamps or compare the ordering of returned IDs.

Affected tools or modules:
Vitest, src/lib/jobs/query.test.ts

Related files:
test_case.md, Agent/core/env-scripts-quality.md

Last updated:
2026-11-09

## TEST004 - Mock assertion used a different dependency instance

Category:
Test authoring errors

Keywords:
Vitest, mock, dependency fixture, assertion, collection runner

Symptoms:
A test asserted that a connector was not called, but the connector reference came from a different dependency object than the one passed to the function under test.

Root cause:
The fixture factory was invoked twice, so the assertion observed an unrelated mock and could pass without proving the behavior.

Fix:
Create one dependency object, pass that exact object to the runner, and assert against the connector mock retrieved from it.

Avoid:
Never call a mock-producing fixture factory separately for setup and assertion; keep the subject and observed mock in the same fixture instance.

Affected tools or modules:
Vitest, src/lib/jobs/manual-runner.test.ts

Related files:
test_case.md

Last updated:
2026-11-18

## TEST002 - Fixture expectation ignored the boundary default and formatter

Category:
Test fixture errors

Keywords:
Vitest, fixture, nullish default, salary formatter, sourceLabel

Symptoms:
Repository and provider-adapter tests failed because expectations assumed an empty source label and a bare maximum salary.

Root cause:
The fixture asserted a guessed presentation instead of the existing normalization contract: missing source labels become `Fuente`, and Jobicy keeps the range separator for a maximum-only range.

Fix:
Assert the documented/default output produced by the shared boundary mapper and the provider adapter.

Avoid:
Before writing fixture expectations, read the current normalization branch and test the public contract rather than inventing a nicer representation.

Affected tools or modules:
Vitest, src/lib/jobs/repository.test.ts, src/lib/connectors/adapters.test.ts

Related files:
src/lib/jobs/repository.ts, src/lib/connectors/jobicy.ts

Last updated:
2026-11-09

## TEST006 - A zero-argument fetch mock cannot expose a typed URL call argument

Category:
TypeScript and Vitest test authoring

Keywords:
Vitest, vi.fn, mock.calls, fetch, TypeScript tuple arity

Symptoms:
A test with `vi.fn(async () => ...)` later inspects `fetcher.mock.calls[0][0]`. TypeScript infers zero-argument tuples and rejects indexing the first argument.

Root cause:
The mocked function's declared parameter list did not match the global `fetch` call shape being asserted.

Fix:
Declare a typed first URL parameter, even if unused: `vi.fn(async (_input: URL) => ...)`. This preserves meaningful URL assertions without weakening the production contract.

Avoid:
Write mocked callable signatures from the real dependency, and inspect all argument assertions under strict TypeScript before claiming test success.

Affected modules or artifacts:
`src/lib/connectors/ats.test.ts`

Related files:
`test_case.md`

Last updated:
2026-11-18
