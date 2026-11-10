# Test Case Inventory

## Purpose

This file is the maintained inventory of automated checks for Radar Laboral. Update it when behavior, test scope, hooks, or coverage targets change.

## Current gate

The current coverage gate includes twenty-two stable modules:

- `src/lib/jobs/normalize.ts`
- `src/lib/conventions.ts`
- `src/lib/logging.ts`
- `src/components/notifications.ts`
- `src/lib/connectors/contracts.ts`
- `src/lib/jobs/batch.ts`
- `src/lib/jobs/collection.ts`
- `src/lib/jobs/collection-command.ts`
- `src/lib/jobs/query.ts`
- `src/lib/jobs/repository.ts`
- `src/lib/connectors/remotive.ts`
- `src/lib/connectors/jobicy.ts`
- `src/lib/connectors/remoteok.ts`
- `src/app/api/health/route.ts`
- `src/app/api/jobs/route.ts`
- `src/lib/apify/config.ts`
- `src/lib/apify/usage.ts`
- `src/lib/apify/client.ts`
- `src/lib/apify/readiness.ts`
- `src/lib/connectors/apify.ts`
- `src/lib/connectors/index.ts`
- `src/lib/supabase/admin.ts`

Current evidence:

- 22 test files passed.
- 108 tests passed.
- Statements: 100% (674/674).
- Branches: 100% (652/652).
- Functions: 100% (117/117).
- Lines: 100% (539/539).
- Last verified: `2026-11-10` in the current working tree; the current commit is recorded in the latest review below.
- Commands: `npm run validate:conventions`, `npm test`, `npm run test:coverage`, `npm run lint`, `npm run typecheck`, `npm run build`, `npm run demo:validate`, and `npm run apify:usage`.

This is 100% of the current coverage gate, not a claim that every React component, public connector network call, Supabase branch, Apify account response, or browser flow is fully covered.

## Covered unit cases

