# Test Case Inventory

## Purpose

This file is the maintained inventory of automated checks for Radar Laboral. Update it when behavior, test scope, hooks, or coverage targets change.

## Current gate

The current coverage gate includes fifteen stable modules:

- `src/lib/jobs/normalize.ts`
- `src/lib/conventions.ts`
- `src/lib/logging.ts`
- `src/components/notifications.ts`
- `src/lib/connectors/contracts.ts`
- `src/lib/jobs/batch.ts`
- `src/lib/jobs/collection.ts`
- `src/lib/jobs/collection-command.ts`
- `src/app/api/health/route.ts`
- `src/app/api/jobs/route.ts`
- `src/lib/apify/config.ts`
- `src/lib/apify/usage.ts`
- `src/lib/apify/client.ts`
- `src/lib/connectors/apify.ts`
- `src/lib/connectors/index.ts`

Current evidence:

- 16 test files passed.
- 55 tests passed.
- Statements: 100% (378/378).
- Branches: 100% (332/332).
- Functions: 100% (68/68).
- Lines: 100% (319/319).
- Last verified: `2026-11-10` in the current working tree; final commit is recorded in the latest review below.
- Commands: `npm run validate:conventions`, `npm test`, `npm run test:coverage`, `npm run lint`, `npm run typecheck`, `npm run demo:validate`.

This is 100% of the current coverage gate, not a claim that every React component, public connector network call, Supabase branch, Apify account response, or browser flow is fully covered.

## Covered unit cases

| ID | Area | Case | Test file |
| --- | --- | --- | --- |
| TC-001 | Normalization | Normalize whitespace, HTML, and null values | `src/lib/jobs/normalize.test.ts` - `TC-001 normalizes whitespace, HTML, and null values` |
| TC-002 | URLs | Canonicalize URLs and preserve invalid input safely | `src/lib/jobs/normalize.test.ts` - `TC-002 canonicalizes URLs and safely preserves invalid input` |
| TC-003 | Deduplication | Deduplicate by provider and external identity | `src/lib/jobs/normalize.test.ts` - `TC-003 deduplicates jobs by provider and external identity` |
| TC-004 | Demo snapshot | Load a validated deterministic snapshot | `src/lib/jobs/demo.test.ts` - `TC-004 loads a validated deterministic snapshot` |
| TC-005 | Demo contract | Accept the minimum agent payload and reject an invalid URL | `src/lib/jobs/demo.test.ts` - `TC-005 accepts the minimum agent payload and rejects an invalid URL` |
| TC-006 | Connector contract | Map work modes to safe values | `src/lib/connectors/contracts.test.ts` - `TC-006 maps work modes to safe values` |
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

1. `src/lib/jobs/repository.ts`: Supabase success, fallback, row validation, and missing ID branches using mocked clients.
2. Provider adapters: Remotive, Jobicy, and Remote OK response mapping with mocked `fetch` and no network.
3. `scripts/collect.ts` and `scripts/agent-ingest.ts`: filesystem, structured event, and configured Supabase integration checks without live provider calls.
4. `src/components/local-preferences.ts`: local storage parsing, corrupted values, and save/remove behavior using a browser test environment.
5. Browser-level checks for search, filters, responsive navigation, focus, and data provenance.
6. Compact-control checks for icon-only decisions, accessible names, Tooltips, focus-visible state, hit targets, and justified borders/backgrounds/shadows.
7. Browser-level Tooltip focus/hover/mobile behavior and global error-boundary notification recovery.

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
