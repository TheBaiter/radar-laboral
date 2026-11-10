# Test Case Inventory

## Purpose

This file is the maintained inventory of automated checks for Radar Laboral. Update it when behavior, test scope, hooks, or coverage targets change.

## Current gate

The current coverage gate includes ten stable modules:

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

Current evidence:

- 11 test files passed.
- 31 tests passed.
- Statements: 100% (169/169).
- Branches: 100% (134/134).
- Functions: 100% (32/32).
- Lines: 100% (147/147).
- Last verified: `2026-11-10` in the current working tree; final commit is recorded in the latest review below.
- Commands: `npm run validate:conventions`, `npm test`, `npm run test:coverage`, `npm run lint`, `npm run typecheck`, `npm run demo:validate`.

This is 100% of the current coverage gate, not a claim that every React component, connector network call, Supabase branch, or browser flow is fully covered.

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