| ID | Area | Case | Test file |
| --- | --- | --- | --- |
| TC-001 | Normalization | Normalize whitespace, HTML, and null values | `src/lib/jobs/normalize.test.ts` - `TC-001 normalizes whitespace, HTML, and null values` |
| TC-002 | URLs | Canonicalize URLs and preserve invalid input safely | `src/lib/jobs/normalize.test.ts` - `TC-002 canonicalizes URLs and safely preserves invalid input` |
| TC-003 | Deduplication | Deduplicate by provider identity and canonical URL | `src/lib/jobs/normalize.test.ts` - `TC-003 deduplicates jobs by provider identity and canonical URL` |
| TC-004 | Demo snapshot | Load a validated deterministic snapshot | `src/lib/jobs/demo.test.ts` - `TC-004 loads a validated deterministic snapshot` |
| TC-005 | Demo contract | Accept the minimum agent payload and reject an invalid URL | `src/lib/jobs/demo.test.ts` - `TC-005 accepts the minimum agent payload and rejects an invalid URL` |
| TC-006 | Connector contract | Map work modes to safe values and preserve unknown values as not informed | `src/lib/connectors/contracts.test.ts` - `TC-006 maps work modes to safe values` |
| TC-007 | Connector contract | Create a normalized job with safe metadata | `src/lib/connectors/contracts.test.ts` - `TC-007 creates a normalized job with safe metadata` |
| TC-008 | Connector HTTP | Preserve explicit mode and accept JSON responses | `src/lib/connectors/contracts.test.ts` - `TC-008 preserves explicit mode and accepts JSON responses` |
| TC-009 | Connector HTTP | Report a readable provider HTTP error | `src/lib/connectors/contracts.test.ts` - `TC-009 reports a readable provider HTTP error` |
| TC-010 | Health API | Return service status and current data origin | `src/app/api/health/route.test.ts` - `TC-010 returns service status and current data origin` |
| TC-011 | Jobs API | Filter by query, source, and work mode | `src/app/api/jobs/route.test.ts` - `TC-011 filters by query, source, and work mode` |
| TC-012 | Jobs API | Return the full demo snapshot without filters | `src/app/api/jobs/route.test.ts` - `TC-012 returns the full demo snapshot without filters` |
| TC-013 | Jobs API | Reject query parameters outside the contract | `src/app/api/jobs/route.test.ts` - `TC-013 rejects query parameters outside the contract` |
| TC-014 | Structured logging | Emit deterministic JSON info and warning events | `src/lib/logging.test.ts` - `TC-014 emits JSON info and warning events with context` |
| TC-015 | Structured logging | Normalize Error and non-Error failures | `src/lib/logging.test.ts` - `TC-015 normalizes Error and non-Error failures` |
| TC-016 | Repository conventions | Accept approved Tooltip, toast, and logging owners | `src/lib/conventions.test.ts` - `TC-016 accepts the approved primitive and logging owners` |
| TC-017 | Repository conventions | Reject alternate Tooltip, success toast, and raw console output | `src/lib/conventions.test.ts` - `TC-017 rejects alternate tooltips, success toasts, and raw console output` |
| TC-018 | Repository conventions | Report missing dependencies, wrappers, and malformed package data | `src/lib/conventions.test.ts` - `TC-018 reports missing dependencies, wrappers, and malformed package data` |
| TC-019 | Notifications | Route warnings to nextjs-toast-notify | `src/components/notifications.test.ts` - `TC-019 routes recoverable warnings to the approved provider` |
| TC-020 | Notifications | Route errors without a success channel | `src/components/notifications.test.ts` - `TC-020 routes errors to the approved provider without a success channel` |
| TC-021 | Repository conventions | Detect an incomplete notification owner | `src/lib/conventions.test.ts` - `TC-021 detects an incomplete notification owner` |
| TC-022 | Collection | Continue after provider failure and discard invalid and duplicate jobs | `src/lib/jobs/collection.test.ts` - `TC-022 continues after provider failures and removes invalid and duplicate jobs` |
| TC-023 | Collection | Support empty providers and the default connector context | `src/lib/jobs/collection.test.ts` - `TC-023 supports an empty connector list and the default context` |
| TC-024 | Batch contract | Create a versioned agent-input envelope and guard persistence mode | `src/lib/jobs/batch.test.ts` - `TC-024 creates a versioned agent input envelope` |
| TC-025 | Batch contract | Validate defaults, explicit IDs, invalid rows, and duplicates | `src/lib/jobs/batch.test.ts` - `TC-025 validates, defaults, and deduplicates an agent-processed envelope` |
| TC-026 | Batch compatibility | Accept the legacy jobs-only envelope with safe defaults | `src/lib/jobs/batch.test.ts` - `TC-026 keeps compatibility with the legacy jobs-only envelope` |
| TC-027 | Batch errors | Reject malformed envelopes and batches without valid jobs | `src/lib/jobs/batch.test.ts` - `TC-027 rejects malformed envelopes and batches without valid jobs` |
| TC-028 | Collection CLI | Parse direct, npm-forwarded, and environment staging output | `src/lib/jobs/collection-command.test.ts` - `TC-028 parses the optional staging output` |
| TC-029 | Collection CLI | Reject unknown or incomplete arguments before provider calls | `src/lib/jobs/collection-command.test.ts` - `TC-029 rejects unknown or incomplete arguments` |
| TC-030 | Collection CLI | Keep staging paths inside the repository | `src/lib/jobs/collection-command.test.ts` - `TC-030 keeps staging paths inside the project` |
| TC-031 | Notifications | Deduplicate persistent warning conditions during one browser runtime | `src/components/notifications.test.ts` - `TC-031 deduplicates persistent warning conditions during one browser runtime` |
| TC-032 | Apify config | Keep Apify disabled by default and apply safe bounds | `src/lib/apify/config.test.ts` - `TC-032 keeps Apify disabled by default and applies safe bounds` |
| TC-033 | Apify config | Require credentials, allowlist, and an explicit spend cap in live mode | `src/lib/apify/config.test.ts` - `TC-033 accepts live mode only with credentials and an explicit spend cap` |
| TC-034 | Apify config | Reject live mode without a cumulative budget or with an unallowlisted actor | `src/lib/apify/config.test.ts` - `TC-034 rejects live mode without an explicit cap` |
| TC-035 | Apify config | Reject malformed input and out-of-range limits | `src/lib/apify/config.test.ts` - `TC-035 rejects malformed input and out-of-range limits` |
| TC-036 | Apify config | Accept dry-run without credentials and reject invalid modes | `src/lib/apify/config.test.ts` - `TC-036 accepts dry-run without credentials and rejects invalid modes` |
| TC-037 | Apify usage | Map run/resource metadata without credentials | `src/lib/apify/usage.test.ts` - `TC-037 maps only usage and run metadata, never credentials` |
| TC-038 | Apify usage | Append and read the local ledger | `src/lib/apify/usage.test.ts` - `TC-038 appends, reads, and ignores malformed local ledger entries` |
| TC-039 | Apify usage | Report missing and invalid ledger state safely | `src/lib/apify/usage.test.ts` - `TC-039 returns an empty ledger for a missing or malformed file` |
| TC-040 | Apify usage | Aggregate known cost, unknown cost, compute, transfer, and statuses | `src/lib/apify/usage.test.ts` - `TC-040 aggregates costs, compute units, transfer, and statuses` |
| TC-041 | Apify client | Start a capped run and fetch its dataset | `src/lib/apify/client.test.ts` - `TC-041 starts a capped run and fetches its dataset` |
| TC-042 | Apify client | Wait for a non-terminal run before reading the dataset | `src/lib/apify/client.test.ts` - `TC-042 waits for a non-terminal run before reading the dataset` |
| TC-043 | Apify client | Report HTTP failures and non-successful runs | `src/lib/apify/client.test.ts` - `TC-043 reports HTTP failures and non-successful runs without exposing token` |
| TC-044 | Apify client | Reject disabled execution and invalid output contracts | `src/lib/apify/client.test.ts` - `TC-044 rejects disabled execution and invalid output contracts` |
| TC-045 | Apify connector | Normalize common Actor items and discard incomplete jobs | `src/lib/connectors/apify.test.ts` - `TC-045 normalizes the common actor job shape and rejects incomplete items` |
| TC-046 | Apify connector | Normalize items and record observed usage | `src/lib/connectors/apify.test.ts` - `TC-046 collects normalized items and records the observed run` |
| TC-047 | Apify connector | Record failed runs and isolate plain provider errors | `src/lib/connectors/apify.test.ts` - `TC-047 records failed run usage before surfacing the provider error` |
| TC-048 | Connector factory | Keep Apify out unless live mode is explicit | `src/lib/connectors/index.test.ts` - `TC-048 keeps Apify out of the collector unless live mode is explicit` |
| TC-049 | Connector factory | Add Apify only with a valid capped configuration | `src/lib/connectors/index.test.ts` - `TC-049 adds Apify only with a valid capped configuration` |
| TC-050 | Connector factory | Isolate invalid Apify configuration | `src/lib/connectors/index.test.ts` - `TC-050 isolates invalid Apify configuration and reports the reason` |
| TC-051 | Connector factory | Block exhausted, unknown, or invalid-budget usage state | `src/lib/connectors/index.test.ts` - `TC-051 blocks live Apify when the local budget is exhausted or unknown` |
| TC-052 | Apify usage | Refuse concurrent ledger writes instead of overwriting records | `src/lib/apify/usage.test.ts` - `TC-052 refuses a concurrent append instead of overwriting another writer` |
| TC-053 | Apify client | Use the official `apify-client` adapter when no test transport is injected | `src/lib/apify/client.test.ts` - `TC-053 uses the official apify-client adapter when no REST test transport is injected` |
| TC-054 | Apify client | Preserve SDK run receipts across polling and dataset failures | `src/lib/apify/client.test.ts` - `TC-054 preserves SDK run receipts across polling and dataset failures` |
| TC-055 | Apify connector | Enforce the per-command run limit without retrying | `src/lib/connectors/apify.test.ts` - `TC-055 enforces the per-command run limit without retrying` |
| TC-056 | Job query contract | Build one searchable projection from job identity fields | `src/lib/jobs/query.test.ts` - `TC-056 builds one searchable projection from job identity fields` |
| TC-057 | Job query contract | Match query, source aliases, mode, new, tag, and saved filters | `src/lib/jobs/query.test.ts` - `TC-057 matches query, source aliases, mode, new, tag, and saved filters` |
| TC-058 | Job query contract | Filter without mutating the source collection | `src/lib/jobs/query.test.ts` - `TC-058 filters without mutating the source collection` |
| TC-059 | Job query contract | Sort by match or publication date without mutating the input | `src/lib/jobs/query.test.ts` - `TC-059 sorts by match or publication date without mutating the input` |
| TC-060 | Job query contract | Count each source in first-seen order | `src/lib/jobs/query.test.ts` - `TC-060 counts each source in first-seen order` |
| TC-061 | Repository boundary | Use the local demo projection when Supabase is not configured | `src/lib/jobs/repository.test.ts` - `TC-061 uses the local demo projection when Supabase is not configured` |
| TC-062 | Repository boundary | Map valid rows and discard rows that fail the job contract | `src/lib/jobs/repository.test.ts` - `TC-062 maps valid rows and discards rows that fail the job contract` |
| TC-063 | Repository boundary | Return a visible fallback when the persistence query fails | `src/lib/jobs/repository.test.ts` - `TC-063 returns a visible fallback when the persistence query fails` |
| TC-064 | Provider adapters | Normalize Remotive responses and ignore malformed items | `src/lib/connectors/adapters.test.ts` - `TC-064 normalizes Remotive responses and ignores malformed items` |
| TC-065 | Provider adapters | Normalize Jobicy salary ranges and apply the capped request | `src/lib/connectors/adapters.test.ts` - `TC-065 normalizes Jobicy salary ranges and applies the capped request` |
| TC-066 | Provider adapters | Skip the Remote OK legal header and incomplete rows | `src/lib/connectors/adapters.test.ts` - `TC-066 skips the Remote OK legal header and incomplete rows` |
| TC-067 | Apify readiness | Report disabled without live mode | `src/lib/apify/readiness.test.ts` - `TC-067 reports disabled without live mode` |
| TC-068 | Apify readiness | Report ready only when the ledger and budget are safe | `src/lib/apify/readiness.test.ts` - `TC-068 reports ready only when the ledger and budget are safe` |
| TC-069 | Apify readiness | Block invalid, unknown-cost, and exhausted usage | `src/lib/apify/readiness.test.ts` - `TC-069 blocks invalid, unknown-cost, and exhausted usage` |
| TC-070 | Apify readiness | Block malformed live configuration with the reason | `src/lib/apify/readiness.test.ts` - `TC-070 blocks malformed live configuration with the reason` |
| TC-071 | Apify config | Reject an Apify base URL outside the trusted HTTPS origin | `src/lib/apify/config.test.ts` - `TC-071 rejects an Apify base URL outside the trusted HTTPS origin` |
| TC-072 | Collection boundary | Give providers a bounded signal when a collection deadline is configured | `src/lib/jobs/collection.test.ts` - `TC-072 gives providers a bounded signal when a collection deadline is configured` |
| TC-073 | Local preferences | Report a successful browser write | `src/components/local-preferences.test.ts` - `TC-073 reports a successful browser write` |
| TC-074 | Local preferences | Report a storage failure instead of claiming success | `src/components/local-preferences.test.ts` - `TC-074 reports a storage failure instead of claiming success` |
| TC-075 | Local preferences | Reject an invalid settings payload before touching storage | `src/components/local-preferences.test.ts` - `TC-075 rejects an invalid settings payload before touching storage` |
| TC-076 | Apify usage ledger | Recover a stale lock using its recorded timestamp | `src/lib/apify/usage.test.ts` - `TC-076 recovers a stale lock using its recorded timestamp` |
| TC-077 | Local preferences | Ignore unrelated and apply same-key storage events | `src/components/local-preferences.test.ts` - `TC-077 ignores unrelated storage events and applies same-key changes` |
| TC-078 | Local preferences | Reset saved and settings snapshots after localStorage.clear | `src/components/local-preferences.test.ts` - `TC-078 resets saved and settings snapshots after localStorage.clear` |
| TC-079 | Notifications | Reapply the global wrapping toast layer after the provider injects its stylesheet | `src/components/notifications.test.ts` - `TC-079 appends the global wrapping toast layer after the provider stylesheet` |
| TC-080 | UI conventions | Reject demo, account, or session copy from rendered UI | `src/lib/conventions.test.ts` - `TC-080 rejects demo, account, or session copy from rendered UI` |
| TC-081 | UI conventions | Allow external provider billing context without treating it as a local account | `src/lib/conventions.test.ts` - `TC-081 allows external provider billing context` |
| TC-082 | Batch contract | Reject blank required text and invalid dates before ingestion | `src/lib/jobs/batch.test.ts` - `TC-082 rejects blank text and invalid dates before ingestion` |
| TC-083 | Batch compatibility | Keep the legacy compatibility path out of agent ingestion | `src/lib/jobs/batch.test.ts` - `TC-083 keeps the legacy compatibility path out of agent ingestion` |
| TC-084 | Supabase persistence | Skip empty or unconfigured persistence | `src/lib/supabase/admin.test.ts` - `TC-084 skips empty or unconfigured persistence without creating a client` |
| TC-085 | Supabase persistence | Upsert sources, jobs, and source links with expected conflicts | `src/lib/supabase/admin.test.ts` - `TC-085 upserts sources, jobs, and source links with the expected conflicts` |
| TC-086 | Supabase persistence | Propagate a source upsert failure | `src/lib/supabase/admin.test.ts` - `TC-086 propagates a source persistence failure` |
| TC-087 | Supabase persistence | Report source lookup errors and missing source rows | `src/lib/supabase/admin.test.ts` - `TC-087 reports a source lookup failure or missing source rows` |
| TC-088 | Supabase persistence | Report job upsert errors and missing saved jobs | `src/lib/supabase/admin.test.ts` - `TC-088 reports a job upsert failure or missing saved jobs` |
| TC-089 | Supabase persistence | Propagate source-link persistence errors | `src/lib/supabase/admin.test.ts` - `TC-089 reports a source-link persistence failure` |
| TC-090 | Supabase persistence | Reject links without a matching source ID | `src/lib/supabase/admin.test.ts` - `TC-090 rejects links when a saved job has no matching source` |
| TC-091 | Notifications | Apply warning/error live-region semantics and keyboard dismissal to provider toasts | `src/components/notifications.test.ts` - `TC-091 upgrades provider roles and makes toast dismissal keyboard accessible` |
| TC-092 | Local preferences | Report a successful saved-job write | `src/components/local-preferences.test.ts` - `TC-092 reports a successful saved-job write` |
| TC-093 | Local preferences | Keep saved state unchanged when the browser write fails | `src/components/local-preferences.test.ts` - `TC-093 keeps saved state unchanged when the browser write fails` |
| TC-094 | Supabase persistence | Deduplicate canonical URLs and deactivate stale rows only for complete sources | `src/lib/supabase/admin.test.ts` - `TC-094 deduplicates canonical URLs and deactivates stale rows only for complete sources` |
| TC-095 | Structured logging | Preserve provider retry metadata in structured errors | `src/lib/logging.test.ts` - `TC-095 preserves provider retry metadata in structured errors` |
| TC-096 | Collection boundary | Preserve adapter discard metrics in the shared result | `src/lib/jobs/collection.test.ts` - `TC-096 preserves adapter discard metrics in the shared collection result` |
| TC-097 | Apify connector | Forward collection abort signals through the HTTP port | `src/lib/connectors/apify.test.ts` - `TC-097 forwards the collection abort signal through the HTTP Apify port` |
| TC-098 | Supabase persistence | Deactivate a completed source with an empty response | `src/lib/supabase/admin.test.ts` - `TC-098 deactivates a completed source even when its response is empty` |
| TC-099 | Apify client | Abort SDK requests before they keep a collection open | `src/lib/apify/client.test.ts` - `TC-099 aborts an SDK request before it can keep a collection open` |
| TC-100 | Supabase persistence | Report stale-row cleanup failures and accept an empty cleanup response | `src/lib/supabase/admin.test.ts` - `TC-100 reports stale-row cleanup failures and accepts an empty cleanup response` |
| TC-101 | Supabase persistence | Skip an existing cross-source canonical URL without failing the batch | `src/lib/supabase/admin.test.ts` - `TC-101 skips an existing cross-source canonical URL instead of failing the whole persistence run` |
| TC-102 | Apify connector | Use the native cancellable fetch for deadline-bound live collection | `src/lib/connectors/apify.test.ts` - `TC-102 uses the native cancellable fetch when live collection has a deadline` |
| TC-103 | Supabase persistence | Preserve same-identity updates and report canonical lookup failures | `src/lib/supabase/admin.test.ts` - `TC-103 preserves same-identity updates and reports canonical lookup failures` |
| TC-104 | Collection boundary | Exclude all-invalid provider responses from stale-row cleanup | `src/lib/jobs/collection.test.ts` - `TC-104 excludes an all-invalid provider from stale-row cleanup while accepting an empty response` |
| TC-105 | Apify client | Preserve an observed run receipt when REST or SDK polling is cancelled | `src/lib/apify/client.test.ts` - `TC-105 preserves the observed REST run receipt when polling is cancelled` |
| TC-106 | Collection boundary | Exclude partially invalid provider responses from stale-row cleanup | `src/lib/jobs/collection.test.ts` - `TC-106 excludes a partially invalid provider from stale-row cleanup` |
| TC-108 | Structured logging | Preserve database diagnostics without logging unrelated fields | `src/lib/logging.test.ts` - `TC-108 preserves structured database diagnostics without exposing unrelated fields` |
| TC-109 | Supabase persistence | Reject a saved job response with an unmapped source | `src/lib/supabase/admin.test.ts` - `TC-109 rejects a database response whose saved job source is not mapped` |

