# Test Error Patterns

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
