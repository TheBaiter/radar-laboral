# Test Case Inventory

## Purpose

This file is the maintained inventory of automated checks for Radar Laboral. Update it when behavior, test scope, hooks, or coverage targets change.

## Current gate

The current coverage gate includes four stable modules:

- `src/lib/jobs/normalize.ts`
- `src/lib/connectors/contracts.ts`
- `src/app/api/health/route.ts`
- `src/app/api/jobs/route.ts`

Current evidence:

- 5 test files passed.
- 13 tests passed.
- Statements: 100% (39/39).
- Branches: 100% (36/36).
- Functions: 100% (11/11).
- Lines: 100% (34/34).

This is 100% of the current coverage gate, not a claim that every React component, connector network call, Supabase branch, or browser flow is fully covered.

## Covered unit cases

| ID | Area | Case | Test file |
| --- | --- | --- | --- |
| TC-001 | Normalization | Collapse whitespace and handle null values | `src/lib/jobs/normalize.test.ts` |
| TC-002 | Normalization | Strip HTML and `&nbsp;` from descriptions | `src/lib/jobs/normalize.test.ts` |
| TC-003 | URLs | Remove hash and trailing slash; preserve invalid input safely | `src/lib/jobs/normalize.test.ts` |
| TC-004 | Deduplication | Deduplicate by provider and external ID or canonical URL | `src/lib/jobs/normalize.test.ts` |
| TC-005 | Connector contract | Map hybrid, onsite, presencial, and remote work modes | `src/lib/connectors/contracts.test.ts` |
| TC-006 | Connector contract | Create a normalized job with defaults and explicit mode | `src/lib/connectors/contracts.test.ts` |
| TC-007 | Connector HTTP | Accept JSON responses and send safe request options | `src/lib/connectors/contracts.test.ts` |
| TC-008 | Connector HTTP | Convert provider HTTP failures into a readable error | `src/lib/connectors/contracts.test.ts` |
| TC-009 | Health API | Return service status, data origin, and timestamp | `src/app/api/health/route.test.ts` |
| TC-010 | Jobs API | Filter by query text, source, and work mode | `src/app/api/jobs/route.test.ts` |
| TC-011 | Jobs API | Return the full demo snapshot without filters | `src/app/api/jobs/route.test.ts` |
| TC-012 | Jobs API | Reject query parameters outside the Zod contract | `src/app/api/jobs/route.test.ts` |
| TC-013 | Demo and existing contracts | Validate snapshot, minimum agent payload, and connector normalization | existing tests under `src/lib/**` |

## Commands and hook ownership

```text
npm test
npm run test:coverage
npm run lint
npm run typecheck
npm run build
npm run demo:validate
```

- `pre-commit`: lint, typecheck, unit tests.
- `pre-push`: coverage, build, demo validation.
- Husky is configured by the `prepare` script.
- Production dependency audit is clean; development audit advisories are documented in `Agent/core/env-scripts-quality.md`.

## Next coverage priorities

These areas are intentionally outside the current 100% gate and should be added incrementally with stable tests:

1. `src/lib/jobs/repository.ts`: Supabase success, fallback, row validation, and missing ID branches using mocked clients.
2. `scripts/demo.ts`: pure ingestion functions extracted from CLI side effects, including invalid rows and deduplication.
3. Provider adapters: Remotive, Jobicy, and Remote OK response mapping with mocked `fetch` and no network.
4. `src/components/local-preferences.ts`: local storage parsing, corrupted values, and save/remove behavior using a browser test environment.
5. Browser-level checks for search, filters, responsive navigation, focus, and data provenance.

## Review rule

After each meaningful change, a subagent should review this inventory and identify missing edge cases or a higher-value test. The subagent must return concrete test suggestions and must not be treated as approval without evidence.