## Commands and hook ownership

```text
npm run validate:conventions
npm test
npm run test:coverage
npm run lint
npm run typecheck
npm run build
npm run demo:validate
```

- `pre-commit`: convention validation, lint, typecheck, unit tests.
- `pre-push`: convention validation, coverage, build, demo validation.
- Husky is configured by the `prepare` script.
- Production dependency audit is clean; development audit advisories are documented in `Agent/core/env-scripts-quality.md`.

## Next coverage priorities

These areas are intentionally outside the current 100% gate and should be added incrementally with stable tests:

1. `scripts/collect.ts` and `scripts/agent-ingest.ts`: filesystem, structured event, and configured Supabase integration checks without live provider calls.
2. Supabase migration compatibility and a safe local integration test against a configured instance.
3. `src/components/local-preferences.ts`: local storage parsing, corrupted values, and save/remove behavior using a browser test environment.
4. Browser-level checks for search, filters, focus, and data provenance.
5. Responsive navigation and mobile behavior only when a responsive change or explicit mobile request is in scope.
6. Compact-control checks for icon-only decisions, accessible names, Tooltips, focus-visible state, hit targets, and justified borders/backgrounds/shadows.
7. Browser-level Tooltip focus/hover behavior and global error-boundary notification recovery.

## Review rule

Before closing every code or visible product development, one or two read-only subagents must review the change and this inventory. Their reports must explicitly check:

1. Failures and error paths.
2. Test and behavior gaps.
3. Deficiencies in the implementation or contract.
4. Whether the simplification is actually optimal or hides needed behavior.
5. Readability and maintainability.
6. The intent being communicated to the user or system.
7. Existing owner or primitive reuse, including shadcn/ui, Radix UI, Lucide, and local wrappers.
8. Icon-only versus text presentation, Tooltip/accessibility naming, hit target, and button chrome when controls are involved.

The lead agent must also verify that the addition was not already present, repetitive, redundant, ambiguous, or unnecessary. A missing report is `PARTIAL`, not approval.

## Review record fields

Use `Agent/review-template.md` and record:

- intended outcome and user or system problem;
- changed scope, owner, inputs, outputs, side effects, and contract;
- existing capability search and rejected alternative;
- reviewer count and assigned scope;
- finding disposition and validation evidence;
- final status: `PASS`, `PARTIAL`, or `BLOCKED`.

## Latest development review

- Date: `2026-11-09`
- Commit: `368de0f`
- Intended outcome: make modularity, scalability, function/component intent, testing, and subagent review mandatory and auditable.
- Changed scope: `AGENTS.md`, `Agent/`, `test_case.md`, and exact test names.
- Owner: repository contract and Agent documentation layer.
- Reviewer count: `2`
- Reviewer A: `Plato` reviewed architecture, modularity, tests, ownership, failure paths, gaps, simplification, and readability.
- Reviewer B: `Lovelace` reviewed user intent, natural language, hierarchy, redundancy, ambiguity, comfort, and UI/UX patterns.
- Findings: both reviewers identified documentation ambiguity, missing ownership fields, weak evidence identity, incomplete UI state coverage, and duplicated policy wording.
- Disposition: resolved through `Agent/review-template.md`, explicit scalability criteria, test IDs and names, UI state matrix, visual evidence metadata, and aligned policy wording.
- Validation: `git diff --check`, ASCII documentation check, and the Husky quality gates are required before delivery.
- Follow-up limitation: a third review attempt was not started because the subagent thread limit was reached; the two mandated reviews completed with concrete reports.
- Final status: `PASS` for the two-review requirement; follow-up re-review coverage is `PARTIAL`.

## Latest development review: conventions, feedback, and compact controls

- Date: `2026-11-09`
- Commit: `4e0eb7a`
- Intended outcome: enforce Radix-only Tooltip usage, warning/error-only `nextjs-toast-notify`, structured diagnostics, and reviewable compact controls without changing the lightweight cards-first product shape.
- Existing capability check: inspected local `src/components/ui.tsx`, existing icon-only controls, installed dependencies, and current card/search/filter ownership. Added one local Radix wrapper and one notification wrapper; no DataTable or second Tooltip owner was introduced.
- Result presentation: cards remain the appropriate current owner for the small demo dataset. A DataTable is deferred until density, stable columns, bulk actions, or pagination become real requirements.
- Reviewer count: `2` requested, `0` completed in this turn because the session reached its subagent thread limit. This is `PARTIAL`, not approval; local validation and the prior completed reviewer records remain evidence.
- Explicit review scope: failures, gaps, deficiencies, simplification, readability, intent, redundancy, primitive reuse, Tooltip naming, toast ownership, and visual risks.
- Findings: direct console calls and native title usage were replaced; convention checks and unit coverage were added. Browser Tooltip runtime and error-boundary recovery remain visual/runtime checks.
- Validation: pre-commit and pre-push passed `npm run validate:conventions`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:coverage`, `npm run build`, and `npm run demo:validate`. Runtime smoke passed `/api/health` and `/api/jobs?q=React`; browser smoke passed `/jobs`, search `React`, reset, and keyboard Tooltip focus.
- Visual evidence: in-app browser capture of `/jobs` at the available 918x563 desktop surface showed no overlap or clipping; Tooltip text appeared on keyboard focus. A native 1366x768 capture was unavailable because CUA could not safely attach to Chrome, and no unsupported dimension is claimed.
- Final status: `PARTIAL` because the two requested follow-up subagent reports and exact 1366x768/390x844 captures remain unavailable in this session.

## Latest development review: shared manual and agent-assisted ingestion

- Date: `2026-11-10`
- Commit: current HEAD after the final validation amend
- Intended outcome: provide two explicit data paths that share collection, validation, normalization, deduplication, and persistence contracts while reserving contextual relevance decisions for the agent.
- User or system problem: the manual command and the `Revisa postulaciones para mi` workflow needed a repeatable hand-off without reimplementing provider calls or allowing unreviewed jobs into the local UI.
- Changed scope: `src/lib/jobs/batch.ts`, `src/lib/jobs/collection.ts`, `src/lib/jobs/collection-command.ts`, `scripts/collect.ts`, `scripts/agent-ingest.ts`, `scripts/demo.ts`, package scripts, `.gitignore`, routed Agent docs, and this inventory.
- Owner: collection and ingestion data-flow layer.
- Reviewer count: `2` requested, `0` completed because the session reached its subagent thread limit (`AG001`). This is reduced coverage, not approval.
- Reviewer A scope: architecture, modularity, tests, failures, gaps, deficiencies, simplification, and readability.
- Reviewer B scope: intent, natural language, retention semantics, redundancy, ambiguity, and workflow clarity.
- Local audit findings and disposition:
  - `R-001`: collection logic was embedded in the CLI; fixed by extracting `collectJobs` with provider isolation and runtime Zod validation.
  - `R-002`: raw agent-input could otherwise be passed to an ingestion entry point; fixed with `assertAgentProcessed` at persistence/demo entry points.
  - `R-003`: npm 11 consumed custom flags as `npm_config_*`; fixed by reading `npm_config_output` and failing `npm_config_unknown` before provider calls. Recorded as `AG005`.
  - `R-004`: private staging needed a repository boundary and Git hygiene; fixed with `resolveProjectPath` and ignored `data/agent-staging/` and `data/agent-runs/` paths.
  - `R-005`: no live Supabase integration test was run because credentials and external database state are not part of the safe local fixture gate; deferred to an explicit local integration test with configured services.
- Runtime evidence: `npm run collect -- --unknown` failed before provider calls after the parser fix; `npm run collect -- --output=data/agent-staging/qa-run.json` collected 62 records from 3 connectors, staged `mode=agent-input`, and did not persist. The staging file was inspected and removed.
- Validation: `npm run validate:conventions`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:coverage`, and `npm run demo:validate` passed. Coverage is 100% for the ten-module gate. No UI source changed, so intensive visual QA was `NOT_APPLICABLE` for this data/script change.
- Known gaps: two subagent reports and live Supabase persistence remain unavailable; exact 1366x768 visual evidence is not relevant to this non-visual change.
- Final status: `PARTIAL`.

## Latest development review: Apify preparation and usage control

