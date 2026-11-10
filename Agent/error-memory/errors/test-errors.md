# Test Error Patterns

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

## TEST006 - Coverage gate rerun exposed new branch paths

Category:
Coverage and test-design errors

Keywords:
Vitest, coverage threshold, new branch, Apify, Supabase

Symptoms:
The full tests passed but the coverage command failed after adding cancellation and persistence branches.

Root cause:
Implementation changes were validated with unit tests before the new branch paths had dedicated cases.

Fix:
Add focused cases for every new success, failure, and cancellation branch, then rerun the full coverage command before documenting counts.

Avoid:
Do not treat a green unit run as a green coverage gate after expanding a covered module.

Affected tools or modules:
Vitest, src/lib/apify/client.ts, src/lib/supabase/admin.ts

Related files:
src/lib/apify/client.test.ts, src/lib/supabase/admin.test.ts

Last updated:
2026-11-10

## TEST007 - Abort fixture missed an already-cancelled signal

Category:
Test fixture errors

Keywords:
Vitest, AbortSignal, Apify, mocked fetch, timeout

Symptoms:
A cancellation test timed out even though the implementation listened for abort events.

Root cause:
The mocked fetch registered an abort listener after the controller had already been cancelled, so the mock never rejected.

Fix:
Make the mock reject immediately when `signal.aborted` is already true, then register the listener for cancellation that happens later.

Avoid:
When testing abortable transports, cover both cancellation before the mock receives the request and cancellation during an in-flight request.

Affected tools or modules:
Vitest, `src/lib/apify/client.test.ts`

Related files:
`src/lib/apify/client.ts`

Last updated:
2026-11-10

## TEST008 - Unused parameter in an abort mock triggered lint noise

Category:
Test fixture errors

Keywords:
ESLint, Vitest, mockImplementation, unused parameter

Symptoms:
The full validation chain passed but lint emitted an unused-parameter warning from a polling mock.

Root cause:
The test mock declared an options parameter even though its behavior only depended on the shared abort signal.

Fix:
Remove the unused parameter from the mock implementation and keep the test focused on the observable cancellation contract.

Avoid:
Do not leave underscore-prefixed unused parameters in tests when the repository lint configuration reports them; omit the parameter when the mock does not inspect it.

Affected tools or modules:
ESLint, Vitest, `src/lib/apify/client.test.ts`

Related files:
None

Last updated:
2026-11-10

## TEST005 - Adapter metric expectation included a discarded protocol header

Category:
Test assertion errors

Keywords:
Vitest, connector metrics, Remote OK, header

Symptoms:
The adapter test expected one more received and invalid item than the implementation reported.

Root cause:
The expected count included Remote OK's legal header even though the adapter intentionally removes it before counting provider rows.

Fix:
Derive received and invalid expectations from the adapter boundary after protocol metadata is removed.

Avoid:
Count only candidate provider rows that can reach normalization; keep protocol headers out of job metrics.

Affected tools or modules:
Vitest, src/lib/connectors/remoteok.ts

Related files:
src/lib/connectors/adapters.test.ts

Last updated:
2026-11-10

## TEST004 - Coverage gate exposed untested notification behavior

Category:
Coverage and test-design errors

Keywords:
Vitest, coverage, notification, MutationObserver, accessibility

Symptoms:
The full test suite passed, but the 100 percent coverage gate failed after the notification owner gained runtime accessibility behavior.

Root cause:
The implementation was changed before adding unit cases for the new DOM enhancement and observer branches.

Fix:
Add focused contract tests for wrapping-layer CSS, warning and error ARIA semantics, keyboard dismissal, and observer installation before treating the feature as validated.

Avoid:
Do not rely on a passing unit suite when the repository has a 100 percent coverage gate. Every new branch in a covered module needs a test or an explicit documented waiver.

Affected tools or modules:
Vitest, src/components/notifications.ts, src/components/notifications.test.ts

Related files:
test_case.md, Agent/review-template.md

Last updated:
2026-11-10

## TEST003 - Mocked Supabase responses consumed in the wrong order

Category:
Test fixture errors

Keywords:
Vitest, Supabase mock, response queue, upsert

Symptoms:
The persistence-boundary test rejected with `No se pudieron guardar las ofertas` even though the production path was unchanged.

Root cause:
The mock response queue omitted the result for the initial `sources.upsert`, so each later query consumed the wrong response.

Fix:
Model every awaited Supabase operation in order, including the initial source upsert, source lookup, job upsert/select, and link upsert.

Avoid:
When a mock uses a response queue, count every awaited boundary call before writing expected data.

Affected tools or modules:
Vitest, src/lib/supabase/admin.test.ts

Related files:
src/lib/supabase/admin.ts

Last updated:
2026-11-10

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