- Date: `2026-11-10`
- Commit: current commit after final validation
- Intended outcome: prepare an optional Apify scraping path with explicit spend gates and a local, inspectable usage summary without executing an Actor during this delivery.
- User or system problem: local collection needed a safe path for Apify credentials in `.env.local` and a clear answer to how much the configured tool has consumed.
- Changed scope: `src/lib/apify/`, `src/lib/connectors/apify.ts`, connector factory, collection script, usage CLI, `/runs`, `/providers`, `.env.example`, README, routed Agent docs, and the coverage inventory.
- Owner: server-side connector/configuration layer for execution and usage; `/runs` for the user-facing summary; `/providers` for readiness state.
- Inputs and outputs: `.env.local` configuration and Actor dataset items become normalized jobs; observed run metadata becomes `data/agent-runs/apify-usage.json` and the `/runs` summary.
- Side effects: no external side effect unless `APIFY_RUN_MODE=live` passes token, actor allowlist, per-run cap, cumulative budget, and ledger checks. Tests and default startup do not call Apify.
- Public contract: `npm run collect`, `npm run apify:usage`, `APIFY_*` environment variables, common Actor dataset aliases, and the local ledger schema.
- Test case IDs: TC-032 through TC-055.
- Existing capability check: reused `JobConnector`, `NormalizedJob`, `createNormalizedJob`, `collectJobs`, structured logging, `/runs`, `/providers`, `.gitignore`, and the existing `.env.example`. No second collection pipeline or cost library was added.
- Reuse decision: `WRAP` the shared connector contract and normalizer; `CUSTOM` only for the Apify REST adapter, usage ledger, budget gate, and small status presentation because no existing owner covered them.
- Alternative rejected: calling Apify directly from the UI or adding a second database/analytics service; both would expose credentials or duplicate the local data pipeline.
- Reviewer count: `2` completed. Reviewer A (`Averroes`) audited architecture, failure paths, safety, budget, and tests. Reviewer B (`Nash`) audited `/runs`, `/providers`, copy, responsive presentation, and runtime behavior.
- Findings and disposition:
  - `R-010`: Apify lacked a budget/usage contract; fixed with explicit live gates, allowlist, cumulative budget, per-run cap, and local ledger.
  - `R-011`: dataset-read failures could lose a charged run; fixed by preserving the known run receipt as an `ApifyRunError` and recording usage before surfacing the failure.
  - `R-012`: local ledger writes could race; fixed with a repository-local lock directory and atomic temporary-file rename.
  - `R-013`: invalid ledger state could look like zero use; fixed with `ledgerStatus=invalid`, visible status, and a live-mode block.
  - `R-014`: `$0.00` was ambiguous before the first run; fixed with `—`, `Subtotal conocido`, unknown-cost counts, and last-observation copy.
  - `R-015`: provider status was static; fixed by deriving Apify readiness from the server-only live configuration.
  - `R-016`: Next 16 Cache Components rejected uncached filesystem reads during prerender; fixed by using `connection()` in `/runs` before reading the local ledger.
- External source evidence: Apify documents Actor runs through `POST /v2/actors/:actorId/runs`, dataset retrieval through the default dataset ID, compute units and resource metrics, and the informational/current-pricing nature of historical dollar values. See the official links in the task report.
- Validation target: `npm run validate:conventions`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:coverage`, `npm run build`, `npm run demo:validate`, runtime smoke for `/runs` and `/providers`, and visual QA at `1366x768` and `390x844`.
- Known gap: no live Apify call or account-billing verification was performed by design; `.env.local` was not read or exposed. The feature remains `disabled` until the user explicitly enables it. The local ledger reports observed Apify usage only; model-token accounting is a separate future owner.
- Final validation: the fresh-tab visual check found and fixed a mobile `/providers` overflow with `min-w-0`; `/runs` and `/providers` passed at `1366x768` and `390x844` with clean console and no horizontal overflow. `npm run apify:usage` reported `ledgerStatus=missing` and zero executions without making an external call.
- Final status: `PASS` for the prepared, disabled-by-default Apify integration; live execution and account billing remain intentionally unverified and incur no external cost.

## Latest development review: toast coverage for disclaimers and errors

- Date: `2026-11-10`
- Commit: current HEAD after final validation
- Intended outcome: route newly visible demo, fallback, local-persistence, and settings-validation warnings through the existing `nextjs-toast-notify` owner without adding success-toast noise or a second notification system.
- User or system problem: visible disclaimers and recoverable errors needed a consistent warning/error channel while preserving persistent inline context where it remains useful.
- Changed scope: `src/components/notifications.ts`, `src/components/origin-warning.tsx`, `src/components/ui.tsx`, `src/components/settings-form.tsx`, `src/app/runs/page.tsx`, and notification tests.
- Existing capability check: reused `src/components/notifications.ts` and `nextjs-toast-notify`; no new toast library or provider was added. The inline `DataOriginNotice` remains the canonical persistent provenance owner.
- Reuse decision: `WRAP` existing notification owner; `CUSTOM` only for one small `notifyWarningOnce` guard and one client effect that bridges server-rendered origin state to the toast channel.
- Reviewer count: `2` requested, `0` completed because the session reached its subagent thread limit (`AG001`). This is reduced coverage, not approval.
- Local audit findings and disposition:
  - `R-006`: persistent mode notices could repeat on every route; fixed with keyed `notifyWarningOnce` deduplication.
  - `R-007`: settings validation was inline-only; added `notifyError` while retaining the persistent inline recovery text.
  - `R-008`: exact duplicate inline/toast error copy was noisy; toast copy is now a shorter immediate action while inline copy remains detailed and persistent.
  - `R-009`: the runs page exposed the old demo-only command; updated it to the agent-reviewed ingestion command and clarified conditional Supabase persistence.
- Runtime evidence: `/settings` showed the local-persistence warning toast; invalid required fields showed the error toast and inline recovery text. Desktop `1366x768` and mobile `390x844` captures showed no overlap or clipping. Browser console had no warning/error entries.
- Validation: `npm run validate:conventions`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:coverage`, `npm run build`, and `npm run demo:validate` passed. Typecheck and build were rerun sequentially after a parallel-artifact race was detected. Coverage is 100% for the ten-module gate. Visual QA was completed at both requested viewports.
- Known gap: the two requested read-only subagent reports remain unavailable because of the session thread limit.
- Final status: `PARTIAL`.

## Latest development review: repository fortification and regression closure

- Date: `2026-11-10`
- Commit: latest validated commit on `main` (reported in the delivery summary)
- Intended outcome: fortify the local-only Next.js workspace without changing its almost-static product shape: reuse existing owners, make data and UI paths modular, close Apify and storage edge cases, preserve the no-account scope, and leave reproducible tests, hooks, documentation, and visual evidence.
- User or system problem: the working tree had accumulated overlapping query logic, incomplete readiness signals, stale route assumptions, weak storage/ledger failure handling, generic loading/error states, and documentation that did not yet reflect the current test and review surface.
- Changed scope: shared job query helpers, repository and provider adapter tests, Apify readiness/config/ledger hardening, bounded collection requests, local preference failure semantics, route runtime markers, responsive toast layout, UI copy and controls, Agent error memory, this test inventory, and routed docs.
- Reuse decision: `REUSE` the existing `PageFrame`, `AppShell`, `Icon`, `Tooltip`, `DataOriginNotice`, structured logger, connector contract, and `nextjs-toast-notify` owner; `CUSTOM` only the shared query/readiness contracts and small testable boundary helpers where no existing owner existed. No new UI library or duplicate tooltip/toast system was added.
- Result presentation decision: keep floating cards for the small processed snapshot. A DataTable remains deferred until density, bulk actions, stable columns, or pagination justify it.
- Reviewer count: `2` completed.
- Reviewer A: `Aquinas` audited architecture, data boundaries, Apify readiness, ledger locks, timeout, route behavior, tests, and maintainability.
- Reviewer B: `Hilbert` audited visual intent, copy, hierarchy, tooltips, compact actions, provenance, states, responsive behavior, and user-facing overlap risks.
- Findings and disposition:
  - `R-017`: Apify readiness, trusted host, ledger status, live factory requirements, stale locks, and effective origin could disagree; fixed with one readiness owner, trusted `https://api.apify.com`, explicit usage status, recorder requirements, stale-lock recovery, and awaited origin resolution.
  - `R-018`: query/filter logic was repeated across dashboard, explorer, and API; fixed with `src/lib/jobs/query.ts` and reused projections/counts.
  - `R-019`: provider responses, collection deadlines, unknown work modes, and repository rows had weak boundary coverage; fixed with adapter tests, a bounded `AbortSignal`, `No informado`, repository tests, and `ConnectorHttpError` metadata.
  - `R-020`: local preferences and browser storage could claim success or retain stale state after `clear`; fixed with write-first return semantics and explicit storage-event handling.
  - `R-021`: settings retained obsolete scheduler/raw-retention wording and icon-only controls lacked complete reset/focus semantics; fixed by removing unsupported controls, reusing the refresh/close icon owners, and keeping Radix Tooltip names.
  - `R-022`: the approved toast package injects CSS after app CSS and initially covered the mobile shell; fixed by applying the local layout override after provider injection and testing the wrapper.
  - `R-023`: `/providers` read the local ledger during Cache Components prerender; fixed with the same local dynamic boundary used by `/runs`, then verified with a `200` request and no new dev-log error.
  - `R-024`: two test-attempt assertion mistakes were recorded in `Agent/error-memory/errors/test-errors.md` with prevention rules.
- `R-025`: the latest Apify SDK tree pulled a vulnerable `basic-ftp` release transitively; fixed with the compatible root `overrides.basic-ftp=6.2.6` policy and verified `npm audit --omit=dev --audit-level=high` at zero vulnerabilities. The remaining seven moderate advisories are development-only ESLint/TypeScript transitive dependencies and are documented rather than force-downgraded.
- Validation: `npm test` passed 21 files / 79 tests; `npm run test:coverage` passed 100% for 21 covered modules (506/506 statements, 504/504 branches, 90/90 functions, 406/406 lines); lint, conventions, typecheck, build, demo validation, Apify usage summary, production audit, and Git whitespace checks passed. The exact visual checks and route evidence are recorded in `Agent/ui-plan.md`.
- Subagent review status: both reports were received before delivery. Their suggestions were applied or explicitly documented above; no review was counted as approval without evidence.
- Final status: `PASS` for the local fortification scope. Live Apify execution, Supabase persistence, and forced error-boundary browser recovery remain intentionally outside this local fixture gate and are recorded as separate follow-up cases.

## UI compliance receipt - intensive UI questioning

- Request intent: keep the job radar calm, compact, almost static, and easy to review while making search, filters, tags, provenance, warnings, settings, and usage states truthful.
- Deep review required: `YES`; this change touched shared shell, controls, responsive states, data provenance, notification placement, and route framing.
- Active packs: `core-preflight`, `core-pre-development`, `cross-page-consistency`, `search`, `faceted-filtering`, `sorting`, `tags-and-taxonomy`, `focus-and-keyboard`, `button-and-action`, `tooltip-and-disclosure`, `state-design`, `provenance`, `interface-language`, `feedback`, `viewport`, `loading`, `empty`, `status`, `iconography`, and `performance`.
- Pack result: all applicable questions answered; no `OWNER_REQUIRED` or unresolved applicability blocker remained. Search, filter, sort, tag, focus, tooltip, toast, provenance, state, and viewport decisions were recorded in `Agent/ui-plan.md` and the current review above.
- Reuse receipt: existing local Radix Tooltip wrapper, Lucide-backed `Icon`, shell/frame primitives, card owners, query contract, and notification wrapper were reused. No native `title`, alternate tooltip, success toast, or parallel design system was introduced.
- Rendered evidence: fresh CUA tab at `1366x768` and `390x844`; home, jobs, saved jobs, settings, providers, and runs were checked. Search `React` returned 2, reset restored 5, the reset Tooltip appeared on focus, all inspected routes had no horizontal overflow, and the corrected toast stayed inside the mobile viewport below the shell.
- Console evidence: the earlier `/providers` Cache Components error was fixed with `connection()`; post-fix `GET /providers` returned `200` and produced no new dev-server error entry. React DevTools/HMR informational entries are expected and not errors.
- Screenshot handling: captures were shown in the Codex QA session and are not committed as repository artifacts.

## Latest development review: remove account, session, and demo-status UI copy

- Date: `2026-11-09`
- Commit: latest validated commit on `main`
- Intended outcome: keep the private local product language focused on reviewing processed opportunities, without implying accounts, sessions, profiles, or an active demo mode.
- User or system problem: the rendered shell still showed `Modo demo activo`, `Sesion local`, and account-like profile/context labels that were outside the product scope.
- Changed scope: shared shell, settings copy, dashboard metrics and hero, explorer labels, provider and history framing, responsive sidebar labels, UI-copy convention guard, and runtime error memory.
- Owner module or layer: rendered UI copy and the convention validation layer.
- Inputs and outputs: existing local preference/data-provenance state remains available; rendered output now exposes only relevant navigation, preferences, and `Snapshot local` provenance.
- Side effects: no account/session/authentication behavior was added; no data source or ingestion contract changed.
- Public contract: `Snapshot local` remains the provenance label; technical `demo` terms remain allowed in internal configuration, schema, and documentation.
- Test case IDs: `TC-080` plus the existing route, shell, notification, and responsive cases.

### Existing capability check

- Inspected the existing `AppShell`, `PageTopbar`, `DataOriginNotice`, `Icon`, Radix Tooltip wrapper, notification owner, conventions validator, and current route copy before editing.
- Reused `DataOriginNotice` for provenance and removed duplicate shell/status owners rather than introducing another state or component.
- No new UI library, tooltip system, toast system, account state, or data pipeline was added.
- Result presentation remains floating cards because the processed demo snapshot is small; a DataTable is still deferred until density, bulk actions, stable columns, or pagination justify it.

### Reviewer assignment and findings

- Reviewer count: `2` completed reports received.
- Reviewer A: `Singer` reviewed shell ownership, accessibility, duplication, copy guard breadth, and maintainability.
- Reviewer B: `Sagan` reviewed product intent, language, hierarchy, responsive behavior, and visual risks.
- Findings and disposition:
  - `R-026` P1: profile/context/account-like shell block leaked out-of-scope identity language. Fixed by removing the block and mobile profile marker.
  - `R-027` P1: tablet icon-only navigation could lose accessible names when labels were hidden. Fixed with visually hidden accessible labels and an explicit mobile reset.
  - `R-028` P2: topbar help/configuration utility duplicated sidebar configuration. Fixed by removing the ownerless utility.
  - `R-029` P2: dashboard status badge and `Estado` metric duplicated provenance. Fixed by keeping `Snapshot local` as the single provenance owner.
  - `R-030` P2: settings and route labels used profile/demo-oriented or internal wording. Fixed with natural product language and compact navigation labels.
  - `R-031` P2: rendered-copy guard was too narrow and initially matched its own enforcement regex. Fixed by broadening the variants and excluding the convention owner from its self-check; TC-080 and TC-081 cover the forbidden UI copy contract and the allowed external billing exception.

### Validation

- Visual evidence: fresh CUA screenshots and route smoke at `1366x768` and `390x844` were shown in the Codex session before the final small label/copy refinements; no forbidden copy, overlap, horizontal overflow, or browser error entries were observed. The updated responsive label rules are additionally checked by build, typecheck, and lint.
- Required validation after the final source and documentation edits: `npm test`, `npm run test:coverage`, `npm run validate:conventions`, `npm run lint`, `npm run typecheck`, `npm run build`, `npm run demo:validate`, `npm audit --omit=dev --audit-level=high`, `git diff --check`, and both Husky scripts.
- Known gap: no live Apify call or Supabase persistence was executed; those external systems remain intentionally outside this local copy correction.
- Final status: `PASS`: the listed gates passed locally; the clean-tree and remote checks are completed below.

## Follow-up review: attached shell screenshot reconciliation

- Date: `2026-11-09`
- Commit: `0878288` (`main` and `origin/main`)
- Intended outcome: ensure the user-visible shell has no account, session, profile, or local-context identity block, and preserve the mistake as reusable Agent memory.
- User evidence: the attached capture showed `LM`, `Contexto local`, and `Preferencias locales`.
- Source/runtime evidence: current `src/components/app-shell.tsx` has no profile owner; a fresh local tab at `1366x768` and `390x844` rendered no such block. The accessibility tree exposed only brand and navigation. Route smoke for `/`, `/jobs`, `/providers`, `/runs`, and `/settings` returned `200` with zero forbidden-copy matches.
- Disposition: no new UI component was added. The previously fixed removal remains the correct minimal solution; `Snapshot local` stays as data provenance only.
- Reusable error: recorded as `RUNTIME004` in `Agent/error-memory/errors/runtime-qa-errors.md` so stale acceptance captures cannot be treated as current evidence.
- Reviewer assignment: two fresh read-only audits were requested for shell ownership and visual/product intent. If their reports do not arrive, this follow-up remains `PARTIAL` rather than being counted as approval.

## Follow-up review: shell spacer after identity block removal

- Date: `2026-11-09`
- Commit: latest validated commit on `main`
- Intended outcome: remove the empty sidebar region introduced when the invalid identity block was deleted, while preserving one accessible `Configuracion` route.
- User evidence: the attached screenshot showed `Configuracion` detached at the bottom of the sidebar with a large blank region above it.
- Existing capability check: `Navigation` already owns the route list and already supports `includeSettings` for mobile. The fix reuses that owner instead of adding a second sidebar primitive.
- Change: desktop now renders `Navigation current includeSettings`; the orphaned `mt-auto` wrapper, duplicate link, and `mb-5` spacing were removed.
- Test intent: validate shell hierarchy, active settings state, desktop/mobile spacing, accessible route names, and absence of duplicate configuration links.
- Automated coverage note: no new unit-test library was introduced for this presentational shell relationship; its correctness depends on rendered layout and responsive CSS. It is covered by fresh browser visual evidence, accessibility-tree inspection, route smoke, lint, typecheck, and build rather than by a brittle source-string assertion.
- Reusable error: recorded as `RUNTIME005` in `Agent/error-memory/errors/runtime-qa-errors.md`.
- Reviewer assignment: `Pauli` completed a read-only shell/provenance audit and confirmed the old identity block is absent from the current source and fresh route output. A second visual/product audit was requested but timed out and was not counted as approval.
- Review status: one reviewer completed, which satisfies the repository minimum; the second optional reviewer remains unavailable and is recorded honestly as reduced coverage.

## Latest development review: collection, validation, and persistence-boundary audit

- Date: `2026-11-10`
- Intended outcome: verify the end-to-end local data path, make manual provider collection trustworthy, prevent malformed or duplicate records from reaching ingestion, and document the actual persistence limits before connecting external data.
- Changed scope: connector normalization and malformed-row isolation, canonical URL deduplication, strict job and batch schemas, legacy-envelope guarding for agent ingestion, staging-path containment, Remote OK feed handling, Jobicy capability metadata, demo URL fixtures, Supabase admin boundary coverage, and the typecheck script's Next route type generation.
- Reuse decision: `REUSE` the existing connector contract, Zod schemas, batch envelope, collection command, structured logger, and local demo projection. No second scraper, repository, or notification path was added.
- Reviewer count: `2` completed read-only reports.
- Reviewer A (`Dalton`) audited architecture, tests, connector behavior, data boundaries, deduplication, persistence, and failure isolation.
- Reviewer B (`Godel`) audited product intent, route behavior, copy, hierarchy, visual risks, and the default QA scope.
- Findings and disposition:
  - `R-032`: cross-provider duplicates could survive when only the source/external ID differed; fixed by deduplicating on canonical URL as well as provider identity.
  - `R-033`: blank required fields and invalid provider dates could enter the pipeline or discard an entire provider; fixed with non-empty/date schemas, timezone normalization for source timestamps, and per-row safe normalization.
  - `R-034`: malformed versioned input could fall through to the legacy envelope; fixed with a versioned-envelope guard and an explicit `allowLegacy: false` agent-ingest path.
  - `R-035`: collector output could be written outside the ignored staging area; fixed with a staging-root boundary and tests.
  - `R-036`: Remote OK could discard a valid first item or invent the current time for missing dates; fixed by detecting the legal header and using an epoch fallback.
  - `R-037`: Jobicy advertised cursor support without implementing pagination; corrected the capability metadata to describe filters.
  - `R-038`: the repository guidance drifted into mobile-by-default QA; corrected the canonical rule to desktop `1366x768` by default, with mobile only for an explicit request or responsive scope.
- Manual collector evidence: the real public JSON connectors returned 63 records (25 Jobicy, 25 Remote OK, 13 Remotive), with 62 valid, 62 unique, 1 invalid, 0 duplicates, and 0 connector failures. A staged `agent-input` batch was produced and then removed after validation. The one invalid live row was discarded at the connector boundary and did not stop the other providers.
- Persistence evidence: the direct collector completed with `persisted=0` and `persistence_skipped=missing_supabase_service_role_key`. No Supabase write is claimed or considered verified because `.env.local` and the Supabase CLI were unavailable in this workspace.
- Runtime evidence: `/api/health`, `/api/jobs`, filtered `/api/jobs?q=React`, `/`, `/jobs`, `/providers`, `/runs`, and `/settings` returned the expected local responses; the fresh development log had no post-fix error entries. Desktop visual QA was completed at `1366x768`; mobile was not part of the default recheck.
- Validation: `npm run validate:conventions` passed (`filesScanned=72`); `npm run lint` passed; `npm run typecheck` passed after `next typegen`; `npm test` passed (22 files / 90 tests); `npm run test:coverage` passed (565/565 statements, 558/558 branches, 102/102 functions, 447/447 lines); `npm run build` passed; `npm run demo:validate` passed (5 jobs / 3 sources); `npm run apify:usage` passed with `ledgerStatus=missing`; production audit passed with 0 vulnerabilities; `git diff --check` passed. The coverage gate remains 100% for 22 stable modules, not for a live Supabase instance, live Apify calls, live provider contracts, or every browser interaction.
- Final status: `PARTIAL` until Supabase persistence is configured and verified with a safe integration test. Local collection, normalization, staging, demo projection, and route/API smoke are validated.

## Latest development review: global toast layer and accessible wrapping

- Date: `2026-11-10`
- Commit: working tree after the latest source and documentation changes; no new commit created by this task.
- Intended outcome: make warning and error toasts readable multi-line floating cards in one global layer above the shell, while keeping field validation contextual and the approved provider as the single notification owner.
- User or system problem: provider-injected flex styles allowed toast copy to render as a one-line strip, and the generated close control was not keyboard reachable.
- Changed scope: `src/components/notifications.ts`, `src/components/notifications.test.ts`, `src/components/settings-form.tsx`, `src/app/globals.css`, `Agent/ui-plan.md`, and `Agent/error-memory/errors/runtime-qa-errors.md`.
- Owner module or layer: the existing `src/components/notifications.ts` wrapper around `nextjs-toast-notify`, which mounts its container in `document.body`.
- Inputs and outputs: warning/error messages still enter through `notifyWarning`, `notifyWarningOnce`, and `notifyError`; output is a fixed, bounded overlay with readable wrapping, provider-compatible stacking, and accessible dismissal.
- Side effects: settings field validation now remains inline only; storage and unexpected failures still use the error toast. No account, persistence, collection, or external message behavior changed.
- Public contract: no success toast, no second provider, no second notification library, and no claim that a toast is a persisted record.
- Test case IDs: `TC-079` and `TC-081`.

### Existing capability check

- Inspected the existing notification wrapper, provider CSS and DOM, settings form, global CSS, convention validator, package types, and current test inventory before editing.
- Reuse decision: `WRAP` the installed `nextjs-toast-notify` owner; add no new provider or UI library.
- Generic work avoided: duplicate global toast rules were removed from `globals.css`; the package continues to own rendering and dismissal timing.
- Maintenance owner: `src/components/notifications.ts`.
- Accessibility impact: short and long copy wraps within a 280px message measure; warnings use `status/polite`; errors use `alert/assertive`; the close control has a name, tab stop, focus treatment, and Enter/Space support.
- Toast policy: warnings and errors only; field validation stays inline and routine success stays inline.
- UI questioning receipt: requested outcome and owner were identified; floating-surface, status, feedback, action-feedback, interface-language, viewport, shared-ownership, and validation packs were applied; deep-core review completed; no `OWNER_REQUIRED` decision remained.

### Reviewer assignment

- Reviewer count: `2` completed.
- Reviewer A (`Ohm`): architecture, ownership, DOM mechanics, accessibility, tests, failures, and gaps.
- Reviewer B (`Faraday`): product intent, hierarchy, language, wrapping, overlay prominence, and visual QA.
- Reviewer reports received: both reports received before final validation.

### Findings and disposition

| ID | Severity | Finding | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| F-01 | P1 | Notification ownership was already centralized. | Kept and reinforced; no duplicate provider added. | `notifications.ts`; conventions test; both reviewer reports |
| F-02 | P1 | The overlay needed an explicit global layer above shell chrome. | Fixed with body-mounted fixed positioning, `--layer-toast`, z-index, pointer-events, and provider-order override. | `notifications.ts`; runtime metrics at 1366x768 |
| F-03 | P1 | Toast copy could render as a one-line strip. | Fixed with bounded 460px container, 280px message measure, min-width reset, normal wrapping, and overflow protection. | Screenshot and computed DOM metrics at 1366x768 |
| F-04 | P1 | Package close control was an unfocusable `i` element. | Fixed in the existing owner with button semantics, accessible label, focus styling, and Enter/Space dismissal. | `TC-081`; runtime keyboard dismissal removed the toast |
| F-05 | P1 | Warnings inherited assertive alert semantics. | Fixed warnings to `status/polite`; errors remain `alert/assertive`; duplicate settings validation toast removed. | `TC-081`; settings form source; runtime DOM inspection |
| F-06 | P2 | Provider timer does not pause on hover or focus. | Deferred as existing package behavior; recovery remains inline for settings errors and no new timer policy was requested. | Reviewer report; existing provider contract |
| F-07 | P2 | Source-only CSS tests were insufficient for provider DOM behavior. | Closed for this scope with focused unit cases plus browser runtime checks for real DOM, layering, wrapping, semantics, and keyboard dismissal. | `TC-079`, `TC-081`, CUA runtime evidence |

### Validation

- `npm.cmd run validate:conventions` — PASS (`filesScanned=72`).
- `npm.cmd run lint` — PASS with no warnings.
- `npm.cmd run typecheck` — PASS (`next typegen` and `tsc --noEmit`).
- `npm.cmd test` — PASS (22 files, 103 tests).
- `npm.cmd run test:coverage` — PASS (100%: 651/651 statements, 626/626 branches, 115/115 functions, 520/520 lines; 22 covered files).
- `npm.cmd run build` — PASS (Next.js 16.4.6, all routes generated).
- `npm.cmd run demo:validate` — PASS (5 jobs, 3 sources).
- `git diff --check` — PASS.
- Visual/runtime evidence: fresh local CUA tab at `1366x768`; the real warning rendered as a floating card with a 460px container, 280px text width, 70px text height, `position: fixed`, `z-index: 2147483000`, `role=status`, `aria-live=polite`, and a keyboard-dismissed close control. Browser console returned no warning or error entries.
- Intentionally skipped: mobile visual QA, because the repository rule is desktop `1366x768` by default and the user explicitly asked not to do mobile. No responsive behavior was added.

### Final status

- `PASS` for the toast-layer correction. The local provider, wrapping, global layering, accessibility semantics, inline-validation ownership, tests, coverage, build, and desktop runtime evidence are closed. Live external persistence and provider collection remain outside this change and are not claimed here.

## Development review: functional and data-flow closure

### Change identity

- Date: `2026-11-10`
- Commit: working tree; no commit created because the checkout already contains user changes.
- Intended outcome: close functional gaps in collection, validation, staging, persistence, provider status, runtime routing, and local saved-state behavior without claiming unavailable external integrations.
- User or system problem: scrapers and storage needed evidence that data is collected, validated, deduplicated, staged safely, persisted truthfully, and rendered without stale or misleading state.
- Changed scope: connector contracts/adapters, collection metrics, Apify transport cancellation, staging path guards, Supabase persistence/repository, provider status copy, runtime route boundary, decorative accessibility, saved-job persistence, toast ownership, and Agent memory/docs.
- Owner modules: `src/lib/connectors/`, `src/lib/jobs/`, `scripts/collect.ts`, `scripts/agent-ingest.ts`, `src/lib/supabase/`, `src/app/providers/page.tsx`, `src/app/runs/page.tsx`, `src/components/`, and routed `Agent/` docs.
- Test case IDs: `TC-022`, `TC-064` through `TC-072`, `TC-084` through `TC-103`.

### Existing capability check

- Inspected the existing connector contract, shared collector, batch validator, notification provider, local preference owner, repository, Supabase migration, Apify client, route shell, and current Agent routing documents.
- Reused the existing provider, structured logging owner, data-origin UI, Supabase client boundary, and toast provider. No second notification system, database client, or UI primitive was added.
- The additions are narrow boundary contracts: adapter metrics, canonical-conflict protection, source cleanup, abort propagation, and truth-preserving status copy. They are not generic data abstractions or duplicated UI owners.
- Reuse decision: `REUSE` for existing owners; `CUSTOM` for the minimal `ConnectorFetchResult`, `PersistJobsOptions`, `abortable`, and staging safety checks.
- Candidate sources: `LOCAL` and `NONE`; no tooltip, shadcn, Radix, Lucide, or external UI dependency was needed for this review.
- Accessibility impact: decorative company initials are hidden from the accessibility tree; the existing toast close control remains named, keyboard accessible, and above shell chrome.
- Toast policy: warnings and errors only through `src/components/notifications.ts`; field validation remains inline; no success toast was added.
- Structured logging: `src/lib/logging.ts`; collection now reports `deactivated` and `canonicalConflicts`, and provider HTTP errors retain status, hostname, and retry-after metadata.

### Reviewer assignment

- Reviewer count: `2` completed.
- Reviewer A: architecture, data flow, persistence collisions/retention, scripts, Apify limits, metrics, tests, failures, and route closure.
- Reviewer B: runtime routes, provider status language, accessibility, toast regression, desktop QA, and user-facing intent.
- Reviewer reports received: initial and final read-only reports from both reviewers; missing fresh visual capture from Reviewer B was replaced by the lead's fresh CUA run at `1366x768`.

### Findings and disposition

| ID | Severity | Finding | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| R-001 | P1 | Existing Supabase rows could collide on unique `canonical_url` while upsert conflicted only on source identity. | Fixed by prechecking canonical URLs and reporting/skipping cross-source conflicts instead of failing the batch. | `src/lib/supabase/admin.ts`; `TC-101`, `TC-103` |
| R-002 | P1 | Stale offers were never deactivated and inactive rows were not filtered. | Fixed: complete successful sources deactivate unseen active rows; failed sources are excluded; repository reads active rows only. | `src/lib/supabase/admin.ts`; `src/lib/jobs/repository.ts`; `TC-094`, `TC-098`, `TC-100` |
| R-003 | P1 | `/providers` could trigger a Next.js dynamic prerender diagnostic. | Fixed with the route's explicit `instant = false` boundary and verified in build, HTTP smoke, and desktop runtime. | `src/app/providers/page.tsx`; Next dev log; CUA `1366x768` |
| R-004 | P1 | Adapter-dropped malformed rows were invisible in collection metrics. | Fixed with `ConnectorFetchResult` and real received/invalid counts for Remotive, Jobicy, Remote OK, and Apify. | `src/lib/connectors/`; `src/lib/jobs/collection.ts`; `TC-064` to `TC-066`, `TC-096`; live collect 63/63 |
| R-005 | P1 | Saved-job state could update in memory even when localStorage failed. | Fixed by writing storage before notifying listeners and showing an error without claiming success. | `src/components/local-preferences.ts`; `src/components/save-job-button.tsx`; `TC-092`, `TC-093` |
| R-006 | P2 | Collection path validation happened after provider calls and agent ingest accepted any project path. | Fixed: output is validated before network calls; ingest is restricted to staging and realpath-checked; symlink output files are rejected. | `scripts/collect.ts`; `scripts/agent-ingest.ts`; `src/lib/jobs/collection-command.ts`; live staging/guard runs |
| R-007 | P2 | Apify deadline signal did not reach the production connector transport. | Fixed for live connector collection by using cancellable native fetch; SDK promises also stop blocking the caller through `abortable`. | `src/lib/connectors/apify.ts`; `src/lib/apify/client.ts`; `TC-097`, `TC-099`, `TC-102` |
| R-008 | P2 | Provider labels and status copy could imply availability that had not been checked. | Fixed with human-readable source labels and `Configurada`/`Se verifica al ejecutar`; Apify states now distinguish disabled, blocked, unobserved, and ready. | connector adapters; `src/app/providers/page.tsx`; CUA AX at 1366x768 |
| R-009 | P2 | Decorative company initials polluted the accessibility tree and the `/runs` empty CTA pointed at unrelated settings copy. | Fixed with `aria-hidden` and by removing the misleading CTA. | `src/components/ui.tsx`; `src/app/runs/page.tsx`; CUA AX |
| R-010 | P2 | Source-run history table is defined but collection does not yet write source-run rows. | Deferred and kept explicit: `/runs` says history will connect when Supabase is configured and does not invent production executions. | `supabase/migrations/0001_initial.sql`; `src/app/runs/page.tsx`; honest-status contract |
| R-011 | P2 | Supabase multi-step writes are not transactional from the client boundary. | Deferred to a configured Supabase integration/RPC decision; no live credentials or instance were available to verify a transaction owner safely. | Reviewer A; `src/lib/supabase/admin.ts`; no live Supabase config |

### Validation

- `npm.cmd test` — PASS: 22 files, 103 tests.
- `npm.cmd run test:coverage` — PASS: 100% of the configured gate, 651/651 statements, 626/626 branches, 115/115 functions, 520/520 lines.
- `npm.cmd run validate:conventions` — PASS, `filesScanned=72`.
- `npm.cmd run lint` — PASS with no warnings.
- `npm.cmd run typecheck` — PASS.
- `npm.cmd run build` — PASS, Next.js 16.4.6, all routes generated.
- `npm.cmd run demo:validate` — PASS, 5 jobs and 3 sources.
- `npm.cmd audit --omit=dev --audit-level=high` — PASS, 0 production vulnerabilities. The known moderate dev-only advisory remains documented in `Agent/core/env-scripts-quality.md`.
- `npm.cmd run collect -- --output data/agent-staging/audit-20261110-git-final.json` — PASS: 3 connectors, 63 received, 62 valid, 62 unique, 1 invalid, 0 duplicates; labels `Remotive`, `Jobicy`, `Remote OK`; artifact removed after inspection.
- `npm.cmd run collect` — PASS: 3 connectors, 63 received, 62 valid, 62 unique, 1 invalid, 0 failures, `persisted=0`, `deactivated=0`, `canonicalConflicts=0`, followed by the truthful `persistence_skipped` warning because Supabase service credentials are absent.
- `npm.cmd run agent:ingest -- data/demo/jobs.json` — FAIL as intended before read/write: path rejected outside `data/agent-staging`.
- `npm.cmd run apify:usage` — PASS: no ledger, 0 observed runs, 0 observed cost.
- HTTP smoke against localhost: `/`, `/jobs`, `/jobs?view=saved`, `/providers`, `/runs`, `/settings`, `/jobs/not-found`, `/api/health`, and `/api/jobs?q=React` all responded as expected; API health reported `dataOrigin=demo`, React returned 2 jobs, and the not-found response included the noindex marker.
- Desktop visual/runtime QA at `1366x768`: no overlap, clipping, stale imagery, hidden text, or console errors; provider statuses, runs copy, settings state, saved state, route navigation, search/reset, and toast layering were observed.
- Intentionally skipped: mobile QA per the repository/user rule; live Supabase persistence, source-run writes, and billable Apify execution because credentials/instance/ledger are unavailable. No external application, message, account, or deployment action was performed.

### Final status

- `PARTIAL`: the local demo, manual scraper, validation, staging, saved-state, routing, accessibility, toast, and failure-isolation paths are closed with evidence. Live Supabase persistence and source-run history still need a configured local Supabase instance plus migration/integration validation before they can be claimed active.

## Follow-up review: retention quality, cancellation receipts, and Git delivery

- Date: `2026-11-10`
- Code commit: `3cbb77c` on `codex/system-audit`; this documentation record is committed separately.
- Intended outcome: respond to the final read-only reviewer pass before publishing the complete working tree, while preserving honest boundaries for unavailable external systems.
- Reviewer count: `2` completed read-only reports. Reviewer A audited data retention, staging, Apify transport, persistence, and observability. Reviewer B audited desktop runtime, toast layering, provider copy, accessibility, routes, and product intent. Neither reviewer edited files or performed Git writes.
- Findings and disposition:
  - `R-012` P1: an all-invalid provider response could qualify for stale-row cleanup. Fixed with per-source collection statistics and a cleanup gate that accepts only a valid row or an explicitly empty successful response; `TC-104` covers the contract.
  - `R-013` P2: cancellation after an Apify run receipt could lose the receipt during polling. Fixed by wrapping REST and SDK polling cancellation in `ApifyRunError` with the observed run; `TC-105` covers REST cancellation, SDK cancellation, and non-abort polling failure. Cancellation before a run ID exists remains inherently unreceiptable and is documented.
  - `R-014` P2: Remote OK treated any malformed first item as its legal header. Fixed by recognizing the legal marker explicitly; `TC-066` now covers a malformed first item without a header.
  - `R-015` P2: `job_sources.last_seen_at` was not refreshed. Fixed by including the collection timestamp in source-link upserts and asserting the payload in `TC-085`.
  - `R-016` P2: the Apify documentation overstated the production SDK transport. Corrected to document the native cancellable REST path, the injectable test transport, and the retained SDK boundary.
  - `R-017` P2: the reviewer requested a fresh accessibility-tree confirmation for decorative company initials. The source contract remains correct with `aria-hidden="true"`; this is retained as a browser/assistive-technology follow-up rather than changed speculatively.
  - `R-018` P2: `source_runs` persistence and transactional Supabase writes remain external integration gaps. They are not claimed active without a configured Supabase instance and migration-backed integration test.
- Validation after remediation: `npm.cmd test` — PASS, 22 files / 105 tests; `npm.cmd run test:coverage` — PASS, 100% (667/667 statements, 637/637 branches, 115/115 functions, 534/534 lines). The full lint, typecheck, build, conventions, demo, production audit, collector, HTTP smoke, desktop QA, and Husky gates are rerun before the final commit/push and recorded with their final commit below.
- Scope note: mobile QA remains intentionally skipped under the desktop-default repository/user rule. No external message, application, account, deployment, or paid Apify execution was performed.

## AGENTS compliance closure: final local audit

- Date: `2026-11-10`
- Code commit: `6e0f845` (`fix: close remaining compliance gaps`).
- Intended outcome: verify the final worktree against `AGENTS.md`, close every actionable local gap, preserve truthful external-system boundaries, and publish the validated changes through Husky.
- Reviewer count: `2` read-only subagents completed the final architecture/data and UI/runtime passes. Aristotle reviewed persistence, source contracts, logging, tests, documentation, hooks, and Git hygiene. Jason reviewed routes, copy, accessibility, toast ownership, desktop runtime, and visual intent. Neither reviewer edited files or performed Git writes.
- Findings and disposition:
  - `R-019` P1: partial provider responses could deactivate stale rows. Fixed by requiring `invalid === 0` and `valid === received`; `TC-104` and `TC-106` cover all-invalid, partial-invalid, and empty-success responses.
  - `R-020` P2: missing source relations could be silently omitted from `job_sources`. Fixed with source-ID preflight before `jobs.upsert`, a fail-closed check for inconsistent returned rows, and explicit fallback endpoint coverage in `TC-090` and `TC-109`.
  - `R-021` P2: `APIFY_BASE_URL` accepted ports or paths beyond the official origin. Fixed with exact-origin validation and `TC-071` coverage.
  - `R-022` P2: safe PostgREST diagnostics were dropped from structured errors. Fixed by preserving `code`, `details`, and `hint` without unrelated properties; `TC-108` covers the serializer.
  - `R-023` P2: source persistence stored an offer URL origin instead of the connector endpoint. Fixed by reusing `connectorCatalog`; `TC-085` asserts `remotive.com/api/remote-jobs` and `TC-090` asserts the unknown-source origin fallback.
  - `R-024` P2: Supabase writes are not transactional and `source_runs` is not written by collection or agent ingestion. Kept explicitly `PARTIAL`; no Supabase instance, CLI, migration-backed integration test, or RPC transaction owner was available, so production persistence and run history are not claimed active.
  - `R-025` P2: decorative `CompanyMark` needed fresh accessibility evidence. Closed for the available desktop AX/runtime evidence: explorer and detail at `1366x768` exposed no company initials in the accessibility tree, and the browser console had no warning/error entries. A full screen-reader audit remains outside the available local harness.
  - `R-026` P2: the missing-detail response returned HTTP 200. Verified against the local Next.js 16 guide: after a Suspense stream starts, `notFound()` intentionally keeps status 200, adds `noindex`, and renders the not-found UI. This is expected behavior, not a regression.
- Requirement mapping: root `AGENTS.md`, `Agent/README.md`, `Agent/INDEX.md`, routed collection/UI/environment docs, error-memory index, and the local `agent-context-foundation` references were read. Agent documentation remains English/ASCII-only. No mobile QA was run, per the repository and user rule; no responsive UI changed.
- Validation evidence:
  - `npm.cmd run validate:conventions` — PASS (`filesScanned=72`).
  - `npm.cmd run lint` — PASS.
  - `npm.cmd run typecheck` — PASS (`next typegen` and `tsc --noEmit`).
  - `npm.cmd test` — PASS (22 files, 108 tests).
  - `npm.cmd run test:coverage` — PASS (100%: 674/674 statements, 652/652 branches, 117/117 functions, 539/539 lines).
  - `npm.cmd run build` — PASS (Next.js 16.4.6; all routes generated).
  - `npm.cmd run demo:validate` — PASS (5 demo jobs, 3 sources).
  - `npm.cmd audit --omit=dev --audit-level=high` — PASS (0 production vulnerabilities).
  - `git diff --check` — PASS; staging directory empty; no tracked secret-like files.
  - `npm.cmd run collect` — PASS: 3 connectors, 63 received, 62 valid, 62 unique, 1 invalid, 0 failures, persistence skipped truthfully because Supabase credentials are absent.
  - `npm.cmd run collect -- --output data/agent-staging/audit-current.json` — PASS; staged payload had 62 jobs, 62 unique URLs, and 3 sources; artifact removed through the repository patch mechanism.
  - `npm.cmd run agent:ingest -- data/demo/jobs.json` — FAIL as intended before read/write because the path is outside `data/agent-staging`.
  - `npm.cmd run apify:usage` — PASS: ledger missing, 0 observed runs, 0 observed cost.
  - HTTP smoke — PASS for `/`, `/jobs`, saved jobs, `/providers`, `/runs`, `/settings`, `/api/health`, and `/api/jobs?q=React`; health reported demo origin and React returned 2 jobs. `/jobs/not-found` rendered the not-found UI with `noindex` under the documented streaming status behavior.
  - Desktop visual/runtime QA — PASS at `1366x768` on production build: no overlap, clipping, stale images, hidden visible text, or console warnings/errors; CompanyMark was absent from the AX tree. Mobile was intentionally skipped.
  - Husky `pre-commit` — PASS during commit `6e0f845`; the hook ran conventions, lint, typecheck, and all 108 tests without bypass flags. `pre-push` is executed on the final push and recorded by the branch/ref verification below.
  - Git delivery — PASS: `git push origin codex/system-audit` ran the full pre-push hook; `git ls-remote origin refs/heads/codex/system-audit` matched `HEAD` after the final push; the worktree is clean and tracks the remote branch.
- Final status: `PARTIAL` only for the unavailable real Supabase transaction/source-run integration. All local collection, validation, staging, persistence-boundary safeguards, logging, route behavior, tests, documentation, hooks, and desktop QA requirements are closed and backed by evidence. No external application, message, account, deployment, or paid Apify execution was performed.

## Development review: active navigation icon chrome correction

### Change identity

- Date: `2026-11-10`
- Commit: `3ecc9bd` (`fix: simplify active navigation icon chrome`).
- Intended outcome: remove the redundant painted background from the active sidebar icon so the parent navigation row remains the only selection surface and harmonizes with the native filter selects.
- User or system problem: the active `Explorar` icon appeared inside a white rounded box, visually competing with the mint active row and the select control grammar.
- Changed scope: one CSS rule in `src/app/globals.css`; no component, route, state, data, or responsive behavior changed.
- Owner module: `Navigation` in `src/components/app-shell.tsx`, with presentation owned by `src/app/globals.css`.
- Inputs and outputs: current route projects `aria-current="page"`; the icon remains decorative; the parent `Link` keeps the same hit target and focus behavior.
- Test case IDs: browser visual/runtime evidence; no unit test added because this is a pure painted-chrome correction with no new executable behavior.

### UI questioning receipt

- Entrypoint: `intensive-ui-questioning/SKILL.md` read completely; compact preflight and complete question router read.
- Active routes: pattern identification, compact controls, navigation/current-route, native select/listbox neighbor, component-island harmony, viewport density/contrast, validation/regressions, shared ownership, and delegated question audit.
- Not active: icon-system migration, visual-style direction, responsive/mobile redesign, floating surfaces, form validation, state-source expansion, and cross-page normalization; none is changed by this local CSS correction.
- Pattern record: user job is destination navigation; selected pattern is existing primary navigation; nearest look-alike is a second selected control surface; decisive difference is that the parent row already owns current-route state.
- Primitive decision: `REUSE`; existing `Navigation` plus `.nav-link-icon`; no new component, library, tooltip, or state owner.
- Compact control decision: navigation text remains visible; persistent child background has no independent semantic job and is removed; the 25x25 interaction geometry remains.
- Render acceptance: at desktop `1366x768`, active `Explorar` has a transparent icon wrapper, a visible mint active row, a visible focus outline when focused, and no overlap/clipping/hidden visible text; selects retain their 1px functional border.
- Scope rule: mobile was intentionally not inspected or changed.

### Reviewer assignment and findings

- Reviewer count: `1` completed source report; additional visual/source reviewers were attempted but did not return a report before the bounded wait and were closed.
- Reviewer A scope: source owner, navigation semantics, select neighbor, hit target, focus, duplication, test choice, and route closure.
- Reviewer A result: source findings `PASS`, route closure `COMPLETE`; the report identified the exact redundant rule and confirmed `REUSE`.
- Review coverage status: `PARTIAL`, because the completed reviewer unexpectedly wrote into the shared checkout despite a read-only brief; the unrelated documentation mutation was reverted and only the source findings were retained. The missing visual-subagent report is not treated as approval.
- Finding R-027: child icon background duplicated parent active state. Disposition: fixed by deleting `.nav-link-active .nav-link-icon` background; evidence is source diff, computed styles, and current desktop capture.
- Finding R-028: delegated read-only reviewer changed files outside scope. Disposition: fixed by restoring `Agent/error-memory/errors/powershell-errors.md` and restoring `.nav-link-icon` geometry; recorded as `AG008`.

### Validation

- `npm.cmd run validate:conventions` — PASS (`filesScanned=72`).
- `npm.cmd run lint` — PASS.
- `npm.cmd run typecheck` — PASS; Next route types generated successfully.
- `npm.cmd test` — PASS (22 files, 108 tests).
- `npm.cmd run test:coverage` — PASS (100%: 674/674 statements, 652/652 branches, 117/117 functions, 539/539 lines).
- `npm.cmd run build` — PASS (Next.js 16.4.6; all routes generated).
- `npm.cmd run demo:validate` — PASS (5 demo jobs, 3 sources).
- `git diff --check` — PASS before documentation append.
- Desktop runtime at `http://127.0.0.1:3001/jobs`, viewport `1366x768` — PASS: computed icon background `rgba(0,0,0,0)`, border `0px`, wrapper `25x25`; active row background `rgb(217,240,233)`; `aria-current="page"`; selects retained `1px solid rgb(217,228,225)`.
- Interaction smoke — PASS: selecting `Jobicy` produced `2 oportunidades`; reset returned to `Todas las fuentes` and `5 oportunidades`; focused `Explorar` remained the current link with a visible `3px` outline.
- Console — PASS: no warning or error entries in the final browser tab.
- Intentionally skipped: mobile QA, because the user and repository rule explicitly exclude it for this non-responsive desktop-only correction.

### Final status

- `PARTIAL`: implementation, automated gates, desktop visual/runtime QA, and source review passed; independent delegated visual review did not complete and is not claimed as approval. No product or runtime blocker remains.

## Development review: durable user-correction memory contract

### Change identity

- Date: `2026-11-10`
- Commit: working tree; delivery commit will be recorded after Husky validation.
- Intended outcome: make every explicit user correction a durable routed agent-memory entry and require active `Agent/` reading at the start of every task.
- User or system problem: the user had to restate that corrections must be remembered in `Agent/` and that the same memory must be reread by default.
- Changed scope: `AGENTS.md`, `Agent/README.md`, `Agent/recommended-codex-customization.md`, `Agent/error-memory/errors/agent-errors.md`.
- Owner module or layer: agent-context-foundation documentation and error-memory routing.
- Side effects: no application source, runtime behavior, data, dependency, or UI behavior changed.
- Test case IDs: documentation and hook validation; no unit test added because no executable behavior changed.

### Existing capability check

- Read `AGENTS.md`, `Agent/README.md`, `Agent/INDEX.md`, `Agent/error-memory/errors/INDEX.md`, the routed agent-error file, `$agent-context-foundation/SKILL.md`, and its structure/error-memory references.
- Reused the existing `Agent/error-memory/errors/agent-errors.md` category and existing first-read/router contract; no new folder, duplicate memory file, or new category was created.
- Decision: `REUSE`; the skill remains the mandatory owner for agent documentation, routing, memory, and Codex customization.
- New reusable record: `AG009` stores the correction's root cause, final fix, and prevention rule in English/ASCII-only memory.

### Findings and disposition

| ID | Severity | Finding | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| R-029 | P1 | Explicit user corrections were not explicitly required to become durable memory and active task-start reading. | Fixed by updating the root contract, entry README, customization text, and AG009 memory entry. | `AGENTS.md`, `Agent/README.md`, `Agent/recommended-codex-customization.md`, `Agent/error-memory/errors/agent-errors.md` |

### Validation

- `$agent-context-foundation/SKILL.md` and required structure/error-memory references — PASS; read before editing.
- Agent-facing documentation ASCII check — PASS for updated Agent files.
- `git diff --check` — PASS.
- Intentionally skipped: UI/runtime QA, demo validation, and coverage because application source and runtime behavior are unchanged. Husky pre-commit and pre-push remain mandatory and will execute the repository gates before delivery.

### Final status

- `PASS` when the commit and push hooks complete successfully; otherwise record the hook failure and keep delivery open.
