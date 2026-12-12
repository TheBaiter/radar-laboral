# Test Case Inventory

## 2026-12-12 - Explicit single-domain context gate

Owner: Radar Laboral development documentation. Expected routing: a client/CLI change opens only development context; a fresh search opens only job-search context; an interview or public URL research skips unrelated procedures; a catalog-only read does not start a new search; a code defect found during research triggers an explicit domain switch. Shared root/Agent entry files are always required. Cross-domain contracts are narrow exceptions, not permission to open both histories. Ordinary search does not execute engineering tests or use test_case.md as a run log. Source knowledge updates use relevant registry validation.

Verification: 12 remote documentation assertions passed for the shared entry, domain exclusions, operation-specific routes, explicit switching, current legacy settings status and error memory; final read-back required; no executable application files changed. Local checkout/hooks, independent subagent and fresh-host activation remain unavailable in this session. Waiver owner: development agent, follow-up #41, expires at the next local development session or 2026-12-19, whichever occurs first. Run existing lint/typecheck/tests and confirm fresh-session routes before treating host behavior as verified. Status PARTIAL.

## 2026-12-12 - Context domain separation and interview workflow

Documentation-only change. Draft remote read-back verified the two domain routers, mandatory private interview, URL tracking, offline tool rules and separation of the pending queues (10 assertions). The original 31 mixed agent cases were recovered as 24 development and 7 job-search cases, with all headings preserved; other engineering category files were retained as identical Git blobs. Development and job-search have independent indexes, pending queues and error cases; legacy paths are compatibility pointers. Existing source JSON and executable paths remain unchanged. Prior interview recovery, private Markdown persistence/read-back, geographic scope, actual visited URLs and local offline script execution are mandatory. Verify both routes in a fresh local agent session with synthetic answers, and run existing local convention/lint/typecheck/test/coverage/build checks. Local checkout unavailable (GitHub DNS resolution failed); independent reviewer and Husky unavailable. No runtime behavior or actual interview verified. Keep #41 open.

## 2026-12-12 - Permanent passive-toolkit scope (documentation checkpoint)

Owner: Radar Laboral (knowledge, offline CLI and local catalog). Reason: prevent repeated internal collector scope drift. Out of scope: external acquisition inside Radar, AI runtime, CV, personal scoring, applications, scheduler and live Apify.

Remote main read-back checks passed for the six updated mission/routing documents: README.md, AGENTS.md, Agent/README.md, Agent/tools/README.md, Agent/core/agent-tool-boundary.md and Agent/core/source-discovery-rules.md. Existing code, dependencies and catalog files were not changed. No runtime success is claimed. Local checkout unavailable (git ls-remote returned Could not resolve host: github.com); remote documentation commits do not execute Husky. Independent subagent unavailable. Status: PARTIAL. Follow-up #41: audit and remove obsolete acquisition entry points, prove offline import/read-back and no network on startup/import, run required convention/lint/typecheck/unit/coverage/build/demo checks and fresh-agent validation.

## Purpose

This file is the maintained inventory of automated checks for Radar Laboral. Update it when behavior, test scope, hooks, or coverage targets change.

## Current gate

The current coverage gate includes twenty-four stable modules:

- `src/lib/jobs/normalize.ts`
- `src/lib/conventions.ts`
- `src/lib/logging.ts`
- `src/components/notifications.ts`
- `src/lib/connectors/contracts.ts`
- `src/lib/jobs/batch.ts`
- `src/lib/jobs/collection.ts`
- `src/lib/jobs/collection-command.ts`
- `src/lib/jobs/collection-service.ts`
- `src/lib/jobs/search-catalog.ts`
- `src/lib/jobs/search-contract.ts`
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

Current evidence before the 2026-11-18 backend checkpoint:

- 24 test files passed.
- 96 tests passed.
- Statements: 100% (591/591).
- Branches: 100% (616/616).
- Functions: 100% (98/98).
- Lines: 100% (463/463).
- Last verified: `2026-11-11` at `c2bb512`; the bounded-reader and CLI follow-ups are included below.
- Commands: `npm run validate:conventions`, `npm test`, `npm run test:coverage`, `npm run lint`, `npm run typecheck`, `npm run build`, `npm run demo:validate`, and `npm run apify:usage`.

This is 100% of the current coverage gate, not a claim that every React component, public connector network call, Supabase branch, Apify account response, or browser flow is fully covered. The checkpoint below supersedes these counts after its final commit.

## Covered unit cases

| ID | Area | Case | Test file |
| --- | --- | --- | --- |
| TC-001 | Normalization | Normalize whitespace, HTML, and null values | `src/lib/jobs/normalize.test.ts` - `TC-001 normalizes whitespace, HTML, and null values` |
| TC-002 | URLs | Canonicalize URLs and preserve invalid input safely | `src/lib/jobs/normalize.test.ts` - `TC-002 canonicalizes URLs and safely preserves invalid input` |
| TC-003 | Deduplication | Deduplicate by provider and external identity | `src/lib/jobs/normalize.test.ts` - `TC-003 deduplicates jobs by provider and external identity` |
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
| TC-252 | Job query contract | Order compact dashboard highlights by fresh observation without mutating the input | `src/lib/jobs/query.test.ts` - `TC-252 orders dashboard highlights by fresh observation and keeps the input immutable` |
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
| TC-071 | Apify config | Reject an Apify base URL outside the trusted HTTPS host | `src/lib/apify/config.test.ts` - `TC-071 rejects an Apify base URL outside the trusted HTTPS host` |
| TC-072 | Collection boundary | Give providers a bounded signal when a collection deadline is configured | `src/lib/jobs/collection.test.ts` - `TC-072 gives providers a bounded signal when a collection deadline is configured` |
| TC-073 | Local preferences | Report a successful browser write | `src/components/local-preferences.test.ts` - `TC-073 reports a successful browser write` |
| TC-074 | Local preferences | Report a storage failure instead of claiming success | `src/components/local-preferences.test.ts` - `TC-074 reports a storage failure instead of claiming success` |
| TC-075 | Local preferences | Reject an invalid settings payload before touching storage | `src/components/local-preferences.test.ts` - `TC-075 rejects an invalid settings payload before touching storage` |
| TC-076 | Apify usage ledger | Recover a stale lock using its recorded timestamp | `src/lib/apify/usage.test.ts` - `TC-076 recovers a stale lock using its recorded timestamp` |
| TC-077 | Local preferences | Ignore unrelated and apply same-key storage events | `src/components/local-preferences.test.ts` - `TC-077 ignores unrelated storage events and applies same-key changes` |
| TC-078 | Local preferences | Reset saved and settings snapshots after localStorage.clear | `src/components/local-preferences.test.ts` - `TC-078 resets saved and settings snapshots after localStorage.clear` |
| TC-079 | Notifications | Reapply the approved toast layout after the provider injects its stylesheet | `src/components/notifications.test.ts` - `TC-079 appends the approved toast layout after the provider stylesheet` |
| TC-080 | UI conventions | Reject demo, account, or session copy from rendered UI | `src/lib/conventions.test.ts` - `TC-080 rejects demo, account, or session copy from rendered UI` |
| TC-081 | UI conventions | Allow external provider billing context without treating it as a local account | `src/lib/conventions.test.ts` - `TC-081 allows external provider billing context` |
| TC-102 | Collection CLI | Parse technical source, method, keyword, location, and work-mode lists | `src/lib/jobs/collection-command.test.ts` - `TC-102 parses source and mechanism lists into the shared search contract` |
| TC-103 | Collection CLI | Reject unknown sources, methods, and empty list values before provider calls | `src/lib/jobs/collection-command.test.ts` - `TC-103 rejects unknown sources or mechanisms before any provider call` |
| TC-104 | Search contract | Apply versioned technical defaults without personal fields | `src/lib/jobs/search-contract.test.ts` - `TC-104 applies safe technical defaults without personal fields` |
| TC-105 | Search contract | Validate source, method, provider options, and unknown keys | `src/lib/jobs/search-contract.test.ts` - `TC-105 validates source, mechanism, provider options, and unknown keys` |
| TC-106 | Collection service | Select one enabled source through the shared planner | `src/lib/jobs/collection-service.test.ts` - `TC-106 selects one enabled source without changing the connector algorithm` |
| TC-107 | Collection service | Report unavailable sources and frozen mechanisms | `src/lib/jobs/collection-service.test.ts` - `TC-107 reports unavailable LinkedIn and unimplemented mechanisms` |
| TC-108 | Collection service | Preserve unsupported filters and block runs with no connector | `src/lib/jobs/collection-service.test.ts` - `TC-108 keeps unsupported filters visible and runs no providers when none are selected` |
| TC-109 | Connector factory | Expose source, transport, and provider metadata | `src/lib/connectors/index.test.ts` - `TC-109 exposes source, transport, and provider metadata for the shared planner` |
| TC-110 | Collection service | Pass every technical filter through the shared execution context | `src/lib/jobs/collection-service.test.ts` - `TC-110 passes every technical filter through the shared execution context` |
| TC-111 | Collection CLI | Forward extended environment configuration when flags are absent | `src/lib/jobs/collection-command.test.ts` - `TC-111 forwards extended environment configuration when flags are absent` |
| TC-112 | Collection boundary | Reject a normalized job whose source conflicts with connector provenance | `src/lib/jobs/collection.test.ts` - `TC-112 rejects a normalized job whose source conflicts with connector provenance` |
| TC-113 | Collection service | Support connector fixtures that use the legacy ID as source identity | `src/lib/jobs/collection-service.test.ts` - `TC-113 supports a connector fixture without explicit source metadata` |
| TC-114 | Supabase run receipt | Snapshot requested criteria and effective execution metadata | `src/lib/supabase/admin.test.ts` - `TC-114 records requested criteria and effective source execution metadata` |
| TC-115 | Search source catalog | Keep five native sources enabled and LinkedIn unavailable | `src/lib/jobs/search-catalog.test.ts` - `TC-115 keeps native sources enabled and LinkedIn explicitly unavailable` |
| TC-116 | Collection CLI | Reconstruct npm-forwarded lists and reject conflicting source mode | `src/lib/jobs/collection-command.test.ts` - `TC-116 reconstructs npm-forwarded lists and rejects conflicting source mode` |
| TC-117 | Collection service | Do not execute an injected connector for an unavailable source | `src/lib/jobs/collection-service.test.ts` - `TC-117 does not execute an injected connector for an unavailable source` |
| TC-118 | Collection service | Block a selected source with an unsupported filter before provider calls | `src/lib/jobs/collection-service.test.ts` - `TC-118 blocks a connector when a requested filter has no validated implementation` |
| TC-119 | Collection service | Distinguish exact remote-only filters from partial provider filters | `src/lib/jobs/collection-service.test.ts` - `TC-119 exposes validated provider filters instead of treating every source as equivalent` |
| TC-120 | Collection service | Keep all-enabled filter omissions explicit and partial | `src/lib/jobs/collection-service.test.ts` - `TC-120 keeps all-enabled runs explicit when sources cannot apply a filter` |
| TC-121 | Search contract | Reject selected-source criteria before inspecting connectors | `src/lib/jobs/collection-service.test.ts` - `TC-121 rejects incomplete selected-source input before inspecting connectors` |
| TC-122 | Collection service | Preserve legacy connector source identity fallback in filter diagnostics | `src/lib/jobs/collection-service.test.ts` - `TC-122 handles connector fixtures that use their id as source identity` |
| TC-123 | Manual runner | Require explicit Supabase mode and admin configuration | `src/lib/jobs/manual-runner.test.ts` - `TC-123 requires explicit Supabase mode and admin configuration` |
| TC-124 | Manual runner | Refuse collection when Supabase is unavailable | `src/lib/jobs/manual-runner.test.ts` - `TC-124 refuses to collect when Supabase is unavailable` |
| TC-125 | Manual runner | Block unsupported criteria before persistence | `src/lib/jobs/manual-runner.test.ts` - `TC-125 blocks unsupported criteria before persistence` |
| TC-126 | Manual runner | Persist results and run receipts after completion | `src/lib/jobs/manual-runner.test.ts` - `TC-126 persists results and run receipts only after a completed collection` |
| TC-127 | Manual runner | Reject duplicate active criteria | `src/lib/jobs/manual-runner.test.ts` - `TC-127 refuses a duplicate criteria key while the first run is active` |
| TC-128 | Manual runner | Canonicalize list order for duplicate detection | `src/lib/jobs/manual-runner.test.ts` - `TC-128 treats equivalent list ordering as the same active run` |
| TC-129 | Manual runner | Reject invalid criteria before persistence | `src/lib/jobs/manual-runner.test.ts` - `TC-129 rejects invalid criteria before the persistence boundary` |
| TC-130 | Manual runner | Keep demo mode unavailable without an override | `src/lib/jobs/manual-runner.test.ts` - `TC-130 treats demo mode as unavailable without an injected persistence override` |
| TC-131 | Manual runner | Use catalog persistence owners when dependencies are not injected | `src/lib/jobs/manual-runner.test.ts` - `TC-131 uses the catalog persistence owners when test dependencies do not override them` |
| TC-132 | Collection route | Reject cross-origin requests | `src/app/api/collections/run/route.test.ts` - `TC-132 rejects cross-origin requests before parsing or running` |
| TC-133 | Collection route | Reject malformed JSON | `src/app/api/collections/run/route.test.ts` - `TC-133 rejects malformed JSON before the collection boundary` |
| TC-134 | Collection route | Reject non-object JSON | `src/app/api/collections/run/route.test.ts` - `TC-134 rejects a non-object JSON body` |
| TC-135 | Collection route | Reject invalid search criteria | `src/app/api/collections/run/route.test.ts` - `TC-135 rejects an invalid search contract before provider or persistence work` |
| TC-136 | Collection route | Report unavailable Supabase without collection | `src/app/api/collections/run/route.test.ts` - `TC-136 reports missing Supabase without running a disposable collection` |
| TC-137 | Collection route | Map duplicate runs to conflict | `src/app/api/collections/run/route.test.ts` - `TC-137 maps a duplicate run to conflict` |
| TC-138 | Collection route | Explain blocked technical filters for users | `src/app/api/collections/run/route.test.ts` - `TC-138 explains blocked technical filters` |
| TC-139 | Collection route | Explain blocked source-method plans | `src/app/api/collections/run/route.test.ts` - `TC-139 explains a blocked source-method plan without filter details` |
| TC-140 | Collection route | Preserve an unexpected blocked filter name | `src/app/api/collections/run/route.test.ts` - `TC-140 preserves an unexpected blocked filter name without leaking a blank message` |
| TC-141 | Collection route | Return completed catalog summaries | `src/app/api/collections/run/route.test.ts` - `TC-141 returns the completed catalog summary` |
| TC-142 | Collection route | Hide unexpected runner details behind a stable failure | `src/app/api/collections/run/route.test.ts` - `TC-142 hides unexpected runner errors behind a technical failure response` |
| TC-143 | Settings contract | Normalize technical lists without identity data | `src/components/settings-form-contract.test.ts` - `TC-143 normalizes comma-separated technical values without identity data` |
| TC-144 | Settings contract | Keep all-enabled criteria free of source lists | `src/components/settings-form-contract.test.ts` - `TC-144 keeps all-enabled criteria free of an implicit source list` |
| TC-145 | Settings contract | Include sources only for explicit selected mode | `src/components/settings-form-contract.test.ts` - `TC-145 includes sources only when the user explicitly chooses selected mode` |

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

## Additional test cases authored after first GitHub review

- TC-088: `assertReviewedJobs` refuses an unreviewed job in the agent ingestion path.
- TC-089: static `schema.org/JobPosting` parser extracts a posting with location, salary, and provenance.
- TC-090: parser ignores malformed JSON and duplicate/missing-company entries.
- TC-091: URL allowlist rejects unapproved HTTP/IP/credentials targets.
- TC-105: static `schema.org/JobPosting` parser accepts array organizations, multiple applicant locations, and scalar salaries.
- TC-106: manual JobPosting HTML reader bounds streamed response bytes before collecting the body.
- New manual integration probe: `npm run verify:supabase` (requires local Docker/Supabase; creates and removes only its own synthetic entries).
- Historical GitHub-only note: these additions had not been executed in that remote session. The next section supersedes that status with the local Windows validation evidence; no Apify usage occurred.

## 2026-11-10 - On-demand agent and persistence hardening (GitHub-only)

This is the earlier remote-review snapshot. Its pending-validation statements are superseded by the local validation section below; the Docker/Supabase and authorized-corporate-page limitations remain current.

- Scope: fixes malformed batch fallback, introduces optional evidence-based agent evaluations, preserves multi-provider URL provenance in the Supabase writer, adds a nullable evaluation JSONB migration, loads Next environment for standalone scripts, adds official Get on Board and Himalayas adapters, manual query/limit flags, clear pending score UI, and strict real-only agent ingestion.
- New test source cases authored: TC-082 (invalid versioned envelope), TC-083/084 (Himalayas), TC-085 (Get on Board), TC-086 (manual search flags), TC-087 (evaluation schema). Existing tests for changed modules are not newly executed.
- Environment: the repository was read and edited through an authenticated GitHub connector. The current container cannot resolve github.com or access the private source checkout and does not have the project node_modules. The user's Windows checkout, Docker/Supabase, and localhost are not accessible here.
- Validation actually performed: GitHub write responses, file content re-fetches, SHA-grounded patches, static code review, and official documentation lookup for the two new public APIs. No Apify Actor call was made.
- Not executed: `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:coverage`, `npm run build`, `npm run demo:validate`, `supabase start`, `supabase db reset`, real provider HTTP integration, real Supabase persistence, and browser smoke/visual QA. None are claimed to have passed.
- Outstanding: verify new providers' actual response shape; validate SQL migration, multi-source upsert, source attribution, demo/real distinction and Next.js UI at desktop/mobile; run unit/integration regression suite. The Supabase write is sequential and not an atomic transaction; concurrent writers require a future SQL RPC or transaction boundary.
- Review status: **PARTIAL**. Mandatory read-only subagent review could not be performed because no subagent runner is connected to this GitHub-only session. Keep relevant issues open until local end-to-end evidence is recorded.

## 2026-11-10 - Local validation, public providers, and persistence wiring

### Change identity

- Commit: `cd858d0` (working tree intentionally uncommitted; changes are on `main` only)
- Intended outcome: continue the under-demand flow from authorized criteria to public collection, contextual evaluation, optional Supabase persistence, and truthful Next.js presentation without Apify, cron, accounts, or automatic applications.
- User or system problem: the GitHub-applied implementation had not yet been tested in the local checkout; provider response drift, npm flag forwarding, pending scores, and browser-only preferences could make the UI or evidence misleading.
- Changed scope: provider adapters and limits, collection command parsing, search-profile contracts, Supabase repository/writer and migrations, saved-job and profile routes, source-run history, evaluation presentation, provider status, verification script exit behavior, routed Agent error memory, and tests.
- Owner modules: `src/lib/connectors`, `src/lib/jobs`, `src/lib/supabase`, `src/app/api`, `src/components`, `scripts`, and the routed Agent documentation.
- Test case IDs: `TC-082` through `TC-104`, plus the existing connector, repository, batch, query, UI, and convention cases.

### Existing capability and reuse check

- Reused the existing `JobConnector`, Zod normalizer, `collectJobs`, `DataOriginNotice`, `AppShell`, `PageFrame`, Radix Tooltip wrapper, notification owner, repository origin contract, and demo snapshot.
- Added no second collection pipeline, tooltip library, toast system, account/session surface, scheduler, GitHub Action, or Apify call.
- Reuse decisions: `REUSE` for shared UI/data owners; `WRAP` for server-backed preferences and saved-job persistence; `CUSTOM` only for the missing search-profile mapping, source-run recording, public payload adaptations, and API boundaries.
- Result presentation remains cards because the local snapshot is small; a table is deferred until density, bulk actions, stable columns, or pagination become real requirements.

### Reviewer assignment and disposition

- Reviewer count: `2` requested and received before the final changes.
- Reviewer A: Einstein audited architecture, data flow, contracts, failures, gaps, simplification, readability, and test coverage.
- Reviewer B: Wegener audited product intent, language, hierarchy, redundancy, UI/UX clarity, provider status, and responsive risks.
- Both reports explicitly checked for already-existing/repetitive functionality and identified gaps in persistence, provider shape handling, score semantics, UI truthfulness, and runtime evidence. Their recommendations were applied where in scope.
- No post-change read-only re-review was available after the final source edits; this is reduced coverage, not approval.

### Findings and disposition

| ID | Severity | Finding | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| R-032 | P1 | `npm_config_*` boolean placeholders could hide `--query` and `--limit` values under npm 11. | fixed | `src/lib/jobs/collection-command.ts`, `TC-086`, `npm run collect -- --query Backend --limit 3` |
| R-033 | P1 | Get on Board returned nested company data and numeric Unix timestamps; valid live jobs were silently dropped. | fixed | `src/lib/connectors/getonbrd.ts`, `TC-085`, `TC-098`, live run with 25 normalized records |
| R-034 | P1 | Real jobs without evaluation could be sorted or rendered as a fictitious zero score. | fixed | `src/lib/jobs/query.ts`, `src/app/jobs/[id]/page.tsx`, `TC-090`, fresh detail smoke |
| R-035 | P1 | Supabase-backed preferences, saved jobs, source-run history, and paginated job reads were not connected to the UI contract. | fixed in code; live DB verification pending | `src/app/api/search-profile`, `src/app/api/saved-jobs`, `src/lib/jobs/repository.ts`, migrations `0003`/`0004`, `TC-091`/`TC-092`/`TC-100`/`TC-101`-`TC-104` |
| R-036 | P1 | `verify:supabase` logged a missing environment but PowerShell/npm reported success. | fixed in script; Windows shell behavior documented | `scripts/verify-supabase.ts`, `package.json`, `cmd.exe /d /c "npm run verify:supabase"` returned exit 1; `NPM005` |
| R-037 | P2 | Provider cards claimed readiness before any execution had been observed. | fixed | `src/app/providers/page.tsx`, fresh `/providers` smoke, provider status copy |
| R-038 | P2 | Exact viewport measurements were unavailable in the final CUA surface. | deferred honestly | `Agent/ui-plan.md` evidence-supersession note; no exact latest-size claim |

### Validation evidence

- Initial repository update: `git pull --ff-only origin main` fast-forwarded `main` from `c958a7c` to `cd858d0`; no branch, PR, or GitHub Action was created.
- Installation: `npm ci` passed. npm reported deprecation/audit warnings; production audit was previously checked clean and development-only moderate advisories remain documented.
- Automated gates, rerun sequentially after the final source change: `npm run validate:conventions` passed (`84` files); `npm run lint` passed; `npm run typecheck` passed; `npm test` passed (`26` files, `106` tests); `npm run test:coverage` passed (`100%`, `635/635` statements, `666/666` branches, `108/108` functions, `498/498` lines across `22` modules); `npm run build` passed on Next `16.4.6`; `npm run demo:validate` passed (`5` jobs, `3` sources); `npm audit --omit=dev --audit-level=high` passed with `0` vulnerabilities; `git diff --check` passed.
- Manual CLI: `npm run collect -- --query Backend --limit 3` received and normalized `15` records with `0` failures. The full live staging probe normalized `113` records: Get on Board `25`, Himalayas `25`, Jobicy `25`, Remote OK `25`, Remotive `13`; `invalid=0`, `duplicates=0`. The staging artifacts were inspected and removed.
- Public-provider terms/attribution were checked against official documentation for Remotive, Remote OK, Himalayas, Get on Board, and Jobicy. Original application/public links and source labels are retained by the adapters. No Apify Actor was called; `npm run apify:usage` reported `ledgerStatus=missing`, `runCount=0`, and zero observed cost.
- Supabase/Docker: `docker version` could reach the client but not `dockerDesktopLinuxEngine`; no local Supabase CLI/database was available. `cmd.exe /d /c "npm run verify:supabase"` correctly returned exit 1 with `Configure la instancia Supabase local...`. No persistence, deduplication query, migration reset, or Next.js read from a real PostgreSQL instance is claimed.
- Manual JSON-LD: parser fixtures and URL allowlist tests passed (`TC-089`-`TC-091`); no corporate page was fetched because no authorized corporate target was supplied. Puppeteer was not added.
- Browser smoke: fresh local routes `/`, `/jobs`, `/jobs/fixture-2`, `/settings`, `/providers`, and `/runs` returned `200`; search `React` returned `2`, reset restored `5`, save/unsave and saved view worked, and pending evaluations showed no compatibility percentage. No visible overlap or browser/server error was observed in the available capture. Exact measured `1366x768` and mobile viewport evidence for this latest source state remains pending as recorded in `Agent/ui-plan.md`.
- Apify, scheduled collection, automatic applications, employer contact, CV publication, and GitHub Actions were not executed or added.

### Known gaps and issue status

- Issues `#1` through `#11` were updated with the executed commands, fixes, live-provider counts, and limitations. The out-of-scope issue records were subsequently removed at the user's request; their responsibility boundary is retained in `AGENTS.md` and the epic. This historical checkpoint predates the final local Supabase, authorized-page, and desktop evidence below.
- The implementation is `PARTIAL`: local code, contracts, provider adapters, demo mode, and browser wiring are validated; real Supabase persistence and exact final-viewport QA remain environment-dependent pending work.

### Final status

`PARTIAL` - required checks available in this workspace passed, but the missing Docker/Supabase environment prevents claiming the full requested real persistence flow.

## 2026-11-10 - Scope reconciliation with issues #1 and #15

### Change identity

- Intended outcome: make Radar Laboral only a manual offer catalog owned by Radar Laboral: collect, validate, normalize, deduplicate, store, and show offers.
- Supersedes the earlier section above wherever it describes CV context, personal evaluation, match percentages, agent-reviewed ingestion, or profiles. Those are legacy history, not current product behavior.
- Owner: Radar Laboral. No CV, Gmail, Drive, personal scoring, application sending/tracking, ChatGPT bridge, scheduler, or Apify execution was added.

### Findings and disposition

- Removed active search-profile API and client persistence; kept no personal profile flow in settings.
- Removed score/evaluation fields from the active Job model, repository projection, sort order, dashboard, explorer, detail, and history UI. Legacy database columns remain nullable and documented for data safety.
- Kept `saved_jobs` only as a simple saved-offer marker; it does not represent an application.
- Changed manual `collect` and the static JSON-LD importer to produce catalog batches and persist directly to Supabase when configured.
- Renamed the active compatibility command to `legacy:ingest`; old `agent-input`/`agent-processed` envelopes remain readable but are never required for persistence.
- Froze Apify in the connector factory: even `APIFY_RUN_MODE=live` returns only the five public connectors and records a blocked diagnostic.
- Updated README, AGENTS, Agent routing docs, UI plan, and issue-aligned terminology.

### Validation actually executed

- `npm ci` — PASS before this scope revision.
- `npm run validate:conventions` — PASS after narrowing the forbidden-copy rule to truly active identity/status copy.
- `npm run lint` — PASS.
- `npm run typecheck` — PASS through Next.js type generation and `tsc --noEmit`.
- `npm test` — PASS, 24 files / 94 tests.
- `npm run test:coverage` — PASS, 100%: 591/591 statements, 616/616 branches, 98/98 functions, 463/463 lines across 21 files.
- `npm run build` — PASS, Next.js 16.4.6; current route tree contains no search-profile route.
- `npm run demo:validate` — pending rerun after final commit; no demo snapshot mutation was made.
- `npx supabase db reset --yes` — PASS; migrations 0001 through 0005 applied to local PostgreSQL. The CLI reported no seed file, with exit code 0.
- `node --import tsx scripts/verify-supabase.ts` — PASS: one canonical job, two source links, and `readOrigin=supabase`; synthetic records were removed.
- Two manual `npm run collect -- --query Backend --limit 3` executions — PASS each: 15 received, 15 valid, 15 unique, 0 invalid, 0 duplicate, 0 failed, 15 persisted.
- Direct SQL read — PASS: `jobs=15`, `canonical_urls=15`, `match_score_null=15`, `evaluation_null=15`, `job_sources=15`, `source_runs=10`, `sources=5`.
- Next.js smoke — PASS: `/api/health` returned `dataOrigin=supabase`; `/api/jobs?q=Backend` returned 6 catalog jobs with `origin=supabase`; home, detail, and runs returned 200 with no active score/evaluation/Apify copy.
- Visual QA — source/runtime review and screenshots were exercised in the in-app browser; exact measured 1366x768 and 390x844 overrides remain `PENDING` because this CUA surface did not expose a measured viewport control. Do not reuse older exact-size evidence for this scope.

### Review status

- Mandatory read-only post-change architecture/test and product/UI reviews remain to be recorded before delivery. A missing report is `PARTIAL`, not approval.
- Current delivery status: `PARTIAL` until the final read-only review, fresh exact viewport evidence, final demo validation, and issue comments are complete.

## 2026-11-10 - Main branch reconciliation and final scope review

### Change identity

- Commit: `190576b` (`merge: integrate latest scope guidance from origin/main`), pushed to `main`.
- Intended outcome: integrate the user's latest scope guidance from `origin/main` without reintroducing the obsolete agent-review or personal-evaluation workflow.
- Owner: Radar Laboral. Reason: the merge updates the catalog responsibility gate and keeps collection, persistence, and display boundaries explicit.
- Out-of-scope check: no CV, Gmail/Drive, personal scoring, application flow, recurring scheduler, GitHub Actions, or Apify use.

### Existing capability and merge disposition

- The remote update contained documentation-only scope corrections in `AGENTS.md`, `Agent/`, and `README.md`.
- Conflicted documents were resolved into one catalog-only contract, preserving the current direct `collect -> Supabase -> Next.js` path, legacy data-safety notes, and the Next.js agent rules block.
- The unauthorized `codex/system-audit` history was integrated with an explicit ours merge (`64b1a04`) because its implementation line contradicted the updated scope; its local and remote branch refs were deleted. No branch or pull request was created.

### Reviewer assignment and disposition

- Reviewer count: `1` requested for the final post-merge read-only audit of scope, data flow, and active forbidden paths.
- Reviewer report: not received. The subagent remained running beyond two bounded waits and was shut down without a report. Earlier Einstein/Wegener reports were pre-reconciliation and are not counted as approval.
- Status: `PARTIAL` for reduced review coverage, not an approval.

### Findings and disposition

| ID | Severity | Finding | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| R-039 | P1 | Remote scope documentation conflicted with the already-reconciled catalog-only docs. | fixed | Resolved files in merge commit `190576b`; `rg` found no conflict markers; pre-commit passed. |
| R-040 | P2 | Final independent post-merge subagent report was unavailable. | deferred honestly | `test_case.md`; reviewer request and bounded waits; no approval claimed. |
| R-041 | P2 | Exact measured 1366x768 and mobile viewport evidence remains unavailable in the CUA surface. | deferred honestly | `Agent/ui-plan.md`; prior route smoke and screenshot evidence only. |

### Validation evidence

- `git status --short --branch` — PASS: clean `main`, aligned with `origin/main` after push.
- `git ls-remote origin refs/heads/main refs/heads/codex/system-audit` — PASS: only `refs/heads/main` returned; extra branch absent.
- `npm run validate:conventions` — PASS (`80` files).
- `npm run lint` — PASS.
- `npm run typecheck` — PASS.
- `npm test` — PASS (`24` files, `94` tests).
- `npm run test:coverage` — PASS (`100%`: `591/591` statements, `616/616` branches, `98/98` functions, `463/463` lines across `21` files).
- `npm run build` — PASS on Next.js `16.4.6`.
- `npm run demo:validate` — PASS (`5` jobs, `3` sources).
- The earlier local evidence remains valid for the unchanged source path: Supabase reset and `verify:supabase` passed, two real manual collect runs persisted `15` records each, SQL readback showed deduplication/provenance and null legacy evaluation columns, and Next.js read from `origin=supabase`.
- No Apify Actor, application, employer contact, cron, or GitHub Action was executed or added.

### Final status

`PARTIAL` — main is pushed and the requested branch cleanup is complete, but exact viewport measurements and a fresh post-merge subagent report remain unavailable. The real Supabase and provider evidence is recorded only where commands actually passed.

## 2026-11-10 - Final validation rerun and error-memory update

### Change identity

- Owner: Radar Laboral. Reason: validate the manual public-offer catalog end to end and close the remaining issue work with observed evidence.
- Out-of-scope check: no CV, Gmail/Drive, personal scoring, applications, scheduler, GitHub Actions, or Apify Actor execution.
- Documentation changes only in this round: error memory, `Agent/ui-plan.md`, and this test record. No product source or UI behavior was changed.

### Validation evidence

- `npm ci` — PASS; npm reported seven moderate development-chain advisories and deprecation/install-script warnings. No production secret was written.
- `npm run validate:conventions` — PASS (`80` files).
- `cmd.exe /d /c "npm run lint"` — PASS.
- `cmd.exe /d /c "npm run typecheck"` — PASS.
- `npm test` — PASS (`24` files, `94` tests).
- `npm run test:coverage` — PASS (`100%`: `591/591` statements, `616/616` branches, `98/98` functions, `463/463` lines across `21` files).
- `npm run build` — PASS on Next.js `16.4.6`.
- `npm run demo:validate` — PASS (`5` jobs, `3` sources).
- `npm audit --omit=dev --audit-level=high` — PASS (`0` production vulnerabilities).
- Targeted contracts — PASS: 4 test files, 14 tests for connector factory/Apify freeze, JSON-LD allowlist/parser, and batch contracts.
- Supabase/Docker — PASS: Docker `29.7.2`, Supabase CLI `3.1.0`, `db reset` applied migrations `0001` through `0005`, and `verify:supabase` reported `jobs=1`, `sourceLinks=2`, `readOrigin=supabase`.
- Real manual persistence — PASS: two `collect --query Backend --limit 3` executions each reported `connectors=5`, `received=15`, `valid=15`, `unique=15`, `failed=0`, `persisted=15`. SQL readback reported `jobs=15`, `canonical_urls=15`, legacy score/evaluation NULL for 15, `job_sources=15`, `source_runs=10`, and `sources=5`.
- Full provider staging — PASS without persistence: `113` normalized offers, Get on Board `25`, Himalayas `25`, Jobicy `25`, Remote OK `25`, Remotive `13`; `invalid=0`, `duplicates=0`, no missing original URLs or source attribution. The staging file was inspected and removed.
- Apify — PASS for the restriction: `npm run apify:usage` reported `runCount=0`, `totalUsd=0`, and `ledgerStatus=missing`; no Actor or credit was consumed.
- Next.js smoke — PASS: all main routes returned `200`, health origin was Supabase, jobs response origin was Supabase, and rendered HTML contained no active score/evaluation/application copy.
- JSON-LD — parser and allowlist tests PASS; real corporate-page fetch remains intentionally pending because no authorized corporate domain was supplied.
- Visual QA — route smoke and prior screenshots remain bounded evidence. The fresh CUA attempt timed out/closed its transport; exact measured `1366x768` and mobile claims remain `PENDING`, recorded in `Agent/ui-plan.md` and `RUNTIME006`.

### Errors committed to memory

- PS003: used Bash brace expansion in PowerShell; fixed by explicit paths and shell-compatible quoting.
- PS002: reused the reserved case-insensitive `$HOME` name as `$home` while collecting HTML; fixed with task-specific names such as `$homeHtml` and `$detailHtml`.
- PS004: npm 11 forwarded `--hostname` as a Next project path; fixed by using the plain dev command/direct framework invocation.
- NPM006: `tsx` returned `spawn UNKNOWN` during process churn; fixed by stopping the dev server/browser, cleaning generated state, and rerunning from a clean process state.
- GIT005: ignored staging output survived `git clean -f`; fixed with exact `git clean -fX` and a path existence check.
- RUNTIME006: in-app browser navigation/transport failed; no visual PASS was claimed.
- AG010: the GitHub issue-comments lookup used `repository_full_name` instead of that tool's `repo_full_name`; retried with the exact schema and recorded the connector-specific key difference in `Agent/error-memory/errors/agent-errors.md`.
- RUNTIME007: the first CUA completion summary exceeded the tool's 80-character limit; resent it in the required compact form and kept the detailed limitation in the routed QA records.

### Issue closure disposition

- Issues `#4`, `#5`, `#7`, and `#9` were closed as completed after their acceptance evidence was rechecked.
- Issues `#1`, `#2`, `#3`, `#8`, `#10`, `#11`, and `#15` were closed at the user's request after final evidence comments. Their viewport, authorized-domain, concurrency, and review limitations remain explicitly documented; closure does not claim those unexecuted checks passed. Issues `#4`, `#5`, `#7`, and `#9` were also closed as completed. The out-of-scope issue records were later deleted at the user's request; their boundary is documented in the canonical scope files. Apify is the only intentionally unavailable credential-dependent path.

### Final status

`PARTIAL` at that validation checkpoint — all available non-Apify paths then executed were documented; no false success was claimed for the missing authorized JSON-LD target, exact visual viewport capture, or concurrency-specific transaction proof. The concurrency gap is superseded by the verification below.

## 2026-11-10 - Documentation consistency and reviewer recheck

- `git pull --no-rebase origin main` — PASS: `Already up to date` before the recheck.
- Documentation audit — FIXED: `Agent/ui-plan.md` now labels the old exact-viewport table and visual captures as historical/superseded; the current scope-reconciliation section remains the authoritative `PENDING` status.
- Read-only reviewer recheck — `PARTIAL`: one independent reviewer was requested with disjoint scope for current catalog boundaries, data flow, forbidden paths, and documentation contradictions. Two bounded waits returned no report; the agent was closed without treating the missing report as approval. This follows the existing `AG001` review-capacity/error-memory rule.
- No source, route, schema, dependency, or runtime behavior changed in this recheck. The existing automated and integration evidence remains valid for the unchanged source path; the documentation-only commit still runs the required hooks before publication.

### Review record

- Owner: Radar Laboral.
- Reason: keep the current catalog validation record from presenting superseded visual captures as current acceptance evidence.
- Out-of-scope check: no CV, Gmail/Drive, personal scoring, applications, recurring scheduler, GitHub Actions, or Apify use.
- Existing capability check: reused the existing `Agent/ui-plan.md` evidence and scope-reconciliation sections; no new UI or validation owner was added.
- Findings: R-042 (P2) stale visual section could be misread as current evidence — fixed by explicit historical/superseded labeling; R-043 (P2) fresh independent reviewer report unavailable — deferred honestly and not counted as approval.
- Validation: `git diff --check` PASS; full pre-commit/pre-push hooks run for the documentation commit.
- Final status: `PARTIAL` because exact measured viewport evidence, an authorized corporate JSON-LD target, concurrency-specific proof, and a fresh reviewer report remain unavailable.

## 2026-11-10 - Concurrent persistence regression and correction

- Commit: `f939d8e` (`fix: reconcile concurrent Supabase persistence`), pushed to `main`.
- Initial real probe — FAIL: two simultaneous `persistJobs` calls for the same normalized offer produced one job and one link, but one call rejected with PostgreSQL `23505` on `jobs_source_external_id_key`.
- Root cause — the persistence path used a select-then-insert sequence and did not reconcile a unique-constraint winner inserted by another manual run.
- Correction — `src/lib/supabase/admin.ts` now rereads source/external identity and canonical URL after a `23505`, reconciles the winning row, preserves same-origin refreshes and cross-source provenance, and still throws identity conflicts or non-unique database errors.
- Regression verification — `npm run verify:supabase` PASS with `jobs=1`, `sourceLinks=2`, `concurrentJobs=1`, `concurrentSourceLinks=1`, and `readOrigin=supabase`; the synthetic rows were removed.
- Post-fix real collections — PASS: two `npm run collect -- --query Backend --limit 3` executions each reported 5 connectors, 15 received, 15 valid, 15 unique, 0 invalid, 0 duplicate, 0 failed, and 15 persisted. SQL readback reported `jobs=20`, `canonical_urls=20`, `job_sources=20`, and 20 non-empty attributed `source_url` values; synthetic verification rows and saved-job smoke data were removed.
- Next.js smoke after the fix — PASS: main routes returned 200, `/api/health` and `/api/jobs` reported `supabase`, and a real saved-job PUT/GET/clear cycle returned 200 / found / cleared. Rendered home, detail, and runs contained no active score, personal-evaluation, compatibility, or application-action copy.
- Scope — no RPC, worker, scheduler, Apify, CV, personal scoring, or application flow was added. The code remains sequential within a batch; a database RPC is still required before high-volume multi-worker ingestion.
- Error memory — recorded as `SUPABASE001` in `Agent/error-memory/errors/supabase-errors.md`.
- Review status — the requested read-only persistence architecture review returned `PARTIAL` with conditions, not approval. It identified the `job_sources` race/orphan risk; the implementation was strengthened with a non-overwriting insert/reconciliation path and the integration verifier was expanded. The earlier documentation-only reviewer still did not return and remains covered by `AG001`/`AG011`.

### Updated final status

`PARTIAL` — the concurrent manual persistence regression is fixed and verified. Exact measured visual viewports and an authorized corporate JSON-LD target remain unavailable; the documentation-only reviewer report is still missing, while the persistence reviewer returned a conditional `PARTIAL` report. Apify remains intentionally unexecuted.

## 2026-11-10 - Desktop-only visual scope clarification

- Product decision: the supported presentation target is the desktop dashboard at `1366x768`.
- Mobile and responsive implementation/QA are blocked and are not acceptance requirements for this delivery. Existing responsive rules are historical compatibility code; no new mobile behavior should be added without explicit scope reopening.
- The visual pending item is therefore only measured desktop `1366x768`; the previous mobile viewport item is superseded and must not be counted as a failure.
- Browser clarification: the available Codex browser surface is not automatically the user's personal browser and did not expose a measured viewport override in the prior capture. No exact desktop size is claimed until a controllable measured surface is available.

## 2026-11-11 - Fresh real-source, Supabase, and desktop validation

### Change identity

- Owner: Radar Laboral. Reason: validate public offer collection, persistence, and catalog presentation against the updated issue contract.
- Out-of-scope check: no CV, Gmail/Drive, personal scoring, applications, recurring scheduler, GitHub Actions, or Apify Actor execution.
- The initial validation below established the baseline; source fixes were then applied for common JSON-LD variants and bounded HTML reads. Final targeted tests and the full quality gate were rerun after those fixes.

### Git and dependency evidence

- `git pull --no-rebase origin main` — PASS: `main` was aligned with `origin/main` at `b5f7f5a`; all subsequent source edits were made in the actual `main` worktree.
- `git ls-remote --heads origin` — PASS: only `refs/heads/main` exists; no unauthorized branch remains.
- `npm ci` — PASS; npm reported seven moderate development-chain advisories plus deprecation/install-script warnings. No secret file was created.
- `npm audit --omit=dev --audit-level=high` — PASS: `0` production vulnerabilities.
- `npm run validate:conventions` — PASS (`80` files).
- `npm run lint` — PASS.
- `npm run typecheck` — PASS.
- `npm test` — PASS (`24` files, `96` tests), including `TC-105` and `TC-106` for array/scalar JSON-LD variants and streamed byte limits.
- `npm run test:coverage` — PASS (`100%`: `591/591` statements, `616/616` branches, `98/98` functions, `463/463` lines across `21` files).
- `npm run build` — PASS on Next.js `16.4.6`.
- `npm run demo:validate` — PASS (`5` jobs, `3` sources).

### Real connector and JSON-LD evidence

- Direct manual collection against the five public connectors — PASS: Remotive, Jobicy, Remote OK, Himalayas, and Get on Board each returned `3` normalized offers for `Backend`; the batch reported `received=15`, `valid=15`, `unique=15`, `invalid=0`, `duplicates=0`, `failed=0`, and `0` invalid URLs. The staging batch was inspected and removed.
- `npm run scrape:jobposting` against `https://jobs.ashbyhq.com/wolfjaw-careers/1cd44061-26c9-4cad-b542-6f9820986f16` with private `RADAR_ALLOWED_JOB_HOSTS=jobs.ashbyhq.com` — PASS: one real `JobPosting` staged and parsed as `Engineer - General Application`, `Wolfjaw Studios`, `United States`, `Remoto`, with the original HTTPS URL and published date. The staging batch was removed.
- Access boundary: the target was public, returned HTTP 200 HTML without login/CAPTCHA, and its `robots.txt` disallowed only `/meeting/`, `/b/`, and `/api/`, not the tested job path. No domain was added to tracked configuration. No LinkedIn, Bumeran, or restricted portal was automated; no bypass behavior was used.
- Apify — PASS for the restriction: `npm run apify:usage` reported `runCount=0`, `totalUsd=0`, and `ledgerStatus=missing`; no Actor or credit was consumed.

### Supabase and Next.js evidence

- `npx supabase start` — PASS with Docker `29.7.2` and Supabase CLI `3.1.0`; credentials remained process-local and were not written to `.env.local` or Git.
- `npx supabase db reset --yes` — PASS: migrations `0001_initial.sql` through `0005_catalog_scope_legacy_columns.sql` applied; no `supabase/seed.sql` was present.
- `npm run verify:supabase` with the local status variables — PASS: `jobs=1`, `sourceLinks=2`, `concurrentJobs=1`, `concurrentSourceLinks=1`, `readOrigin=supabase`.
- Two direct real collects plus one exact `npm run collect -- --query Backend --limit 3` run — PASS: each reported five connectors, `15/15` valid and unique, `failed=0`, and `persisted=15`.
- PostgreSQL readback — PASS: latest post-fix query returned `jobs=15`, `canonical_urls=15`, `job_sources=15`, `source_runs=25`, `sources=5`, `null_evaluation=15`, and `attributed_source_urls=15`. Reingestion did not duplicate jobs or source links; the higher run count reflects repeated manual validation runs.
- Next.js with `RADAR_DATA_MODE=supabase` — PASS: `/api/health` returned `dataOrigin=supabase`; `/api/jobs?q=Backend` returned `200` with `origin=supabase` and `8` matching jobs; `/`, `/jobs`, `/runs`, and `/settings` returned `200` with no server error/panic.
- Saved-offer compatibility path — PASS: real PUT/GET/clear cycle returned `200`, found one matching ID after save, and removed it again. This remains a catalog marker, not a submitted application.

### Post-fix source validation

- `src/lib/connectors/jobposting.ts` — PASS: `TC-105` covers array organizations, multiple applicant locations, scalar/numeric-string salary values, and period formatting; `TC-106` covers the streamed byte limit.
- `scripts/scrape-jobposting.ts` — PASS: the manual importer now uses the bounded reader after the response content-type/declared-size checks; the real Ashby probe still staged one normalized offer.
- `src/lib/connectors/catalog.ts` — PASS: Jobicy now describes the implemented seven-day, single-page feed and no longer advertises unsupported cursor pagination.
- Bounded-reader follow-up — PASS: `TC-106` now exercises multipart stream cancellation when the byte cap is crossed and confirms the empty-body behavior without an unbounded `response.text()` fallback.
- CLI compatibility follow-up — PASS after correcting npm 11 argument forwarding: `scrape:jobposting` accepts the documented flags and the positional pair npm supplied in this Windows environment; the real Ashby staging file was then asserted before inspection and removed.
- JSON-LD smoke assertion — PASS: the final staging probe checked the normalized required `jobs[0].url` field (not a persistence-only `originalUrl` name) and confirmed the original Ashby HTTPS URL.
- The complete post-fix quality gate passed: conventions, lint, typecheck, `npm test` (`96` tests), coverage (`100%`), build, and demo validation.

### Desktop visual evidence

- Chrome executable generated and inspected fresh captures at exact `1366x768` for `/`, `/jobs`, `/providers`, and `/runs`. The observed surfaces had no visible overlap, clipping, hidden headings, stale images, or false score/application copy; server logs contained only successful `200` route requests.
- Mobile/responsive implementation and QA — `BLOCKED/NOT_APPLICABLE` by explicit product scope. No mobile acceptance claim is made.

### Review and limitations

- Earlier reviewer attempts were partial because they inspected pre-fix snapshots; those reports remain historical and are not treated as approval. The final read-only reviewer refreshed against `origin/main` at `bc55e4c` and returned `PASS`, confirming the bounded reader, multipart cancellation, npm 11 argument compatibility, Jobicy capability correction, and current evidence heading.
- Chrome CUA inventory did not expose the user's personal Chrome session; the desktop evidence came from the installed local Chrome executable in controlled headless/incognito mode.
- Supabase is a local Docker validation only; no hosted Supabase credentials or persistent `.env.local` were added.
- The parser validation proves the tested public Ashby path, not blanket permission for other domains. LinkedIn, Bumeran, and any page requiring login, CAPTCHA, or bypass remain excluded.

### Final development review record - 2026-11-11

- Date: `2026-11-11`.
- Commit: `bc55e4c` on `main` (documentation-only follow-up to code commit `c2bb512`).
- Intended outcome: complete the catalog validation with truthful source parsing, bounded manual extraction, real persistence evidence, and a current review record.
- User/system problem: the previous record contained pre-fix evidence and understated the final reviewer result.
- Changed scope: public offer collection, JSON-LD parsing, bounded HTML reading, manual CLI argument handling, connector capability documentation, validation inventory, and reusable error memory. No new UI surface or out-of-scope personal workflow.
- Owner: Radar Laboral. Reason: preserve accurate collection, storage, provenance, and catalog presentation. Out-of-scope check: no CV, Gmail/Drive, personal scoring, application, recurring scheduler, GitHub Actions, or Apify use.
- Inputs/outputs: public provider responses and one allowlisted public Ashby JobPosting input become validated normalized offers, staging batches, Supabase rows, and Next.js catalog responses. No private input or external side effect.
- Public contract: manual collection only; Zod validation, normalized source URL/provenance, deduplication, bounded static JobPosting extraction, and explicit demo/Supabase origin.
- Test cases: `TC-105` array/scalar JobPosting variants; `TC-106` multipart byte-limit cancellation; full connector, Supabase, Next.js, saved-offer, demo, and desktop QA evidence above.
- Existing capability check: reused the existing connector contract, parser, batch contract, structured logger, Supabase repository, `PageFrame`, `AppShell`, local Radix Tooltip wrapper, notification owner, and catalog card presentation. No duplicate UI owner or dependency was added.
- Review assignment: one read-only reviewer checked architecture, modularity, tests, failures, gaps, simplification, readability, product intent, and documentation against `origin/main`.
- Reviewer report: `PASS` at `bc55e4c`; prior `PARTIAL` reports were explicitly superseded as stale-snapshot coverage, not approval.
- Findings and disposition: bounded-reader fallback — fixed; multipart cancellation coverage — fixed; npm 11 positional forwarding — fixed; Jobicy cursor capability drift — fixed; stale current-evidence heading — fixed. Remaining limits are recorded, not hidden: local Supabase only, one authorized public Ashby target, and no mobile/responsive acceptance by scope.
- Validation: `npm ci`, conventions, lint, typecheck, `npm test` (24 files/96 tests), coverage (100% of the 21-file gate), build, demo validation, production audit, five real connectors, local migrations/SQL/Next.js, real saved-offer cycle, real JSON-LD staging, and Chrome desktop `1366x768`.
- Intentionally skipped: mobile/responsive QA because the user explicitly blocked that scope; Apify Actors because they are frozen; restricted/login/CAPTCHA sources because no bypass is authorized; hosted Supabase because no credentials were provided.
- Final status: `PASS` for the current catalog scope, with the above limitations explicitly retained.

## 2026-11-18 - Shared technical search contract and manual runner

### Change identity

- Owner: `Radar Laboral`.
- Reason: validate technical search criteria, source/method selection, provenance, and blocked-run behavior for the on-demand job catalog.
- Out-of-scope check: no CV, Gmail/Drive, personal scoring, application sending/tracking, scheduler, GitHub Actions, live Apify, or UI design work.
- Commit: `d399fe1` (`feat: add shared technical search contract`), pushed to `origin/main` from the detached worktree with `HEAD:main`.
- Changed scope: versioned search contract, source catalog, shared planning/execution service, extended manual CLI compatibility, connector metadata, provenance validation, source-run criteria diagnostics, documentation reconciliation, error memory, and regression inventory.
- Inputs/outputs: validated technical criteria become a selected connector plan, normalized collection context, structured blocked/partial diagnostics, normalized catalog offers, optional staging output, and optional Supabase source-run criteria. No private applicant data is accepted.
- Side effects: only explicit manual collection can call public connectors; no provider call occurs for blocked source/method selections. Apify remains outside the factory and no Actor was run.
- Public contract: `version=1`; `source`, `method`, and `provider` remain distinct; native sources implement `api`; LinkedIn is unavailable until an authorized path is verified; unsupported technical filters are reported as not applied.
- Test cases: `TC-102` through `TC-117` cover CLI conversion, npm 11 forwarding, source/method validation, planner states, provenance, source catalog, run diagnostics, and unavailable-source blocking.

### Existing capability check and review

- Reused `src/lib/jobs/collection.ts` as the execution owner, the existing connector factory/catalog, the existing `source_runs.criteria` JSONB field, Zod boundaries, structured logging, and the legacy CLI flags. No second collection algorithm, database migration, UI runner, or provider owner was added.
- The current `/settings` surface remains instructional; the shared service is ready for the separately tracked future UI work in #25. Offer `selected`/`sent` behavior remains future catalog scope in #18/#19 and is not represented as an active application workflow.
- Reviewer A: the architecture/read-only report returned `PARTIAL` and found npm 11 list forwarding, blocked exit signaling, partial diagnostics, unavailable-source injection, and ambiguous source mode. All findings were fixed in `collection-command.ts`, `scripts/collect.ts`, `admin.ts`, `collection-service.ts`, and the search contract; the fixes are covered by `TC-114`, `TC-116`, and `TC-117` plus the blocked CLI smoke.
- Reviewer B: the scope/documentation report returned `PARTIAL` and found stale current-vs-future UI wording, incomplete project overview scope, a misleading Apify activation instruction, and missing checkpoint evidence. These were fixed in the routed Agent docs, `README.md`, `Agent/core/apify-and-usage.md`, and this section.
- A final post-fix refresh was requested from a third read-only reviewer but returned no report before the agent was closed. It is recorded as missing coverage, not approval.

### Findings and disposition

- `R-001` P1 npm-forwarded list values could be mistaken for a query — fixed by reconstructing all named flags in order and guarding query/limit fallback; recorded as `NPM008`.
- `R-002` P1 blocked execution needed a reliable non-zero path — fixed with an explicit numeric return and process exit; smoke emits `collect.blocked` and returns non-zero in this environment.
- `R-003` P2 partial diagnostics were only logged — fixed by including state, skipped sources, unavailable methods, and unsupported filters in the `source_runs.criteria` snapshot for executed connectors.
- `R-004` P2 injected unavailable sources could be selected in `all-enabled` — fixed by filtering against the enabled source catalog and covered by `TC-117`.
- `R-005` P2 `sources` combined with `sourceMode=all-enabled` was ambiguous — fixed by rejecting the combination in the shared contract and CLI adapter.
- `R-006` P2 current/future UI and Apify documentation was ambiguous — fixed; no UI source or visual surface changed.

### Validation evidence

- `npm ci` — PASS; installed the locked dependency tree. Development-chain advisories remain documented; no secret file was created.
- `npm run validate:conventions` — PASS (`87` files).
- `npm run lint` — PASS.
- `npm run typecheck` — PASS.
- `npm test` — PASS (`28` files, `112` tests).
- `npm run test:coverage` — PASS (`100%`: `679/679` statements, `696/696` branches, `121/121` functions, `528/528` lines across `24` modules).
- `npm run build` — PASS on Next.js `16.4.6`; route generation completed without errors.
- `npm run demo:validate` — PASS (`5` jobs, `3` demo sources).
- `npm run collect -- --sources remotive --methods authorized-scraping` — PASS for the blocked-path assertion: emitted `collect.blocked`, made no provider call, and returned non-zero.
- `npm run collect -- --sources linkedin --methods api --source-mode selected-sources` — PASS for the unavailable-source assertion: emitted the deterministic unavailable reason, made no provider call, and returned non-zero.
- Git hooks — PASS: pre-commit ran conventions, lint, typecheck, and tests; pre-push ran conventions, coverage, build, and demo validation.
- Git hygiene — PASS: `git diff --check` clean, no `.env.local`, credentials, staging batch, or private data added.

### Intentionally skipped and known gaps

- Visual QA and `intensive-ui-questioning` — not applicable by explicit user scope; no UI design or visible component was changed.
- Live public-provider collection, live Apify, hosted Supabase, and full Supabase insertion round-trip — not run in this backend contract stage; no real persistence or live offer success is claimed.
- Final post-fix read-only refresh report — unavailable and recorded as `PARTIAL`, while the two concrete pre-delivery review reports and all local gates remain available evidence.

### Final status

`PARTIAL` — the backend contract, CLI runner, safety gates, documentation, tests, hooks, commit, and push are complete; final reviewer refresh and external live-system evidence remain intentionally absent.

## 2026-11-18 - Issue #24 contract hardening

### Development review record

- Date: `2026-11-18` (America/Buenos_Aires).
- Commit: `58dfedd` (`fix: enforce exact search filter semantics`).
- Owner: Radar Laboral.
- Reason: prevent selected-source ambiguity and prevent provider results with ignored or partial filters from being stored or shown as exact matches.
- Out-of-scope check: no CV, Gmail/Drive, personal scoring, application sending, scheduler, GitHub Actions, live Apify, or UI design work.
- Intended outcome: `selected-sources` requires an explicit non-empty source list; the shared planner validates filter capability before any provider or Supabase side effect; CLI and future UI callers share the same behavior.
- Existing capability check: reused the existing Zod search contract, connector factory, collection service, collector, source-run diagnostics, and provider adapters. No second collector or persistence owner was introduced.
- Reuse decision: `REUSE` the shared collection service and connector context; `CUSTOM` only the connector filter-support level metadata and planner gate because no prior owner represented exact versus partial semantics.
- Maintenance owner: `src/lib/jobs/collection-service.ts` owns planning/blocking; each connector owns its declared filter semantics; `scripts/collect.ts` remains the manual side-effect boundary.
- Public contract: `filterSupport` returns `exact` or `partial`; a selected source with missing/partial support blocks; `all-enabled` can continue with exact-capable sources and records skipped sources plus `state=partial`.
- Reviewer A: `Popper`, read-only architecture/contract/test audit. Report received; confirmed defect A fix and required provider-call regression coverage. Final disposition: incorporated and tests pass.
- Reviewer B: `Meitner`, read-only provider capability audit. Report received as `PARTIAL`; identified that Jobicy/Himalayas keyword/location semantics are partial, Remote OK tags were not a validated filter, and Jobicy cursor metadata was stale. The partial semantics and metadata drift were corrected in this commit; Jobicy cursor pagination remains intentionally out of this narrow change and is not advertised by the connector metadata.

### Findings and disposition

| ID | Severity | Finding | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| R-024-A | P1 | `selected-sources` could silently receive the five defaults | Fixed | `src/lib/jobs/search-contract.ts`, `TC-104/105`, `TC-103`, `TC-121`, CLI smoke exit code 1 |
| R-024-B | P1 | Technical filters were forwarded even when connectors ignored them | Fixed | `src/lib/jobs/collection-service.ts`, `TC-118`, `TC-120`, `TC-122` |
| R-024-C | P1 | Provider free-text/location semantics could be presented as exact | Fixed | `ConnectorFilterSupportLevel`, `TC-119`, `Agent/core/collection-and-agent-ingestion.md` |
| R-024-D | P2 | Connector capability labels drifted from current adapter behavior | Fixed | Jobicy no longer advertises cursor pagination; Remote OK no longer advertises a tag filter capability; connector tests cover query parameters |
| R-024-E | P2 | Fresh Next.js checkout lacked generated `LayoutProps` types | Fixed/recorded | `npx next typegen`, `npm run typecheck`, `Agent/error-memory/errors/frontend-errors.md` FE002 |

### Validation evidence

- `npm ci` — PASS; installed the lockfile. npm reported seven moderate development-chain advisories and deprecation/install-script warnings; no secret file was created.
- `npm run validate:conventions` — PASS (`87` files).
- `npm run lint` — PASS.
- `npm run typecheck` — PASS after `npx next typegen`.
- `npm test` — PASS (`28` files, `117` tests).
- `npm run test:coverage` — PASS (`100%`: `713/713` statements, `728/728` branches, `141/141` functions, `552/552` lines across `24` modules).
- `npm run build` — PASS on Next.js `16.4.6`.
- `npm run demo:validate` — PASS (`5` jobs, `3` demo sources).
- `cmd /d /c "npm run collect -- --source-mode selected-sources"` — PASS for the negative-path assertion: deterministic validation error, exit code 1, no provider call and no persistence stage reached.
- `git diff --check` — PASS before commit; Husky pre-commit also passed conventions, lint, typecheck, and tests.
- Visual QA — `NOT_APPLICABLE`: no visible UI source changed; the user explicitly reduced frontend priority for this stage.

### Known gaps

- No live provider request or hosted Supabase write was performed in this backend contract stage. The negative path is covered with injected connectors and CLI ordering; no real persistence success is claimed.
- Jobicy and Himalayas free-text/location filters are applied in their adapters for direct context compatibility but remain `partial` in the shared planner and therefore cannot be used as exact selected-source criteria.
- `/settings` remains instructional; issue #25 is the next implementation stage and must consume this planner rather than reimplementing collection.

### Final status

`PASS` for issue #24's local contract/planner hardening and regression gate. Issue #25, #18/#19, and #28-#31 remain open and are not implied to be implemented by this commit.

## 2026-11-18 - Issue #25 local settings and manual collection runner

### Development review record

- Date: `2026-11-18` (America/Buenos_Aires).
- Commit: `b0ecb04` (`feat: add local manual collection runner`), pushed to `origin/main`.
- Owner: `Radar Laboral`.
- Reason: connect technical catalog criteria to one explicit local manual collection action while preserving the shared planner, Supabase boundary, provenance, and demo separation.
- Out-of-scope check: no CV, Gmail/Drive, personal scoring, application sending/tracking, scheduler, GitHub Actions, live Apify, account system, or ChatGPT-to-localhost bridge.
- Intended outcome: `/settings` stores technical criteria in browser local storage; `Guardar configuración` never collects; `Buscar ofertas` uses the last saved criteria and calls the local route only after an explicit action.
- Changed scope: `src/components/settings-form.tsx`, settings contract helper/tests, `src/lib/jobs/manual-runner.ts`, `src/app/api/collections/run/route.ts`, CLI persistence-mode guard, coverage gate, routed docs, and regression inventory.
- Inputs and outputs: technical query, keyword/location/work-mode lists, limit, source mode, and native source IDs become a versioned validated criteria payload, a shared collection plan, normalized offers, source-run diagnostics, and an explicit HTTP result. No applicant data is accepted.
- Side effects: browser local storage on save; provider calls, offer upserts, and source-run receipts only after explicit search and only when admin credentials plus `RADAR_DATA_MODE=supabase` are configured.
- Public contract: raw HTTP criteria are validated once at the route boundary and passed as `SearchCriteria` to the runner; same-origin only; response statuses distinguish unavailable persistence (503), duplicate (409), blocked criteria (422), completed runs (200), and unexpected failures (503).
- Test case IDs: `TC-123` through `TC-145`.

### Existing capability check

- Reused `searchSourceCatalog`, `defaultCollectionSources`, `parseSearchCriteria`, `executeCollection`, `collectJobs`, Supabase persistence owners, structured logging, existing field/button styles, and the existing AppShell/PageFrame/PageHeader primitives.
- No second collection algorithm or provider owner was introduced. `runParsedManualCollection` exists only to prevent a validated HTTP boundary from transforming default sources twice; raw callers still use `runManualCollection`.
- Reuse decision: `REUSE` shared planner and collector; `CUSTOM` the local runner lock/outcome boundary and the minimal settings form because no existing owner connected browser-local criteria to the manual route.
- Maintenance owners: `src/lib/jobs/manual-runner.ts` owns local execution state; `src/app/api/collections/run/route.ts` owns HTTP validation/status mapping; `src/components/settings-form.tsx` owns the local criteria interaction; `src/lib/jobs/collection-service.ts` remains the sole provider planner.
- Non-goals: no durable multi-worker lock, no transaction/RPC for offer writes plus source-run receipts, no live Apify, no LinkedIn checkbox, no scraping control, and no application workflow.
- Accessibility/interaction: visible labels, fieldsets/legends, same-origin route, `aria-invalid` for limit errors, inline live feedback, explicit disabled/loading state, and no success toast. Existing shared focus styles remain the owner.
- Result presentation: inline status near the actions; no duplicate history surface was added to `/settings`.

### Reviewer assignment and findings

- Reviewer count: `2` read-only subagents.
- Reviewer A: `Nash`, architecture, modularity, tests, failures, gaps, simplification, readability, and intent. Report received as `PARTIAL`.
- Reviewer B: `Ohm`, product intent, language, hierarchy, redundancy, ambiguity, and accessibility. Report received as `PARTIAL`; an earlier report was stale, so a refresh was requested and the changed findings were checked against the current code.

| ID | Severity | Finding | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| R-025-A | P1 | A route/runner boundary could transform `all-enabled` defaults twice | Fixed | `runParsedManualCollection`, route criteria hand-off, `TC-135/136`, 140 tests |
| R-025-B | P1 | Save and search could be conflated when no local preference existed | Fixed | `readPreferences` returns null without storage; `canRun` requires saved values; smoke feedback |
| R-025-C | P1 | Blocked and partial filter behavior was not understandable in the UI | Fixed | human filter labels in route, `partialRunNote`, source coverage copy, `TC-138/139/140` |
| R-025-D | P2 | Demo mode could write when credentials were present | Fixed | runner/CLI require admin credentials and `RADAR_DATA_MODE=supabase`; `TC-123/130` |
| R-025-E | P2 | Source selection and local criteria controls needed accessible grouping and validation | Fixed | fieldsets/legends, `aria-invalid`, inline limit error, running-state freeze |
| R-025-F | P2 | New runner/route files were outside the coverage include list | Fixed | `vitest.config.ts`, 27 modules at 100% coverage, `TC-123..145` |
| R-025-G | P1 | Offer persistence and source-run receipt insertion are not atomic | Deferred honestly | Existing sequential `persistJobs` then `recordSourceRuns`; requires a future Supabase transaction/RPC before multi-worker scale |
| R-025-H | P2 | The duplicate lock is process-local and does not coordinate concurrent CLI/API processes | Deferred honestly | `activeRuns` canonicalizes list order and protects one server process; CLI remains a separate manual process |

### Validation evidence

- `npm run lint` — PASS.
- `npm run typecheck` — PASS.
- `npm test` — PASS (`31` files, `140` tests).
- `npm run validate:conventions` — PASS (`93` files scanned).
- `npm run test:coverage` — PASS (`100%`: `773/773` statements, `766/766` branches, `153/153` functions, `605/605` lines across `27` modules).
- `npm run build` — PASS on Next.js `16.4.6`; `/settings` is static and `/api/collections/run` is dynamic.
- `npm run demo:validate` — PASS (`5` jobs, `3` demo sources).
- `git diff --check` — PASS.
- CLI/API negative-path smoke — PASS: missing Supabase returns a deterministic persistence-unavailable response before provider calls; cross-origin, malformed JSON, invalid contract, duplicate, blocked, completed, and unexpected-error route mappings are covered by `TC-132..142`.
- Desktop runtime smoke — PASS on the available controlled desktop browser surface: `/settings` rendered without overlap, clipping, stale images, or hidden action text; saving showed inline confirmation; explicit search returned the expected Supabase-unavailable feedback and the dev server recorded `GET /settings 200` and `POST /api/collections/run 503`. Exact viewport measurement was not exposed by this browser surface, so no exact `1366x768` pixel claim is made.
- Mobile/responsive QA — intentionally skipped per the user’s reduced frontend scope and the repository’s desktop-only delivery boundary.

### Known gaps and final status

- No hosted Supabase write or live provider collection was claimed in this lot. The real persistence path remains gated by explicit local environment configuration.
- `source_runs` can still be left absent if a later receipt insertion fails after offers were upserted; this is documented and not presented as transactional.
- The in-memory lock does not prevent a separate CLI process from collecting the same criteria concurrently; this remains a future durable-run-state concern.
- Final status: `PARTIAL` for #25. The local settings-to-run path, contract reuse, safety gates, tests, coverage, build, and demo validation are complete; durable cross-process execution coordination and atomic persistence remain intentionally open.

## 2026-11-18 - Issues #18/#19 selection and external-status contract analysis

### Analysis record

- Date: `2026-11-18` (America/Buenos_Aires).
- Owner: `Radar Laboral`.
- Reason: define how the catalog can preserve explicit offer selection and minimal externally reported status metadata without turning `saved_jobs` into an application manager.
- Out-of-scope check: no CV, Gmail/Drive connector or query, personal scoring, application sending/tracking, message bodies, attachments, credentials, scheduler, webhooks, GitHub Actions, live Apify, ChatGPT bridge, migration, route, CLI command, or selection UI was implemented.
- Inputs: current issue bodies for #18/#19, `0001`-`0005` Supabase migrations, saved-offer route/components, `/runs`, local-storage behavior, and the canonical catalog boundary in `AGENTS.md`.
- Changed scope: routed planning document only: `Agent/core/selection-and-external-status-contract.md` plus its `Agent/INDEX.md` route.
- Public planning decision: `saved_jobs` remains a `saved` review marker; future persistent selection is a separate `offer_selections` entity with mandatory history; externally reported state is separate `offer_external_status` plus mandatory events. `selected` and `sent_by_external_operator` are never the same state.
- Reuse decision: `REUSE` existing saved markers only within their current boundary; `WRAP` existing Supabase admin, Zod, logging, and jobs/provenance owners; add new schema entities through a reviewed migration (`MIGRATE` means new schema only, not legacy data copying). `applications` and `search_profiles` remain compatibility-only.
- No executable test case was added because this lot changes no runtime behavior. The contract records the required future integration, CLI JSON, concurrency, privacy, and regression checks before implementation.

### Subagent review and disposition

- Reviewer A: `Nash`, read-only architecture/data-flow/CLI contract audit. Initial and refreshed reports returned `PARTIAL`.
- Reviewer B: `Ohm`, read-only product boundary/language/privacy/intent audit. Initial and refreshed reports returned `PARTIAL`.
- The reports were used as review input, not approval. Findings were incorporated into the planning contract; the remaining `PARTIAL` status is intentional because no implementation or executable integration evidence exists in this lot.

| ID | Severity | Finding | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| R-018-019-A | P1 | Existing `saved_jobs`, legacy `applications`, local storage, and future selection lacked explicit ownership and reuse decisions | Fixed in analysis | `REUSE`/`WRAP`/`MIGRATE` table in `Agent/core/selection-and-external-status-contract.md` |
| R-018-019-B | P1 | External state needed a separate projection/event model, field mapping, evidence constraints, and no Gmail-specific storage | Fixed in analysis | Proposed `offer_external_status`/events, #19 field mapping, conditional evidence rules |
| R-018-019-C | P1 | First-write and concurrent selection/status updates needed deterministic locking and version/idempotency behavior | Fixed in analysis | Stable `jobs` parent `FOR UPDATE`, expected version, normalized payload hash, transactional projection/history writes |
| R-018-019-D | P2 | CLI JSON needed item schema, ordering, bounds, cursor behavior, stdout/stderr rules, and distinct exit codes | Fixed in analysis | Versioned list/update envelopes, bounded pagination, codes 2/3/4/5/6/7 |
| R-018-019-E | P2 | Disappearance, cross-source merges, `application_id`, and privacy/logging boundaries were ambiguous | Fixed in analysis | Inactive-offer semantics, no silent reparenting, `application_id` omitted, evidence redaction rules |
| R-018-019-F | P3 | The first design risked over-expanding into a workflow/application manager | Deferred by explicit MVP boundary | `preparing`, notes, Gmail columns/connectors, polling/webhooks, lifecycle states, alias automation, analytics, and UI are deferred |

### Validation evidence

- `git diff --check` — PASS after the documentation edits.
- ASCII-only check for the routed documents — PASS.
- Agent routing — PASS: `Agent/INDEX.md` points to the new contract.
- Schema/route/UI audit — PASS as a read-only analysis; legacy application/evaluation structures are documented as compatibility-only and were not deleted or populated.
- Runtime tests, coverage, build, demo validation, visual QA, and Supabase integration — intentionally not rerun for this docs-only planning lot before commit; no source/runtime behavior changed. The preceding #25 evidence remains separate and is not reused as evidence for a future implementation.

### Known gaps and final status

- No migration, repository, route, CLI, or UI action exists yet for #18/#19. The document is a reviewed implementation contract, not evidence that selections or external statuses are currently persisted.
- `PARTIAL` — analysis and planning are complete with concrete boundaries and deferred risks; implementation requires a separately authorized and reviewed slice with executable tests and real local Supabase evidence.

## 2026-11-18 - Issues #28-#31 external operator boundary

### Documentation record

- Date: `2026-11-18` (America/Buenos_Aires).
- Owner: `Radar Laboral` for the repository boundary; the operational owner is an external operator with separately verified permissions.
- Reason: make the external procedures resumable without moving CV, Gmail, Drive, application sending, or reply scanning into Radar Laboral.
- Out-of-scope check: no IA runtime, Gmail/Drive connector, CV storage, application workflow, email send, mailbox scan, scheduler, webhook, polling, bridge, migration, route, CLI, or UI was implemented.
- Changed scope: routed documentation only: `Agent/core/external-operator-boundary.md` plus its `Agent/INDEX.md` route.
- Source audit: current issue bodies for #28, #29, #30, and #31 were read. Their stated external ownership and no-Next.js rule were preserved. The #18/#19 selection/status contract remains the only proposed catalog boundary.
- Procedure result: preflight, capability verification, intent-specific authorization, untrusted external content handling, real-origin checks, transient evidence, idempotency/reconciliation, failure honesty, and synthetic simulation gates are documented. No procedure is evidence that those connectors or permissions exist in this session.

### Review and validation

- Read-only review coverage: `Ohm` refreshed the external playbook review and returned `PASS`, confirming no scope drift or privacy leak; the minor deferred risk is to keep `unknown_send_outcome` and `sent_but_not_recorded` explicitly transient. `Nash` was also asked for a refresh but did not return a report before this record was closed. Earlier `Nash`/`Ohm` reports cover the adjacent #18/#19 contract and are recorded as `PARTIAL`; no report is treated as permission or runtime evidence.
- `git diff --check` — PASS after the documentation edits.
- ASCII-only check for routed documents — PASS.
- Agent routing — PASS: `Agent/INDEX.md` points to both #18/#19 and #28-#31 documents.
- Runtime tests, coverage, build, demo validation, and visual QA — intentionally not rerun for this docs-only boundary lot; no runtime behavior or visible UI changed. Future implementation slices must run their own gates.

### Final status

`PARTIAL` — the external procedure boundary is documented and explicitly kept outside Radar; no external connector, personal data access, or application operation was performed or claimed.

## 2026-11-18 - Public ATS board connectors (remote source update)

**Owner:** Radar Laboral. **Scope:** public read-only API connectors, technical board configuration, selection/planning through the shared CLI and /settings. No email, CV, Apify, scheduler, scraping of restricted portals, personal data or new database migrations.

**Implementation proposed:** `src/lib/connectors/ats.ts` and deterministic tests `TC-170` through `TC-181`; changes to contract, catalog, source factory, planner, CLI and settings; routed document `Agent/core/public-ats-boards.md`. Company slugs are user-supplied, no sample or guessed company is fetched by default.

**Verification state: PARTIAL / LOCAL QA REQUIRED.** Files were authored through the connected GitHub repository API. This session did not have a checked-out project, npm dependencies or Windows/Supabase runtime, so **no claim is made** that lint, typecheck, Vitest, coverage, build, hooks, real provider HTTP, local SQL or desktop screenshots have passed for this commit. These must be run by the local agent and recorded here with actual commands, timestamp, commit, outcomes and reviewer disposition before closing the QA issue.

Required gate: `npm ci`, `npm run validate:conventions`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:coverage`, `npm run build`, `npm run demo:validate`; fixed-host and malformed slug tests; real public board smoke for each provider with validated slugs; Supabase source/job/source_runs persistence and dedupe twice; /settings interaction and 1366x768 screenshot; one or two read-only reviewer reports.

**No authorization** to run paid Actors, scrape LinkedIn, Computrabajo or Bumeran, schedule collection or send job applications.

## 2026-11-19 - Issue #32 local ATS and settings validation

### Preflight and intended outcome

- Commit: `09dd3e2` (`fix: complete public ATS validation evidence`), pushed to `origin/main`.
- Owner: Radar Laboral.
- Reason: prove the catalog-only collection path for public Greenhouse, Lever and Ashby boards, technical search criteria, Supabase persistence readiness, deduplication behavior, and the /settings form required by issue #32.
- Out-of-scope check: no CV, Gmail/Drive, personal scoring, application sending, recurring scheduler, GitHub Actions, or live Apify/credits.
- Intended outcome: make the issue reproducible with executable gates, real read-only public board evidence, UI feedback evidence, an independent review, and an honest disposition for any environment-dependent gate.
- Reuse decision: REUSE the existing connector factory, shared collection planner, Zod search contract, settings form, structured logger, and Supabase repository. The only runtime change in this lot is the bounded Ashby fallback for an optional compensation query; no new UI dependency or parallel collector was added.

### Commands and results

| Command | Result | Evidence |
| --- | --- | --- |
| `npm ci` | PASS | Locked dependencies installed; deprecation warnings only. |
| `npm run validate:conventions` | PASS | `conventions.passed`, 95 files scanned. |
| `npm run lint` | PASS | No ESLint errors or warnings after the typed mock cleanup. |
| `npm run typecheck` | PASS | `tsc --noEmit` completed successfully. |
| `npm test` | PASS | 32 files, 155 tests passed. |
| `npm run test:coverage` | PASS | 100% statements (808/808), branches (813/813), functions (158/158), lines (629/629); 27 modules fully covered. |
| `npm run build` | PASS | Next.js 16.4.6 production build completed; all App Router routes generated. |
| `npm run demo:validate` | PASS | Demo snapshot validated: 5 jobs, 3 demo sources. |
| `git diff --check` | PASS | No whitespace errors in the final diff. |
| `npm run verify:supabase` | PARTIAL/BLOCKED | Exit 1 with `Configure la instancia Supabase local`; this checkout has no project-local Supabase configuration or credentials. |

The first post-`npm ci` gate attempt was not accepted as evidence because the Windows wrapper briefly reported missing local executables while installation was settling. The full battery above was rerun after checking the installed `.bin` tools. The package wrapper also did not preserve arbitrary `npm run ... -- --flag` arguments on this npm 11/Windows setup; real collector probes therefore used the direct local `npx tsx scripts/collect.ts` binary and verified the staged JSON output.

### Real public board evidence

All probes were read-only GET requests against official public endpoints. No application endpoint, login, restricted scraping, or Apify Actor was used.

| ATS | Board | Public source | Collection evidence |
| --- | --- | --- | --- |
| Greenhouse | `greenhouse` | https://boards-api.greenhouse.io/v1/boards/greenhouse/jobs?content=true | HTTP 200; real board returned 27 jobs. Collection staged 5 received, 5 valid, 5 unique, 0 invalid, 0 duplicates. |
| Lever | `leverdemo` | https://api.lever.co/v0/postings/leverdemo?skip=1&limit=3&mode=json | HTTP 200; official public example board returned postings. Collection staged 5 received, 5 valid, 5 unique, 0 invalid, 0 duplicates. |
| Ashby | `cursor` | https://api.ashbyhq.com/posting-api/job-board/cursor | HTTP 200 on the fallback URL; collection staged 5 received, 5 valid, 5 unique, 0 invalid, 0 duplicates. |

The Ashby connector first requests `includeCompensation=true`. Some public boards reject that optional query with 404, so it now retries the same fixed board URL without the query and continues through the existing Zod normalization. The larger `Ashby` board was also probed and exceeded the existing 4,000,000-byte response bound; that failure was isolated and is not counted as a successful board run. Tests added for this lot are `TC-182`, `TC-183`, and `TC-184`; the existing ATS contract cases `TC-170` through `TC-181` remain green.

### Settings form and visual QA

- Local dev server: direct `npx next dev --hostname localhost --port 3100` with `RADAR_DATA_MODE=demo`; stopped after the smoke.
- `/settings` rendered the technical criteria, source selection, ATS board textarea, save action, and explicit search action.
- Valid `greenhouse:greenhouse` configuration saved and showed the inline message that saving does not start a search.
- Invalid `https://evil.test` board showed the contextual validation message with the accepted ATS format. The textarea now receives `aria-invalid` and an `aria-describedby` reference to the save feedback when this error is active.
- Explicit search without configured Supabase showed `Supabase no esta configurado; la UI no inicia una recopilacion descartable.` and the server returned `POST /api/collections/run 503`; no collection was started.
- The controlled desktop browser capture showed no overlap, clipping, hidden action text, stale image, or irrelevant scope copy. The available screenshot surface was approximately 1265x710 and did not expose a measurable exact 1366x768 viewport. The intensive UI preflight receipt was `UNVERIFIED` because the host trace was unavailable. Visual QA status is therefore `PARTIAL`, not an exact-size PASS. Mobile/responsive QA was intentionally skipped by the repository contract.
- No automated component test harness exists for `SettingsForm`; contract tests cover serialization and the runtime smoke covers the save/error/run states. This remains a documented UI coverage gap.

### Supabase and deduplication gate

- `npm run verify:supabase` was run and failed before any write because the project-local Supabase configuration is absent.
- The Docker containers visible in the environment belonged to unrelated workspaces and were not used. No jobs, `job_sources`, or `source_runs` rows were written or inspected through an unrelated database.
- The schema audit confirms canonical dedupe constraints remain in `supabase/migrations/0001_initial.sql`: jobs are unique by `(source, external_id)` and by `canonical_url`; source links are unique by `(source_id, external_id)`. The verification script is ready to persist the synthetic batch twice, check one canonical job and its two source links, repeat concurrently, switch to Supabase repository mode, then clean only its synthetic rows.
- Required evidence is still missing: one configured local Supabase manual collection followed by a repeated identical search and row-count comparison. This gate remains `PARTIAL/BLOCKED` pending the project-local instance and credentials.

### Scope and regression audit

- Inspected the final diff, routes, database migrations, UI text, tests, and build route manifest. No new CV, identity, application, scoring, Gmail/Drive, scheduler, or Apify behavior was added.
- Legacy `evaluation`, `match_score`, `applications`, and `search_profiles` structures remain inert compatibility-only data. They were not populated, broadened, or destructively removed.
- `oferta laboral` remains a listing in the catalog. `postulacion` remains an external submitted action and is not represented by this validation.
- Error memory updated for npm 11 flag forwarding, the PowerShell `$host` automatic variable, and unavailable host-trace UI preflight receipts.

### Independent review

- Reviewer A `Peirce` (architecture, tests, data flow, simplification and readability): `PARTIAL`. Confirmed the focused Ashby fallback, test coverage, public-board probes, schema constraints, and catalog-only scope; identified the Supabase/exact-viewport blockers and recommended `finally` cleanup for `TC-183`, which was fixed before the final gate.
- Reviewer B `Nietzsche` (product intent, language, hierarchy, accessibility and UI/UX): `PARTIAL`. Confirmed catalog-only scope, labels/grouping, inline feedback and no visible overlap; identified the exact viewport/preflight limitation and the missing component-level automation gap. The accessibility association for ATS board errors was fixed before final gates.
- Missing reviewer output is reduced coverage, not approval. The final disposition remains `PARTIAL` while the Supabase and exact viewport gates remain unavailable.

### Final disposition

`PARTIAL` for issue #32. All local static, unit, coverage, build, demo, real public-board, and settings interaction checks completed with evidence. Do not close the issue yet: real Supabase persistence/repeat dedupe and exact measured 1366x768 visual QA require external environment support. Keep the issue open and rerun only those gates when the project-local Supabase instance and measured desktop capture are available.

## 2026-11-19 - Issue #32 completion rerun

- Source/QA commit: `4d18680` (`fix: finish local Supabase and visual QA`); this final evidence record was completed and pushed with the documentation follow-up.

### Supabase persistence and deduplication

- Owner: Radar Laboral.
- Reason: prove that real public ATS offers persist in the local Supabase catalog and that repeating the same manual searches is idempotent.
- Out-of-scope check: no CV, Gmail/Drive, personal scoring, application sending, recurring scheduler, GitHub Actions, or live Apify/credits.
- The project-local stack was started from `supabase/config.toml` on `127.0.0.1:57321` (API) and `127.0.0.1:57322` (database), reset with migrations `0001_initial.sql` through `0005_catalog_scope_legacy_columns.sql`, and stopped after validation. Existing containers from other workspaces were not used.
- `npm run verify:supabase` passed with structured event `verify.supabase.ok`: `jobs=1`, `sourceLinks=2`, `concurrentJobs=1`, `concurrentSourceLinks=1`, `readOrigin=supabase`.
- Real first-pass collection used the three verified boards with `RADAR_DATA_MODE=supabase` and the direct local `tsx` binary because npm 11 did not preserve arbitrary collector flags on Windows. Each run reported 5 received, 5 valid, 5 unique, 0 invalid, 0 duplicates, and `persisted=5`:
  - Greenhouse `greenhouse`
  - Lever `leverdemo`
  - Ashby `cursor`
- A corrected REST count query after the first pass returned 15 jobs, 15 distinct canonical URLs, 15 distinct `(source, external_id)` identities, 15 `job_sources`, and 15 distinct `(source_id, external_id)` links. Repeating all three exact searches returned the same counts; `source_runs` increased from 6 to 9 as expected for technical run history. Final assertion: `REAL_SUPABASE_REPEAT_DEDUPE=PASS`.
- Next runtime evidence under Supabase mode: `/api/health` returned `dataOrigin=supabase`, and `/api/jobs?limit=50` returned 15 offers from `ashby,greenhouse,lever`.

### Final desktop visual and console QA

- Fresh Chrome headless captures were generated and inspected at exactly `1366x768` after the real-data run: `evidence/home-supabase-1366x768.png` and `evidence/settings-1366x768.png`. They remain local evidence and are intentionally not committed.
- `/` visibly showed 15 catalog offers and three source groups. `/settings` showed the technical criteria, source selection, and ATS board controls. No overlap, clipping, hidden action text, stale image, or out-of-scope copy was observed.
- The first real-data render exposed a React duplicate-key warning for repeated `Executive` tags. The fix uses job id plus tag index in both tag owners (`radar-dashboard.tsx` and `job-explorer.tsx`). Fresh requests to `/` and `/settings` returned `200` and emitted no repeat warning.
- The intensive UI preflight diagnostic still could not write its host-trace receipt; the exact measured Chrome screenshot is the authoritative visual evidence for this rerun. Mobile/responsive QA remains intentionally skipped.

### Revalidation and review

- After the duplicate-key fix: `npm run validate:conventions`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:coverage`, `npm run build`, and `npm run demo:validate` all passed again. Results remained 32 files, 155 tests, 100% coverage (808/808 statements, 813/813 branches, 158/158 functions, 629/629 lines), and a successful Next.js 16.4.6 build.
- Reviewer Halley performed a new read-only review of the duplicate-key fix and checked minimality, both visual owners, catalog preservation, readability, and runtime warning coverage. Verdict `PARTIAL`: the implementation is correct and no other tag-key owner remains; a component-level duplicate-tag test is unavailable because the repository has no component test harness. The fresh exact-size `/` smoke and server log showed no repeat warning, so the gap is accepted with runtime evidence.
- Legacy `evaluation`, `match_score`, `applications`, and `search_profiles` remain inert compatibility-only structures. No CV, identity, application, scoring, scheduler, or Apify behavior was added.

### Final disposition

`PASS` for issue #32 validation. All required code gates, real public ATS probes, local Supabase persistence/repeat deduplication, form/error QA, exact 1366x768 captures, console review, documentation, and independent review evidence are now present. Close the issue after the final commit and issue update are pushed.

## 2026-11-19 - #18/#19 first implementation (GitHub connected API delivery)

Owner: Radar Laboral. Reason: make real persisted selected offers available to the local catalog and allow separately authorized external agents to report minimal verified catalog statuses. Out-of-scope check: no CV, Gmail/Drive, AI, mailing, application workflow, scheduler, Apify execution, GitHub Actions or private data storage.

Code: versioned SQL migration `0006_offer_selection_external_status.sql`; `offer-contract.ts`, `offer-repository.ts`, `offer-cli.ts`, local-only selection API, selected-offer client/button and `/jobs?view=selected`; contract and boundary unit tests TC-190 through TC-197. Existing `saved_jobs` and legacy `applications` remain unchanged.

Key safety rules: current projection and append-only event per mutation; stable `jobs.id`; parent row lock; global idempotency key namespace; expected-version compare; typed evidence and reason codes; no demo or localStorage selection fallback; local/same-origin API; frontend never invokes email, CV, AI or application submission. The read list uses a bounded versioned keyset cursor and includes inactive offers.

**Validation status: PARTIAL; local QA required.** These changes were authored via the connected GitHub API; this session could not execute npm, Vitest, Next.js UI, PostgreSQL migrations or Supabase on the user's machine. No PASS is asserted for tests, coverage, build, SQL concurrency, exact viewport or browser console. Do not reuse the older #32 ATS evidence for this different implementation.

Required no-op regression: select once; submit a second selected request with a NEW key and matching current version; confirm no version increment and no second selection event; replay the second key and confirm replayed receipt. The receipt table retains both keys. Clear/reselect must create real version increments.

Local agent must run `npm ci`, `npm run validate:conventions`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:coverage`, `npm run build`, `npm run demo:validate`, `supabase start`, `supabase db reset`, `npm run verify:supabase` and new selection/status SQL integration tests. Use synthetic real Supabase offers: select, repeat same key, conflicting key, stale version, clear/reselect, inactive selection, unrelated legacy markers preserved, report status with evidence, retry after unknown response, wrong evidence rejected, job deletion restricted, cursor paging and unavailable DB. Perform 1366x768 browser smoke with screenshots and two read-only subagent reviews; record exact runtime evidence and any correction before closing QA issue.

When independent local QA is complete, update the issue and this log with commits/commands/counts/screenshots/reviewer verdict. Until then, neither #18 nor #19 may be marked implementation-PASS.

## 2026-11-19 - Issue #33 local validation and correction

### Preflight and scope

- Owner: Radar Laboral.
- Reason: validate catalog-owned offer selection, external status metadata, persistence boundaries, and truthful desktop rendering for issues #18, #19, and #33.
- Out-of-scope check: no CV, Gmail/Drive, personal scoring, application sending, recurring scheduler, GitHub Actions, live Apify, credits, or ChatGPT-to-localhost bridge.
- Branch state: checkout is detached at the remote `main` commit because another worktree already owns the local `main` branch. No other worktree was deleted and no force push was used. Final publication uses `HEAD:main`.
- Reuse decisions: REUSE existing `EmptyState`, `SelectOfferButton`, `SaveJobButton`, structured logging, local-only API, and selection client. No new UI library, tooltip system, toast, or persistence owner was added.

### Source corrections

- `supabase/migrations/0006_offer_selection_external_status.sql`: reject a null selection state before PL/pgSQL three-valued logic can reach a generic constraint failure.
- `supabase/migrations/0007_offer_external_status_defense_in_depth.sql`: add projection and event checks for opaque evidence references, attempt identifiers, reason/status consistency, and Gmail/email channel consistency when direct service-role table writes bypass the RPC.
- `supabase/migrations/0008_offer_selection_digest_search_path.sql`: expose the Supabase `extensions` schema to the SECURITY DEFINER RPCs so their pgcrypto digest calls resolve on the local stack.
- `src/lib/jobs/offer-contract.ts`: remove the unused `reply_observed` reason code so the Zod contract cannot advertise a value that every valid status rejects.
- `src/components/selected-offers-client.ts` and `src/components/job-explorer.tsx`: keep loading, unavailable, error, empty, and ready selected-offer states distinct; selected data never falls back to `saved_jobs` or localStorage markers.
- Tests: `TC-198` and `TC-199` cover selected-view state derivation; `TC-200` guards the null SQL input check; `TC-201` guards the new defense-in-depth migration contract; `TC-202` guards the pgcrypto search path.

### Automated checks

| Command | Result | Evidence |
| --- | --- | --- |
| `npm ci` | PASS | 488 locked packages installed after the initial settling process was discarded as evidence. |
| `npm run validate:conventions` | PASS | 104 files scanned. |
| `npm run lint` | PASS | No ESLint errors. |
| `npm run typecheck` | PASS | `next typegen` was run first; strict TypeScript completed. |
| `npm test` | PASS | 35 files, 167 tests after the final contract correction. |
| `npm run test:coverage` | PASS | 100% of the configured gate: 808/808 statements, 813/813 branches, 158/158 functions, 629/629 lines. This gate does not include every new repository/CLI module. |
| `npm run build` | PASS | Next.js 16.4.6 production build; routes include `/api/offer-selections`, `/jobs`, `/jobs/[id]`. |
| `npm run demo:validate` | PASS | Canonical demo snapshot: 5 jobs and 3 sources. |
| `git diff --check` | PASS | No whitespace errors. |

The first concurrent `typecheck` plus `build` attempt was rejected as evidence because both touched `.next/types` and produced a transient missing `routes.js` error. Existing memory `AG006` was followed: `next typegen`, typecheck, and build are rerun serially. The npm 11 Windows flag-forwarding behavior is the existing `NPM009` case; direct `npx tsx` was used for CLI evidence.

### Supabase and SQL integration gate

- `npm run verify:supabase` returned exit 1 with structured `verify.supabase.failed`: `Configure la instancia Supabase local antes de ejecutar verify:supabase`.
- `supabase`, `psql`, `pg_isready`, project-local credentials, and a running Docker Supabase engine were unavailable. No reset, delete, migration application, or write against an unrelated database was attempted.
- Therefore migration application, RPC execution, RLS/grants inspection, concurrency, rollback, inactive-offer writes, deletion restrictions, history counts, and real persistence remain **BLOCKED**, not PASS.
- `TC-200` and `TC-201` are static migration guards only; they do not replace an executable SQL integration test.

### CLI evidence

Direct PowerShell invocation through the local `tsx` binary produced valid JSON and stable exits:

| Scenario | Result |
| --- | --- |
| list, get, valid select, valid external status without Supabase | JSON `PERSISTENCE_UNAVAILABLE`, exit 6 |
| malformed command, missing required select/status fields, invalid limit | JSON `INVALID_INPUT`, exit 2 |
| malformed cursor | JSON `CURSOR_INVALID`, exit 7 |
| npm wrapper `npm run selections:list -- --selection-state selected --limit 2 --json` | npm 11 consumed flags as positional values; JSON `INVALID_INPUT`, exit 2; direct CLI is the valid Windows workaround documented by `NPM009` |

Successful persistence exit 0, offer-not-found exit 3, conflict exit 4, and persistence-failure exit 5 require the missing Supabase instance and remain unverified. No private evidence, email, CV, or application was used.

### Development review record

- Date: 2026-11-19 (America/Buenos_Aires).
- Commit: `22715a9` (`fix: harden offer selection and status validation`).
- Intended outcome: keep explicit catalog selections and externally reported status metadata truthful under invalid input, retries, and direct service-role table access.
- User or system problem: issue #33 required correcting implementation defects before persistence and UI gates could be trusted; the selected view also conflated unavailable/error states with an empty result.
- Changed scope: SQL validation and defense-in-depth constraints, Zod status vocabulary, selected-view state rendering, contract tests, and routed contract documentation.
- Owner module or layer: Radar Laboral catalog contract, Supabase migrations, local selected-offer client, and explorer rendering.
- Inputs and outputs: validated selection/status writes, version/idempotency fields, migration constraints, typed UI snapshots, and explicit loading/unavailable/error/empty/ready surfaces.
- Side effects: none outside the repository; no external message, application, database, Apify, scheduler, or connector action was executed.
- Public contract: selected and external status writes require real Supabase; `saved` remains a browser review marker; `reply_observed` is no longer an accepted reason code; direct table writes receive equivalent evidence checks.
- Test case IDs: TC-190 through TC-197 existing contract cases, TC-198, TC-199, TC-200, and TC-201.
- Existing capability check: inspected the selection client, explorer, `EmptyState`, saved marker owner, structured logging, tooltip wrapper, migrations, repository, API, CLI, routes, and tests.
- Why the capability was not reused: the prior selected-view branch had no distinct state renderer and the prior projection tables lacked equivalent direct-write checks; a small state helper and incremental migration are the narrow owners.
- Why the addition is not repetitive, redundant, ambiguous, or ownerless: `getSelectedViewState` owns only remote selection projection state; migration `0007` owns only defense-in-depth constraints for `0006` tables.
- Alternative rejected and reason: demo/localStorage fallback was rejected because it would claim persistence that does not exist; rewriting `0006` in place was rejected because applied migrations must remain replayable.
- Non-goals: CV, Gmail/Drive access, AI, personal scoring, sending applications, cron, Actions, Apify, public deployment, and mobile QA.
- Existing local owner or primitive inspected: `EmptyState`, `SaveJobButton`, `SelectOfferButton`, `Tooltip`, `src/lib/logging.ts`, and `offer-repository.ts`.
- Candidate source: `LOCAL`.
- Reuse decision: `REUSE` existing UI primitives and `CUSTOM` only for the state derivation and incremental SQL constraints.
- Generic work avoided: no new component library, toast, tooltip, storage layer, or duplicate repository was created.
- Maintenance owner: Radar Laboral catalog contract and UI owners; external evidence remains operator-owned.
- Dependency and accessibility impact: no dependency change; AX text exposes each state, action, disabled state, and separation from saved markers.
- Tooltip primitive and source: existing local Radix wrapper; no new tooltip was introduced.
- Toast policy and owner: no success toast; existing warning/error notification owner remains unchanged.
- Structured logging owner and event names: existing `src/lib/logging.ts`; no direct console logging added.
- Result presentation decision: existing offer cards plus `EmptyState`; cards preserve detail links and separate saved/selected controls, while state-specific empty surfaces prevent false data claims.
- Reviewer count: 2 assigned; one report received, one missing before shutdown.
- Reviewer A scope: architecture, modularity, tests, failures, gaps, simplification, readability.
- Reviewer B scope: intent, natural language, hierarchy, redundancy, ambiguity, comfort, UI/UX patterns.

### Desktop visual and console QA

- Local dev server ran on `http://localhost:3000` with default demo mode; no Supabase credentials were invented.
- CUA browser viewport was explicitly set to `1366x768` for fresh captures. Screens and AX state were inspected for `/jobs`, `/jobs?view=selected`, `/jobs?view=saved`, and `/jobs/fixture-1`.
- Explorer: demo provenance is visible, five catalog offers render, `Guardar` and disabled `Seleccionar` controls are distinct, and no overlap/clipping/hidden text was observed.
- Selected view: loading state visibly renders `Cargando selecciones`; after the unavailable response it renders `Selecciones no disponibles` and explicitly says saved markers are separate. It does not display demo offers as selected.
- Saved view: two saved offers render with `Seleccionadas (0)`, confirming saved markers do not populate the selected view.
- Detail view: original link, saved marker, disabled selection control, and `Requiere Supabase real` render without overlap.
- Browser console logs for warning/error levels were empty on the selected and detail smoke routes. The local Next server was stopped after the smoke.
- The intensive UI host receipt could not be produced by the environment, but the CUA viewport override and screenshots are direct 1366x768 evidence. Real-Supabase success/error UI and click-through selection persistence remain blocked by the absent instance.
- Mobile/responsive QA was intentionally skipped by repository scope.

### Independent review

- Reviewer `Volta` (architecture, SQL, CLI, tests, data flow, failures, gaps, simplification, readability): **PARTIAL/BLOCKED**. Confirmed catalog-only scope, local static gates, direct CLI JSON/error behavior, and the SQL null-state correction. Found the missing real Supabase/integration gate, coverage exclusion for repository/CLI, and the projection constraints gap. The latter was corrected with migration `0007` and a contract guard; runtime SQL verification is still pending.
- Reviewer `Epicurus` (product intent, language, hierarchy, accessibility, UI/UX): no report was returned before shutdown. This is reduced review coverage, not approval. The direct CUA visual evidence above is retained; no UI claim depends on the missing reviewer.
- No Impeccable review was run: the skill is not installed and there was no prior decision to use it; no installation or external dependency was authorized.

### Issues #28-#31 synthetic procedure analysis

- Synthetic contract checks are **PASS as documentation-only analysis**: the external operator boundary keeps CV, Gmail/Drive, sending, reply interpretation, retries, and permissions outside Radar Laboral; Radar records only explicit minimal verified status metadata.
- No external connector, mailbox, CV, application, or email operation was executed. Scenarios requiring those systems are **NOT RUN by design**, not simulated as successful.
- No procedure was converted into a Next.js route, AI integration, connector, scheduler, or application workflow. Issues #28-#31 remain external-operator procedures and are not closed by this repository run.

### Final disposition

`PARTIAL/BLOCKED` for #33, #18, and #19. Static code checks, demo behavior, CLI unavailable/error envelopes, desktop 1366x768 demo UI, and independent architecture review are evidenced. Critical real-Supabase migration, concurrency, idempotency, conflict, deletion, persistence, and success-path CLI gates are not proven. Keep #33, #18, and #19 open until the isolated Supabase test instance is available and the executable integration suite plus final review are completed. Legacy `applications`, evaluation fields, and `search_profiles` remain inert compatibility structures and were not deleted or populated.

## 2026-11-19 - Issue #33 real Supabase recovery, final corrections, and desktop QA

### Responsibility gate

- Owner: Radar Laboral.
- Reason: validate the catalog-owned selection projection, minimal externally reported status metadata, Supabase persistence, CLI operations, and the rendered explorer/detail surfaces for #18, #19, and #33.
- Out-of-scope check: no CV, Gmail/Drive access, personal scoring, application sending, recurring scheduler, GitHub Actions, live Apify/credits, ChatGPT-to-localhost bridge, or external message was used.
- Legacy `applications`, `evaluation`, `match_score`, and `search_profiles` remain compatibility-only structures. They were not populated, deleted, or reinterpreted as current postulations. An oferta laboral remains a listing; a postulación is an external submitted action and is not a Radar record.

### Environment recovery and migration evidence

- The first real Supabase attempt was blocked because Docker Desktop's Linux engine was stopped. Docker CLI was installed, the local Supabase CLI resolved as `3.2.0`, and the repository `supabase/config.toml` was intact.
- Docker Desktop was started, then `npx --yes supabase start` created the isolated `radar-laboral` stack using the current worktree label and ports from `supabase/config.toml`. Unrelated containers/worktrees were not reset or touched.
- `npx --yes supabase db reset` was executed only on this newly created Radar stack. It applied `0001_initial.sql` through `0010_offer_external_status_projection_consistency.sql`; no seed file was present. The reset output was successful.
- `0010` adds the incremental same-job event/projection foreign key, explicit direct-table requirements for non-null reasons and the `reply_received` email channel, and a trigger that compares status, channel, attempt, evidence, reason, observed time, and version. On updates it also requires the event's `previous_version` to equal the prior projection version and the new version to advance by one. This closes the gap where a same-job foreign key alone could still permit semantic divergence or a direct version rollback.
- `0008` makes the pgcrypto extension schema resolvable for the already-applied RPCs; `0009` hardens both `SECURITY DEFINER` functions to `search_path = pg_catalog, extensions` with all catalog relations explicitly qualified. `0007` remains unchanged in this worktree; its incremental composite same-job event foreign key and additional direct-write checks live in `0010`.

### Executable Supabase verification

| Command | Result | Evidence |
| --- | --- | --- |
| `docker desktop start --detach` | PASS | Docker engine became available; no unrelated stack was reset. |
| `npx --yes supabase start` | PASS | Isolated local Radar stack with project/worktree labels. |
| `npx --yes supabase db reset` | PASS | Migrations `0001`-`0010` applied in order. |
| `npx --yes supabase migration list` | PASS | Local migration inventory matched `0001`-`0010`; the verifier also queries `supabase_migrations.schema_migrations`. |
| `npm run verify:offer-selections` | PASS | Structured event: 5 synthetic jobs, 4 selected offers, 8 selection events, 3 status events, status version 3, one concurrent winner, 2 pagination pages, inactive listing, restricted deletion, RPC boundary, direct valid update, direct version rollback rejection, CLI exits `[0,2,3,4,5,6,7]`. |
| `npm run verify:supabase` | PASS | 1 persisted job, 2 source links, concurrent same-source and cross-source dedupe, read origin `supabase`. |

The live SQL inspection asserted 5 protected tables, RLS enabled on all 5, 0 policies, 6 restricted foreign keys, service-role RPC execution enabled, anonymous RPC execution disabled, `search_path = pg_catalog, extensions`, migrations `0001`-`0010` present in order, table grants present for the service boundary, and no `CREATE` privilege on `extensions` for `anon` or `service_role`. After synthetic rows existed, anonymous selection reads returned zero rows, anonymous insert returned `42501`, and anonymous RPC execution returned `42501`.

The verifier also covered first selection, same-key replay, new-key no-op without a second event, clear/reselect versions, stale-version conflict, idempotency-key conflict, concurrent first writes, missing/inactive offers, keyset pagination, current projection/history, independent `saved_jobs`, invalid RPC input, direct invalid evidence, same-job valid projection, valid direct projection update, cross-job foreign-key rejection, mismatched projection rejection, direct version rollback rejection, direct reply-channel/reason rejection, and restricted job deletion. Cleanup deletes projections, events, operation keys, saved markers, source links, jobs, and the synthetic source, then checks every affected table for residual rows.

### CLI verification

The real Supabase verifier runs the local `scripts/offer-cli.ts` subprocess with inherited real credentials and parses exactly one JSON line per case. `stdout` and `stderr` are checked for JSON/envelope version, empty stderr, and absence of secret/evidence-like data. Verified commands include:

- `list` page 1 and page 2 with `--limit 2`, a versioned cursor, and origin `supabase`.
- `select` no-op at current version, `status` transition to `cancelled`, and `get` of the persisted external status.
- exit 2 invalid input/evidence, 3 missing offer, 4 version/idempotency conflict, 5 persistence failure, 6 Supabase unavailable, and 7 invalid cursor.

### UI correction and rendered QA

- The selected action now says `Seleccionar para revisar` / `Quitar de seleccionadas`; it no longer conflates a catalog selection with a postulación.
- `Seleccionadas` derives its label from one remote snapshot: loading shows `Seleccionadas (cargando…)`, unavailable/error do not show a false zero count, and the unavailable/error surfaces remain reachable for retry/recovery. `EmptyState` exposes `status` or `alert` live-region semantics for those states.
- A real browser run used Chrome with a measured `1366x768` viewport. It created one synthetic Supabase offer, then verified: select (HTTP 200), reload persistence, selected view, empty saved view, clear, reselect, and detail view with the selected control visible. The synthetic source/job and its three operation keys were removed by exact ID/slug afterward; post-cleanup counts were zero.
- Captures inspected in the run covered the real explorer, selected view, detail view, demo loading state, demo selected-unavailable state with `No disponible`, and demo detail view. No overlap, clipping, stale image, hidden action text, irrelevant application copy, or browser warning/error logs were observed; the final demo capture reported zero console warnings/errors. The first real click exposed the local-origin defect below; after the fix the same interaction completed with `PUT 200`.
- The browser viewport is exact and the visual/interaction QA is complete for the supported desktop surface. The host-owned Intensive UI Questioning receipt could not be generated in this environment, so the skill receipt itself remains `PARTIAL/UNVERIFIED`; no screenshot claim depends on that missing host trace. Mobile/responsive QA remains intentionally out of scope.

### Source changes and regression coverage

- `scripts/verify-offer-selections-supabase.ts` is the executable real-database gate and is exposed through `npm run verify:offer-selections`.
- `src/components/selected-offers-client.ts` and `src/components/selected-offers-client.test.ts` add the truthful selected-tab label derivation and `TC-204`.
- `src/components/selected-offers-client.ts` and `src/components/selected-offers-client.test.ts` also keep the selected result counter truthful during loading/unavailable/error states (`FE007`).
- `src/components/select-offer-button.tsx`, `src/components/job-explorer.tsx`, and `src/components/ui.tsx` correct catalog terminology and live-region semantics.
- `src/app/api/offer-selections/route.ts` now accepts only loopback aliases on the same protocol/port, fixing the reproducible `127.0.0.1`/`localhost` normalization mismatch while preserving external-origin rejection; `TC-206` covers it.
- `supabase/migrations/0010_offer_external_status_projection_consistency.sql` and the executable verifier cover the direct projection/event consistency contract, including a valid update, a rejected version rollback, and a rejected non-initial insert. `TC-205` covers the migration's static contract.
- `src/components/ui.test.tsx` covers `TC-207` for `role`/`aria-live` on loading and error EmptyState surfaces; `src/app/api/offer-selections/route.test.ts` covers `TC-208` for the IPv6 loopback alias.
- Reusable errors were recorded: `SB007` (pgcrypto search path), `SB008` (idempotency replay fixture), `SB009` (projection/event semantic divergence), `AG012` (demo/Supabase environment leakage), `FE006` (local-origin alias rejection), `FE007` (false selected count), `PS009` (PowerShell response-reader mismatch), `PS010` (PowerShell glob syntax), `RUNTIME012` (ambiguous locator), and `RUNTIME013` (unsupported Chrome visibility option). Existing `AG006` was followed by keeping typecheck/build serial.

### Final serial gate

- `npm run validate:conventions`: PASS, 106 files scanned.
- `npm run lint`: PASS.
- `npm run typecheck`: PASS.
- `npm test`: PASS, 35 files and 173 tests.
- `npm run test:coverage`: PASS, configured gate at 100%: 808/808 statements, 813/813 branches, 158/158 functions, 629/629 lines.
- `npm run build`: PASS, Next.js 16.4.6.
- `npm run demo:validate`: PASS, 5 demo offers and 3 sources.
- The final static and integration reruns were performed after the counter and version-trigger changes; no prior evidence was reused as a substitute.

### Independent review and issue-28/31 boundary

- `Gauss` completed the product/UI review and found copy drift, selected-tab loading/error count ambiguity, and missing live-region semantics. Those findings were corrected and covered by the current copy/state changes and rendered run.
- `Hilbert` completed the architecture/test review of the hardened verifier and identified the exact gaps later addressed by `0010`, migration-order/RLS/grant assertions, cleanup post-checks, inactive writes, projection tests, CLI 5/6 coverage, the selected counter, and version continuity. Its final read-only pass returned `PASS técnico`; only publication packaging remained pending.
- `Hegel` supplied the final static review report. Its initial P0/P1/P2 findings were actionable and were corrected in the current worktree. `Hilbert` supplied the architecture/test review and its final read-only pass returned `PASS técnico`; only non-blocking P2 packaging/documentation notes remain.
- Issues #28-#31 were analyzed synthetically as external operator procedures only. No procedure was converted into Radar integration; no AI, mailbox, CV, application, connector, scheduler, Apify, or external-message operation was run.

### Final development review record

- Date: 2026-11-19.
- Commit: `b77ea16` (implementation and validation commit; the documentation closure commit follows from this detached worktree).
- Intended outcome: finish the catalog-only selection and externally reported status validation for #18, #19, and #33 with a reproducible local Supabase gate and truthful desktop UI states.
- User/system problem: previous evidence did not prove the live migration path, concurrent/idempotent writes, CLI error contracts, or the separation between selected and saved offers.
- Changed scope: selection/status verification, incremental SQL hardening, local-origin validation, selected-view copy/accessibility, executable integration verifier, error memory, and test inventory only.
- Owner module or layer: Radar Laboral catalog repository, Supabase migrations, local CLI, API boundary, and explorer/detail UI.
- Public contract: catalog selection and minimal external status metadata only; no application submission or private applicant data.
- Test case IDs: TC-190 through TC-208 plus the executable Supabase verifier.
- Existing capability check: inspected the existing repository, local Tooltip/EmptyState/Icon owners, Supabase RPC contract, and saved-job storage before adding code. Reused the existing selection repository, button, tab, EmptyState, structured logging, and migration sequence; no duplicate library or UI owner was added.
- Reuse decision: `REUSE` existing UI primitives and repository contracts; `CUSTOM` only for the migration verifier and the selected-state label helpers.
- Maintenance owner: `src/lib/jobs/offer-repository.ts` for catalog writes, `scripts/verify-offer-selections-supabase.ts` for live integration coverage, and `src/components/job-explorer.tsx` for rendered selection state.
- Dependency/accessibility impact: no new dependency; Radix Tooltip and existing notification/logging owners remain unchanged. Loading/unavailable/error EmptyState surfaces expose explicit live-region semantics.
- Reviewer count: 2 mandatory read-only reviewers.
- Reviewer A: Hilbert, architecture, SQL/data flow, tests, failure gaps, simplification, and readability.
- Reviewer B: Gauss, product intent, language, hierarchy, redundancy, ambiguity, and UI/UX clarity.
- Reviewer reports received: both concrete reports received; Hilbert's final pass returned `PASS técnico`, and Hegel's additional static report was also inspected. Findings were either fixed or explicitly accepted as non-blocking with evidence.

| ID | Severity | Finding | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| R-001 | P1 | Already-applied `0007` had been at risk of being modified instead of upgraded incrementally. | Fixed: `0007` is byte-identical to `HEAD`; the composite FK/direct checks are in `0010`. | `git diff --quiet -- supabase/migrations/0007_offer_external_status_defense_in_depth.sql`; fresh reset `0001`-`0010`. |
| R-002 | P1 | SQL `CHECK` expressions could accept `channel=NULL` through three-valued logic. | Fixed with explicit non-null conditions and direct Gmail/reply NULL tests. | `0010`; `npm run verify:offer-selections`. |
| R-003 | P1 | Selected view could show a false numeric zero before remote state was ready. | Fixed with `Consultando…`/`No disponible` labels and unit coverage. | `FE007`; TC-204; final Chrome capture at `1366x768`. |
| R-004 | P1 | Direct projection writes could roll back or start above version one. | Fixed with update monotonicity and initial-insert continuity guards; valid and invalid paths are exercised. | `0010`; verifier direct update and non-initial insert cases. |
| R-005 | P1 | Generated Supabase state included a possible secret-bearing `.temp` artifact before publication. | Fixed by stopping the isolated stack, deleting exact generated files/directories, and verifying both paths absent. | `Test-Path` checks returned `False`; `git status --untracked-files=all`. |
| R-006 | P2 | `0008` and `0009` both touch the function search path. | Accepted as intentional upgrade history: `0008` repairs the already-applied digest path, while `0009` immediately tightens the final SECURITY DEFINER path. | Migration list `0001`-`0010`; SQL inspection of final `pg_catalog, extensions`. |
| R-007 | P2 | The executable verifier remains a large, single script. | Accepted as a non-blocking maintenance follow-up; it is currently the auditable end-to-end gate and passed all required cases. | `scripts/verify-offer-selections-supabase.ts`; structured PASS event. |

- Final commands: conventions, lint, typecheck, unit tests, coverage, build, demo validation, Supabase reset/migration list, `verify:offer-selections`, `verify:supabase`, exact Chrome visual QA, diff/secret/temp inspection.
- Final results: all required commands PASS; visual QA PASS at `1366x768`; review findings resolved/accepted; no forbidden external workflow was executed.
- Intentionally skipped: mobile/responsive QA remains out of scope under the current delivery contract; host-owned Intensive UI Questioning receipt was unavailable, so that receipt is `PARTIAL/UNVERIFIED` even though the exact desktop browser evidence exists.

### Final gate status at this checkpoint

This section supersedes the earlier blocked checkpoint above. The real Supabase, SQL, concurrency, idempotency, history, inactive-offer, deletion, CLI, demo, and exact desktop evidence are present. The implementation is published as `b77ea16` with documentation at `8e60c97`; GitHub verification confirmed #33, #18, and #19 closed with reason `completed` on 2026-11-19. The host receipt limitation and intentionally skipped mobile scope remain documented non-blocking gaps.

## 2026-11-19 - Issues #28-#31 external operator procedures and synthetic gate

### Responsibility gate

- Owner: Radar Laboral for catalog boundaries and documentation; the operational actions belong to an external operator with separately verified permissions.
- Reason: make selected-offer consultation, external preparation, response reconciliation, error memory, and safe resumption executable without moving CV, Gmail, Drive, sending, or application management into Radar.
- Out-of-scope check: no CV, Gmail/Drive connector, personal scoring, application sending, recurring scheduler, GitHub Actions, live Apify/credits, ChatGPT-to-localhost bridge, mailbox scan, or external message was used.

### Documentation corrections and contract reconciliation

- Updated `README.md`, `Agent/README.md`, and `AGENTS.md` to replace the stale claim that #18/#19 selection/status validation was still pending. The history remains in `test_case.md` and the routed selection contract.
- Expanded `Agent/core/external-operator-boundary.md` with capability separation for Codex-local versus ChatGPT connectors, the real `list`/`select`/`get`/`status` commands, exact persisted status vocabulary, external-only transient labels, procedures for #28-#31, response mapping, recovery rules, and synthetic examples.
- Added `Agent/tools/external-operator-simulation.ps1` and routed it from `Agent/tools/README.md`. The tool is in-memory only and does not change `src/`, `scripts/`, `supabase/`, the frontend, or any external system.
- Reconciled obsolete proposals: `applications:get`, `applications:record`, and conceptual states such as `preparing`, `draft_ready`, `authorized`, `unknown_send_outcome`, and `sent_but_not_recorded` are not Radar database states or commands. They remain external/transient procedure labels only.

### Executable evidence

| Command | Result | Evidence |
| --- | --- | --- |
| `pwsh -NoProfile -File Agent/tools/external-operator-simulation.ps1 -Scenario all` | PASS | JSON version 1, `simulationOnly=true`, 28/28 cases, `sideEffects=[]`, `externalActions=0`, `radarWrites=0`. |
| `pwsh -NoProfile -File Agent/tools/external-operator-simulation.ps1 -Scenario preflight` | PASS | 11 preflight cases: real origin, demo blocking, selection/active checks, capability separation, outage honesty, CV/recipient gates, draft-only behavior, and authorization gate. |
| `pwsh -NoProfile -File Agent/tools/external-operator-simulation.ps1 -Scenario recovery` | PASS | 8 recovery cases: idempotent replay, conflicting key, timeout reconciliation, failed catalog write, version conflict, hostile content, and redacted memory. |
| `npx tsx scripts/offer-cli.ts list --selection-state selected --limit 2 --json` without Supabase | PASS as negative-path evidence | Exit 6, exactly one JSON line, `PERSISTENCE_UNAVAILABLE`; no fabricated selected offers. |
| `npm run selections:list -- --selection-state selected --limit 2 --json` on Windows/npm 11 | EXPECTED LIMITATION | Exit 2 with invalid-input and an additional npm envelope; direct `npx tsx` is the documented clean-JSON path. Reproduced in NPM009. |

The first simulator run also reproduced `PS012` (a scalar PowerShell pipeline result has no `.Count` under `StrictMode`); wrapping cardinality-sensitive results in `@(...)` fixed it, and all three simulator scenarios were rerun.

The real Supabase CLI and status contract were not changed in this documentation/tooling slice; the live database evidence for #18/#19/#33 remains recorded in the preceding 2026-11-19 section. No external connector capability is claimed from the synthetic run.

### Issue acceptance matrix

| Issue | Procedural/synthetic result | Boundary and remaining claim |
| --- | --- | --- |
| #28 | PASS: preflight, capability matrix, real CLI consultation, pagination checks, selected/inactive handling, and consult-to-result synthetic flow are documented. | No claim that ChatGPT web can reach localhost or that a connector exists in every session. |
| #29 | PARTIAL: CV/recipient validation, draft-only preparation, explicit authorization, evidence-only status reporting, and no-send simulation are documented. | The required real vacancy/CV read-and-draft step remains blocked; no real CV was read and no email or application was sent. |
| #30 | PASS: human reply, auto-reply, bounce, rejection/interview distinction, wrong thread, pre-send, same-subject, and no-reply simulations are documented. | No mailbox was searched; `reply_received` remains a correlated observation, not acceptance or rejection. |
| #31 | PASS: memory separation, idempotency/version recovery, timeout handling, failed catalog write, hostile content, and resumable synthetic cases are documented. | No personal history or external audit trail was stored in `Agent/error-memory`. |

### Independent review

- Feynman completed a bounded read-only re-review after corrections and returned `PASS`. It confirmed command/status alignment with `offer-contract.ts` and `offer-cli.ts`, PowerShell exit-code and pagination checks, explicit simulation-only output, and no remaining concrete findings.
- Huygens and Meitner were requested as additional read-only reviewers but returned no report before shutdown. They are not counted as approval; coverage is recorded as reduced/`PARTIAL`, while Feynman's concrete final report is the available independent review.

### Development review record

- Date: 2026-11-19.
- Commit: pending publication of this documentation/tooling slice.
- Intended outcome: provide a reusable external-operator playbook that uses only the implemented Radar contract and proves its safety rules with synthetic, no-side-effect execution.
- User or system problem: previous #28-#31 notes mixed proposed application commands and conceptual states with the actual selection/status CLI, and did not provide an executable simulation.
- Changed scope: root/Agent routing references, external operator procedure documentation, one in-memory PowerShell simulator, npm 11 error memory, and test evidence only.
- Owner module or layer: `Agent/core/external-operator-boundary.md`, `Agent/tools/external-operator-simulation.ps1`, and routed documentation.
- Inputs and outputs: synthetic catalog records and operator classifications in; one versioned JSON simulation envelope out. No private data or external system input/output.
- Side effects: none; `sideEffects=[]`, `externalActions=0`, and `radarWrites=0`.
- Public contract: exact `offer-cli.ts` commands and the six persisted external statuses from `offer-contract.ts`; external-only labels remain transient.
- Test case IDs: OPS-001 through OPS-028, plus CLI-NEG-001 and CLI-WIN-001.
- Existing capability check: inspected `package.json`, `scripts/offer-cli.ts`, `src/lib/jobs/offer-contract.ts`, the selection contract, and existing external boundary before extending the playbook.
- Reuse decision: `REUSE` the implemented CLI/status contract; `CUSTOM` only for a deterministic documentation-side simulator because the external workflow is intentionally not a Radar runtime.
- Reviewer count: 1 completed independent bounded review; two additional requested reviewers returned no report and are recorded as reduced coverage, not approval.
- Reviewer report received: Feynman final re-review returned `PASS` after all five findings were fixed.

| ID | Severity | Finding | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| R-OPS-001 | P1 | The #28 example did not validate all returned catalog fields or pagination safety. | Fixed with required-property, version, limit, cursor-advance, and duplicate-ID checks. | `external-operator-boundary.md`; Feynman re-review. |
| R-OPS-002 | P1 | CLI examples did not preserve or assert process exit codes. | Fixed with `Invoke-RadarCli` and exact-one-JSON-line checks. | Direct CLI negative-path run; Feynman re-review. |
| R-OPS-003 | P1 | Synthetic output could be mistaken for a real authorization or Radar status. | Fixed with `simulationOnly`, `candidateRadarStatus`, `persisted=false`, and zero side-effect counters. | 28-case simulator output; Feynman re-review. |
| R-OPS-004 | P2 | npm wrapper equivalence needed source verification. | Fixed by documenting the `package.json` mapping and the reproduced npm 11 limitation. | `package.json`, NPM009, CLI-WIN-001. |

- Final status for this documentation/tooling slice: `PASS` for the procedure and synthetic contract, with no claim of live external connector access. Reviewer coverage remains reduced because two optional follow-up reports were unavailable.

### Final disposition for this slice

The documentation and synthetic procedure criteria for #28, #30, and #31 are complete and do not add Radar runtime behavior. #29 remains open because its acceptance text also asks for evaluation with a real vacancy in read/draft mode; no authorized CV or external connector was available, and no real external action was attempted. No issue is closed by a simulated external action. Any closure comment must keep that distinction explicit.

## 2026-11-19 - Issue #34 real synthetic assertions and #29 blocked disposition

### Responsibility gate

- Owner: `Radar Laboral` for the catalog boundary and deterministic procedure tooling; external preparation remains owned by an operator with separately verified permissions.
- Reason: replace the 23 unconditional simulator case results with executable synthetic inputs, decisions, and observed results, while recording the real blocker for #29 without inventing an offer or CV.
- Out-of-scope check: no CV, Gmail/Drive, personal scoring, application sending, recurring scheduler, GitHub Actions, live Apify/credits, mailbox access, or external message was used.

### Issue #34 correction

- Intended outcome: every one of the 23 formerly fixed `Add-Case ... $true` branches must fail when its synthetic decision or result is wrong.
- Changed scope: `Agent/tools/external-operator-simulation.ps1`, `Agent/core/external-operator-boundary.md`, and reusable error memory only. No Radar runtime, route, migration, or UI was changed.
- The simulator now models offer-origin/selection/active gates, independent capability probes, persistence outage behavior, CV and recipient preparation gates, draft-only preparation, explicit authorization, message/thread correlation, automatic replies, bounces, unsupported rejection/interview meanings, idempotency, conflicting keys, timeout reconciliation, failed catalog recording, optimistic-version conflicts, hostile content, and redacted memory.
- The synthetic state tracks modeled catalog writes separately from real side effects. It emits `simulationOnly=true`, `sideEffects=[]`, `externalActions=0`, and `radarWrites=0`; no network, mailbox, CV, or sender is called.
- Recipient validation rejects missing/blank references, unsupported channels, unverified records, and records without an official ATS/company/operator source. Thread correlation checks thread/header identity, sender, recipients, and time.
- Recovery covers confirmed and unconfirmed timeout evidence, retries only the catalog write, and replays that write through the same idempotency receipt without incrementing the modeled write count.
- Reusable errors recorded: `PS013` (PSCustomObject/IDictionary parameter mismatch), `PS014` (OrderedDictionary has no `Clone()`), and `AG014` (modeled write counter must not be reported as a real Radar side effect).
- The first parallel final-gate attempt also reproduced `NPM010` (Vitest timeout under process contention); the isolated unit and coverage runs passed and the reusable prevention was recorded.

### Executable evidence

| Command | Result | Evidence |
| --- | --- | --- |
| `pwsh -NoProfile -File Agent/tools/external-operator-simulation.ps1 -Scenario all` | PASS | 28/28 cases; `failed=0`, `externalActions=0`, `radarWrites=0`, `sideEffects=[]`. |
| `npm run external-operator:simulate` | PASS | Repository script wrapper produced the same 28/28 result and zero side-effect counters. |
| `pwsh -NoProfile -File Agent/tools/external-operator-simulation.ps1 -Scenario preflight` | PASS | 11/11 cases; authorization, invalid recipient, missing CV, draft-only, outage, and origin gates are decision-backed. |
| `pwsh -NoProfile -File Agent/tools/external-operator-simulation.ps1 -Scenario recovery` | PASS | 8/8 cases; correlation recovery, retries, conflicts, persistence failure, hostile content, and redacted memory are result-backed. |
| `rg` scan of simulator `Add-Case` calls | PASS | 28 calls found; no `Add-Case "..." $true` fixed result remains. |
| `npm run validate:conventions` | PASS | 106 files scanned; structured convention event passed. |
| `npm run lint` | PASS | ESLint completed without errors. |
| `npm run typecheck` | PASS | TypeScript completed without errors. |
| `npm test` | PASS | 35 files, 173 tests passed in the isolated rerun. The first parallel attempt hit the recorded NPM010 timeout; it was not reused as evidence. |
| `npm run test:coverage` | PASS | 100% statements/branches/functions/lines for the configured 27 modules: 808/808, 813/813, 158/158, 629/629. |
| `npm run build` | PASS | Next.js 16.4.6 production build completed and generated the current route manifest. |
| `npm run demo:validate` | PASS | Canonical demo snapshot validated: 5 offers and 3 sources. |
| `git diff --check` | PASS | No whitespace errors after the final simulator, documentation, and package-script changes. |

### Issue #29 exact disposition

- Status: `BLOCKED` and remains open. No real/current selected offer was available from Radar in this checkout: `.env.local` was absent, and `npx tsx scripts/offer-cli.ts list --selection-state selected --limit 2 --json` returned one JSON error line with exit `6`, `PERSISTENCE_UNAVAILABLE`.
- `data/demo/jobs.json` was not used as a substitute because demo offers are not evidence of real, current Radar offers.
- No separately authorized CV or external CV connector was available in this session. Therefore no requirements comparison, CV adaptation, recipient verification, vacancy-specific message, or draft was created.
- No email, ATS form, or other application channel was contacted. No recipient was invented. No synthetic fixture is being presented as #29 completion.
- Do not close #29 from this repository change. Resume only after a real selected offer and an externally authorized CV are available, and keep any resulting draft outside Radar as required by the boundary contract.

### Review record

- Date: 2026-11-19.
- Commit: `bdaea56` (`fix: assert external operator simulation flows`).
- Intended outcome: make the issue #34 simulator executable and honest, and keep #29's missing external prerequisites explicit.
- User/system problem: the simulator could report passing cases without evaluating the behavior it claimed to protect.
- Changed scope: one in-memory PowerShell simulator, routed boundary documentation, reusable PowerShell/agent error memory, and test evidence only.
- Owner module or layer: `Agent/tools/external-operator-simulation.ps1` and the external-operator procedure documentation; no Radar runtime owner was changed.
- Inputs and outputs: synthetic catalog, authorization, message, retry, conflict, and persistence fixtures in; one versioned JSON envelope out.
- Side effects: none; the output asserts `sideEffects=[]`, `externalActions=0`, and `radarWrites=0`.
- Public contract: deterministic synthetic evidence only; it does not create a Radar selection/status, draft, postulation, email, or external authorization.
- Test case IDs: OPS-001 through OPS-028, CLI-NEG-001, and the issue #29 blocked-path evidence.
- Existing capability check: reused the existing external-operator procedure and status contract; no second collector, application owner, or external connector was added.
- Reuse decision: `REUSE` the existing simulator envelope, synthetic IDs, external-status vocabulary, and routed documentation; `CUSTOM` only the deterministic decision helpers needed to exercise the 23 previously fixed branches.
- Generic work avoided: no new application workflow, Gmail/Drive connector, CV store, sender, mailbox scanner, scheduler, or UI surface.
- Maintenance owner: external procedure tooling and its routed Agent documentation.
- Dependency and accessibility impact: no dependency, route, UI, tooltip, toast, or accessibility change.
- Structured logging owner and event names: none; the simulator emits JSON and does not add runtime diagnostics.
- Result presentation decision: JSON envelope, because the gate is a CLI/tool contract and must be machine-checkable.
- Reviewer count: 2 requested.
- Reviewer A scope: architecture, modularity, tests, failures, gaps, simplification, and readability.
- Reviewer B scope: intent, natural language, boundary, redundancy, ambiguity, and scope drift.
- Reviewer reports received: `Locke` (architecture/tests) and `Parfit` (product/boundary), both read-only. Their initial findings were fixed and rerun below; neither report was treated as permission for external action.
- Final reviewer outcome: `Locke PASS` and `Parfit PASS` after the corrections; no remaining findings were reported.

#### Reviewer findings and disposition

| ID | Severity | Finding | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| R-OPS-005 | P1 | Recipient validation did not distinguish a verified recipient from a valid, officially sourced channel/reference. | Fixed with `Get-RecipientDecision` and a blank/unsupported/unofficial synthetic recipient. | `Agent/tools/external-operator-simulation.ps1`; preflight 11/11. |
| R-OPS-006 | P1 | Response correlation did not validate sender and recipient participants. | Fixed by requiring opaque participant refs in addition to thread/header correlation. | `Agent/tools/external-operator-simulation.ps1`; response cases. |
| R-OPS-007 | P2 | Unknown send evidence had no negative reconciliation case. | Fixed with mismatched/unconfirmed evidence that remains `manual_action_required` with `retrySend=false`. | `31-timeout-reconcile`; recovery 8/8. |
| R-OPS-008 | P2 | Catalog-write recovery was not replay-tested for idempotency. | Fixed with a receipt ledger and a replay assertion that does not increment modeled writes. | `31-retry-catalog-write-only`; recovery 8/8. |
| R-OPS-009 | P2 | The side-effect counters were emitted but not asserted before output. | Fixed with `Assert-NoRealSideEffects`; nonzero real counters now fail the simulator. | `external-operator-simulation.ps1`; all/preflight/recovery runs. |
| R-OPS-010 | P2 | Capability separation was only a static map assertion. | Fixed with two independent synthetic probe calls and distinct probe IDs. | `28-capability-separation`; preflight 11/11. |
| R-OPS-011 | P2 | The reusable gate was only a manual PowerShell command. | Fixed by adding `npm run external-operator:simulate` while keeping it out of cross-platform hooks. | `package.json`, `Agent/tools/README.md`. |
| R-OPS-012 | P3 | A previous evidence section could be read as closing #29. | Fixed by changing the historical matrix to `PARTIAL` and adding the explicit current `BLOCKED` disposition. | `test_case.md` #29 matrix and current section. |

### Final disposition at this checkpoint

- Issue #34: `PASS`; the simulator gate, repository validations, and two read-only reviewer reports are complete.
- Issue #29: `BLOCKED`, remains open, and is not closed by synthetic evidence.
- Scope audit: no routes, UI text, database schema, or runtime catalog code changed. Legacy evaluation/application structures remain inert compatibility-only data; no new records or transitions were added. An `oferta laboral` remains a catalog listing, while a `postulacion` remains an external submitted action and is not represented by this simulator.

## 2026-11-19 - Data-first reviewed-link import implementation

Owner: Radar Laboral. Scope: explicit local import of short, human-reviewed job references with **no automated portal access**, no CV/email/Gmail/Drive, no browser control, no Apify live or scheduler.

Source changes:
- `src/lib/jobs/reviewed-import.ts`: strict versioned schema, HTTPS and source URL safety, no private posting bodies, 50-item cap, stable canonical URL hash, known published date only, shared `prepareJobBatch` / `dedupeJobs`.
- `scripts/import-reviewed-offers.ts`: `--file` in ignored staging directory, max 256 KB, symlink path check, preview-by-default, explicit `--persist` gated on Supabase mode and server config, safe structured JSON summary.
- `src/lib/jobs/reviewed-import.test.ts`: TC-200 to TC-207 deterministic contract/negative test fixtures, zero network.

**Current QA status: PARTIAL, LOCAL RUNTIME REQUIRED.** This change was prepared and published through the GitHub connector. No npm, Vitest, coverage, Next build, SQL, Windows/PowerShell or real browser/portal checks were executed in this session. The previously reported 173/173 tests are historical evidence for an earlier commit and do not establish PASS for these additions. The new module has targeted tests but is not currently part of the curated 100% coverage include list; do not interpret that gate as full-system coverage.

For acceptance: in PC checkout read `AGENTS.md` and routed docs; run conventions, lint, typecheck, Vitest, coverage, build and demo validation; verify missing, invalid, large, symlink-escaped, and non-staging paths; preview one synthetic batch and verify 0 network/DB writes; run on isolated local Supabase using a manually reviewed URL, verify stable URL, source `manual-review`, dedupe upon replay, and display without wrongly claiming live freshness. Obtain read-only reviewer report(s), amend error memory only for reproducible failures, update this log and the QA issue with exact command outputs before marking PASS.

Provider portal research (2026-11-19): LinkedIn https://www.linkedin.com/legal/user-agreement; Bumeran https://www.bumeran.com.ar/terminos-y-condiciones; Computrabajo https://ar.computrabajo.com/avisolegal/ . No code to automate restricted sites was authored.

### Data-quality correction in the same implementation checkpoint

Static inspection of the existing code discovered a provenance bug: unknown `postedAt` values could be stored as the 1970 sentinel; on DB null the catalog projection used `discovered_at` as though it were `published_at`. This change now writes unknown publication as SQL null and displays `No informada` rather than inventing a posting date. TC-208 covers an explicit null publication plus known discovery timestamp. A manual re-import with missing posting time must preserve an existing known publication date. See SB011.

QA status remains PARTIAL: local Supabase insert/update, date display at 1366x768 and the complete project gate were not executed in this GitHub-only authoring session; verify locally in issue #39.

## 2026-11-19 - Real acquisition checkpoint for #39, #36, #37 and #40

### Responsibility gate

- Owner: `Radar Laboral`.
- Reason: validate the assisted reviewed-link importer, collect current public offers through the existing native APIs, persist their catalog provenance in Supabase, and add a bounded allowlist for verified public ATS boards.
- Out-of-scope check: no CV, Gmail/Drive, personal scoring, application sending, recurring scheduler, GitHub Actions, live Apify/credits, restricted-portal scraping, or JSON-LD extraction was added.

### Issue #39: reviewed-link importer and publication-date provenance

- Preview command: `npx tsx scripts/import-reviewed-offers.ts --file data/agent-staging/reviewed-offers.json` returned `operation=preview`, `origin=local-file`, `received=1`, `unique=1`, `duplicates=0`, `persisted=0` and did not call the network or database.
- Real reviewed link: a public Greenhouse URL obtained from the authorized public board API was imported with `--persist`. The command returned `operation=persist`, `received=1`, `unique=1`, `duplicates=0`, `insertedOrUpdated=1`, source `manual-review`, host `job-boards.greenhouse.io`.
- Direct Supabase read confirmed `published_at=null` and `discovered_at=2026-11-19T19:20:50-03:00` for `Enterprise Account Manager`. The detail render showed `Publicado / No informada`; discovery/review time was not presented as publication time.
- `npm run verify:supabase` passed against the project-local stack with `jobs=1`, `sourceLinks=2`, `concurrentJobs=1`, `concurrentSourceLinks=1`, `readOrigin=supabase`.
- Invalid/unknown/private/local/secret URL, future date, item/size/path/symlink/non-JSON constraints remain covered by TC-200 through TC-208. The imported real link is evidence of a catalog listing, not a postulation.

### Issue #36: real native collection evidence

All corrected runs used the direct `npx tsx scripts/collect.ts` entry point because npm 11 can rewrite CLI flags on Windows; no demo snapshot was used as real evidence. Supabase persistence used the project-local stack and explicit `RADAR_DATA_MODE=supabase` configuration.

| Run | Sources/connectors | Received | Valid | Unique | Invalid | Duplicates | Failed | Persisted |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A: `Backend`, limit 5 | Remotive, Jobicy, Remote OK, Himalayas, Get on Board | 25 | 25 | 25 | 0 | 0 | 0 | 25 |
| B: `TypeScript`, Argentina, Remoto, limit 5 | Five native sources | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| C: `Fullstack`, Remoto, limit 5 | Remotive, Jobicy, Remote OK, Himalayas; Get on Board skipped | 15 | 15 | 15 | 0 | 0 | 0 | 15 |
| A repeated: `Backend`, limit 5 | Remotive, Jobicy, Remote OK, Himalayas, Get on Board | 25 | 25 | 25 | 0 | 0 | 0 | 25 |

- Run B was honestly `blocked`: all five current native connectors cannot apply the combined location/work-mode contract, so no provider request was made.
- Run C was `partial`: Get on Board was skipped for unsupported `workModes`; the other four connectors completed without provider failures. Remote OK returned zero matching records for this query, while the other three returned five each.
- Final local Supabase catalog after these runs and the importer/ATS evidence: `jobs=37`, `distinct canonical URLs=37`, `job_sources=37`, `distinct source identities=37`. Repeating the verified-board runs kept those totals unchanged, proving idempotent identity/deduplication at the database boundary.
- Source-run aggregation read from Supabase now separates new and updated rows: Remotive `3 runs / 15 fetched / 5 inserted / 10 updated / 0 errors`; Jobicy `3 / 15 / 9 / 6 / 0`; Remote OK `3 / 10 / 5 / 5 / 0`; Himalayas `3 / 15 / 8 / 7 / 0`; Get on Board `2 / 10 / 5 / 5 / 0`; Greenhouse GitLab `2 / 2 / 1 / 1 / 0`; Greenhouse Asana `2 / 2 / 1 / 1 / 0`; Lever Caseware `2 / 2 / 1 / 1 / 0`; Ashby Linear `2 / 2 / 1 / 1 / 0`. `fetched` is provider output and inserted/updated are actual persistence outcomes for each recorded source run.
- Quality limitation: Remotive, Jobicy and Himalayas accepted broad provider search results whose titles were not all exact query matches in a live `Fullstack` response. Their documented query semantics remain partial; the catalog records provenance but does not claim exact keyword relevance beyond the connector contract.
- Data quality: native records with provider publication dates retained them; the two Greenhouse records and the manually reviewed record had `published_at=null`, which now renders `No informada`.
- Provider limitations: Remotive is a remote-only public API and its search is broad; Jobicy is a single-page seven-day feed with partial keyword/location semantics; Remote OK is a remote feed with local query matching and no validated location parameter; Himalayas applies a public query/country request but still requires local quality review; Get on Board was usable for the baseline but did not support the combined `workModes` filter and was skipped in Run C. None of these limitations was hidden by presenting the result as exact matching.

### Issue #37: more verified company boards

- Added the typed local registry `src/lib/jobs/verified-ats-boards.ts` with provider, company label, board slug, official careers URL, verification source, verified date, active state, and last queried date.
- The shared CLI/settings parser accepts `verified:gitlab`, `verified:asana`, `verified:caseware` and `verified:linear`. Bounded public probes measured `gitlab=3,863,357`, `asana=1,756,208`, `caseware=18,524` and `linear=448,777` bytes; real Greenhouse and mixed Lever/Ashby runs each returned `2 received / 2 valid / 2 unique / 0 invalid / 0 duplicates / 0 failed / 2 persisted`. Repeats did not increase the final 37-row catalog.
- `verified:stripe` (`6,062,011` bytes) and `verified:cloudflare` (`8,906,036` bytes) are recorded inactive because they exceed the local 4 MB response bound. They are not falsely presented as configured successes. The historical Lever demo board is not in the product registry.
- Existing fixed-host ATS behavior, filters, limits, redirects and per-board failure isolation remain owned by the existing connector. No arbitrary URL fetch or restricted portal extraction was introduced.

### Issue #40: SmartRecruiters evaluation

- Official public Posting API probe for company identifier `smartrecruiters`: list HTTP 200 with one active posting; detail HTTP 200 with posting metadata and public URLs.
- Feasible design: per-company public list/detail API, `destination=PUBLIC`, bounded pagination/response size, fixed host allowlist, local normalization/filtering, and source provenance. There is no global discovery path in scope.
- Deferred: no connector was added yet. The partner publication feed requires `X-SmartToken`, and Application API endpoints would create applications; both are outside the catalog boundary. A dedicated contract, registry entry, rate-limit tests and persisted QA run are still required.

### Issue #38

No new JSON-LD extraction was added. The existing staging-only parser remains outside the planner; any future expansion stays limited to corporate pages where the access method is explicitly allowed and must reuse the reviewed importer for structured handoff. No prohibited scraping or portal restriction bypass was implemented.

### Validation evidence for this checkpoint

| Command | Result |
| --- | --- |
| `npx vitest run src/lib/jobs/verified-ats-boards.test.ts src/lib/connectors/ats.test.ts src/lib/jobs/search-contract.test.ts src/lib/jobs/collection-command.test.ts src/lib/jobs/collection-service.test.ts` | PASS, 37 tests (initial registry/collection fix) |
| `npm run validate:conventions` | PASS, 111 files scanned |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm test` | PASS, 37 files and 189 tests |
| `npm run test:coverage` | PASS, 100% statements/branches/functions/lines, 28 modules fully covered |
| `npm run build` | PASS, Next.js 16.4.6 route manifest generated |
| `npm run demo:validate` | PASS, 5 demo offers and 3 demo sources; not real evidence |
| `npm run verify:supabase` | PASS, local stack; includes `unknownPublication=true`, concurrent dedupe and repository read |
| `git diff --check` | PASS |
| Desktop detail smoke | PARTIAL: rendered persisted offer showed `No informada`; exact 1366x768 measurement was unavailable after the controlled browser surface stopped |

### Review record

- Date: 2026-11-19.
- Implementation commit: `258b9f9` (`fix: validate real catalog acquisition`), published to `origin/main` with documentation commit `d17eeac`.
- Intended outcome: make real catalog acquisition and assisted import evidence reproducible, preserve publication-date provenance, and add only bounded verified-board configuration.
- User/system problem: the real collection path had a double-parse bug for normalized all-enabled criteria, the importer needed live persistence/date proof, and company-board configuration had no verified local registry.
- Changed scope: collection-service parsed-criteria entry point, CLI/manual runner wiring, common publication-date normalization, per-source persistence receipts, typecheck correction in the root layout, verified ATS registry/parser/tests, routed ATS documentation, and reusable Supabase/PowerShell error memory. No application workflow or UI design was added.
- Owner module or layer: `src/lib/jobs`, `src/lib/connectors`, `scripts/collect.ts`, Supabase catalog persistence, and routed Agent documentation.
- Inputs and outputs: technical search criteria, public provider responses, reviewed public job URL, normalized catalog rows, source links and source runs. No applicant data.
- Side effects: bounded public GETs and explicit local Supabase catalog writes requested by the user; no external submissions or messages.
- Public contract: five native public providers, optional verified ATS aliases, strict reviewed-link import, nullable unknown publication date, and provenance-first persistence.
- Test case IDs: TC-013, TC-200 through TC-214, plus the real-run evidence above.
- Existing capability check: reused `executeCollection` planning, `parseSearchCriteria`, existing ATS connectors, Supabase repository/upsert, `prepareJobBatch`, and the existing settings contract. The new parsed-criteria entry point avoids re-parsing an already normalized contract; the registry only resolves aliases and does not create a second connector.
- Reuse decision: `REUSE` existing connector/parser/persistence owners; `CUSTOM` only the small typed verified-board registry and parsed-criteria execution boundary.
- Generic work avoided: no scraper, browser automation, Apify actor, scheduler, SmartRecruiters application endpoint, CV flow, Gmail/Drive connector, or new visual primitive.
- Maintenance owner: Radar Laboral catalog and connector layers.
- Dependency and accessibility impact: no dependency or visible interaction change; the existing Radix tooltip/toast/logging owners remain unchanged.
- Reviewer count: 2.
- Reviewer A scope: architecture, modularity, tests, failures, gaps, simplification and readability.
- Reviewer B scope: intent, language, hierarchy, redundancy, ambiguity and scope drift.
- Reviewer reports received: Reviewer A returned `NO-GO/PARTIAL` with findings on date integrity, persistence metrics, board provenance, and documentation; Reviewer B returned `PARTIAL` with the same evidence gaps plus ATS-family coverage and CLI/UI communication. Findings were triaged below. Both reports were read-only and no report was treated as authorization for external actions.

#### Reviewer findings and disposition

| ID | Severity | Finding | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| R-DATA-001 | P1 | Remote OK, Remotive and Jobicy could invent or pass invalid publication dates. | Fixed with shared `asPublicationDate`; absent/invalid values map to the unknown sentinel, never discovery time. | `src/lib/connectors/contracts.ts`; TC-013 and TC-213. |
| R-DATA-002 | P1 | `source_runs` used valid count as inserted count and lost new/updated semantics. | Fixed with per-source persistence summary and `inserted_count`/`updated_count` receipts; clean local reset and rerun verified the aggregates. | `src/lib/supabase/admin.ts`; final Supabase source-run table above. |
| R-DATA-003 | P1 | ATS source runs collapsed multiple boards under one provider slug. | Fixed by recording board connector IDs as source-run slugs while keeping job source family stable. | `source_runs` entries `greenhouse:global:gitlab`, `greenhouse:global:asana`, `lever:global:caseware`, `ashby:global:linear`. |
| R-DATA-004 | P1 | Registry initially covered only Greenhouse active boards. | Fixed by adding active Caseware/Lever and Linear/Ashby records, each with live HTTP 200 probes and persisted repeat runs. | `verified-ats-boards.ts`; #37 real-run evidence. |
| R-DATA-005 | P2 | Verified aliases were not discoverable in README. | Fixed by documenting active aliases and inactive behavior in README and routed ATS docs. | `README.md`; `Agent/core/public-ats-boards.md`. |
| R-DATA-006 | P2 | Historical Lever demo could be mistaken for a product board. | Fixed by removing it from the product registry and documenting it as historical only. | `verified-ats-boards.ts`; routed ATS docs. |
| R-DATA-007 | P2 | 429 state, transactional multi-source persistence, and dedupe-by-URL metrics need separate contracts. | Deferred and recorded as known gaps; current runs preserve provider failures and `Retry-After`, while no unsupported `rate_limited` schema or unsafe transactional claim was added. | Connector contract, source-run schema, and final limitations. |
| R-DATA-008 | P2 | Exact 1366x768 visual measurement was unavailable after the controlled browser surface stopped. | Accepted as `PARTIAL`; the persisted detail was still inspected and showed `No informada`, with no observed overlap or clipping. | Visual smoke evidence and final status. |

### Final status

`PARTIAL`: final code/data gates and two read-only reviews passed after the corrections; #39, #36 and #37 have real local persistence evidence, while #40 remains an explicit evaluation and exact 1366x768 visual measurement is still a known gap.

## 2026-11-20 - Operational broad public acquisition run

### Responsibility gate

- Owner: `Radar Laboral`.
- Reason: collect, validate, normalize, deduplicate and prepare current public software-development offers for the catalog.
- Out-of-scope check: no CV, Gmail/Drive, personal scoring in Radar, application sending, recurring scheduler, GitHub Actions, restricted-portal scraping, Apify Actors or paid credits.

### User story and environment

The verified story was: explicit manual CLI criteria -> existing public connectors -> Zod validation/normalization/deduplication -> catalog batch -> optional Supabase persistence -> local catalog UI.

- `AGENTS.md`, `README.md`, `Agent/README.md`, `Agent/INDEX.md`, routed collection/ATS/import/UI/quality/security documents, `test_case.md`, and relevant error memory were read before execution.
- `git status --short --branch` showed `main...origin/main` with pre-existing untracked `evidence/`; that directory was preserved.
- `.env.local` was absent and no `RADAR_*`, `SUPABASE_*` or `APIFY_*` environment variables were present.
- The Supabase CLI was not installed. The running Docker stack was named `mini-erp`; it was not used because it is unrelated to this repository.
- No migration, reset, database write, or destructive command was run.

### Current public collection

All runs used direct `npx tsx scripts/collect.ts` to avoid the known npm 11 Windows flag-forwarding behavior. The native public sources were Remotive, Jobicy, Remote OK, Himalayas and Get on Board. Each staged batch reported zero invalid records and zero within-batch duplicates.

| Query | Received | Valid | Unique | Invalid | Duplicates |
| --- | ---: | ---: | ---: | ---: | ---: |
| Backend | 50 | 50 | 50 | 0 | 0 |
| Full Stack Developer | 44 | 44 | 44 | 0 | 0 |
| React TypeScript | 46 | 46 | 46 | 0 | 0 |
| ERP Developer | 37 | 37 | 37 | 0 | 0 |
| Backend .NET | 36 | 36 | 36 | 0 | 0 |
| Software Engineer | 50 | 50 | 50 | 0 | 0 |
| API Integration | 50 | 50 | 50 | 0 | 0 |
| Freelance web developer | 16 | 16 | 16 | 0 | 0 |

Native query totals were 329 valid records across eight searches. The batches contained 187 distinct canonical URLs after cross-query comparison. Cross-query repetition is expected; it is not a persistence count.

Source totals across those batches were: Remotive 80, Jobicy 65, Remote OK 46, Himalayas 75, and Get on Board 63. The broad set contained 309 remote and 20 hybrid normalized records. A simple location-text scan found 61 records mentioning Argentina, including multi-country lists; this is not proof of legal hiring eligibility.

### Verified ATS coverage

The existing active aliases were queried with `Engineer`, `limit=10`, selected source mode and public API only:

- Greenhouse `verified:gitlab` and `verified:asana`.
- Lever `verified:caseware`.
- Ashby `verified:linear`.

Result: 40 received, 40 valid, 40 unique, 0 invalid, 0 duplicates, and 0 connector failures. ATS records without a published date retain the unknown-date sentinel and must render as `No informada`; no observation timestamp was substituted.

### Remote preference and repeatability

- `Full Stack Developer` with `workModes=Remoto` returned 34 valid and unique records from four exact-capable native connectors. Get on Board was explicitly skipped because it cannot apply that work-mode filter exactly.
- Repeating the unfiltered `Full Stack Developer` query returned 44/44 URLs overlapping the first run, with zero first-only and zero repeat-only URLs. This supports provider repeatability and collection deduplication only; no database idempotency claim is made.
- Provider keyword semantics remain partial for Remotive, Jobicy and Himalayas where documented by the routed connector contract. The report must not call every broad result an exact query match.

### Persistence and rendered application verification

- A direct non-staged `Backend .NET`, `limit=1` run completed with `received=5`, `valid=5`, `unique=5`, `failed=0`, `persisted=0`, followed by `collect.persistence_skipped` with reason `supabase_mode_or_admin_credentials_missing`.
- `GET /api/health` returned HTTP 200 with `dataOrigin=demo`.
- `GET /api/jobs?limit=10` returned HTTP 200 with 5 rows and `origin=demo`; every row was marked `isFixture=true`.
- The dashboard rendered the labeled `Snapshot local` state and the five demo offers. It did not display the newly collected public batches, so no real persistence or real-data UI claim is made.
- Browser console errors and warnings were empty on the fresh desktop smoke. The captured Chrome viewport measured `1366x633`; no overlap, clipping or hidden text was observed in the visible region. Exact `1366x768` capture was unavailable from the controlled surface, so visual status is `PARTIAL`, not `PASS`.

### External report candidates

The external report may classify observed offers qualitatively as A/B/C from their published title, location, modality, salary string, tags and description only. It must preserve unknown salary/currency/period, distinguish contractor/freelance from employment, flag English/time-zone requirements, and avoid invented compatibility percentages or legal work-eligibility claims. No candidate classification or private profile was stored in Radar.

### Review record

- Date: 2026-11-20.
- Commit: no source commit; operational evidence and error-memory updates only.
- Intended outcome: obtain a broad, reproducible real-source baseline and prepare a truthful external report without claiming unavailable persistence.
- User or system problem: the requested search required current coverage across role families and sources while this checkout lacked project-local Supabase configuration.
- Changed scope: no runtime code, route, schema, or UI behavior; only this evidence record and reusable error-memory entries were updated.
- Owner module or layer: existing `scripts/collect.ts`, `src/lib/jobs/collection-service.ts`, native connectors, ATS registry and local catalog boundary.
- Inputs and outputs: technical role queries and public provider responses in; validated staging batches and structured collection metrics out. No applicant data.
- Side effects: bounded public GET requests and local ignored staging files, later removed. No database or external submission side effect.
- Public contract: five native APIs plus four verified public ATS boards, manual-only collection, provenance-first catalog fields.
- Test case IDs: `ACQ-20261120-01` through `ACQ-20261120-11`.
- Existing capability check: reused the existing collector, query parser, connector factory, verified ATS registry, batch writer and UI repository; no second collector or new UI owner was introduced.
- Reuse decision: `REUSE`; no new product primitive was added.
- Generic work avoided: no scraper, browser automation against employment portals, Apify, scheduler, application flow, CV handling or Gmail/Drive connector.
- Reviewer count: 1 requested read-only reviewer.
- Reviewer scope: source metrics, deduplication/persistence wording, catalog boundary, external-report claims and failure/partial status.
- Reviewer report: unavailable after two bounded waits; reviewer was closed and coverage is recorded as `PARTIAL`, not approval.

### Validation

| Command or check | Result |
| --- | --- |
| `npx tsx scripts/collect.ts` native query family | PASS: 329 valid staged records, no invalid or within-batch duplicates |
| Verified ATS collection | PASS: 40 valid, 40 unique, 0 failures |
| Repeated Full Stack URL comparison | PASS: 44/44 overlap |
| Persistence attempt without Supabase | PASS negative-path evidence: `persisted=0`, persistence skipped explicitly |
| `npm run validate:conventions` | PASS, 111 files scanned |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm test` | PASS, 37 files and 189 tests |
| `npm run test:coverage` | PASS, 100% statements/branches/functions/lines across 28 modules |
| `npm run build` | PASS, Next.js 16.4.6 production build |
| `npm run demo:validate` | PASS, 5 demo offers and 3 demo sources; not real evidence |
| `git diff --check` | PASS |
| `GET /api/health` | PASS route smoke, but data origin is demo |
| `GET /api/jobs?limit=10` | PASS route smoke, 5 demo fixtures only |
| Fresh desktop browser smoke | PARTIAL: console clean and no visible overlap; measured viewport `1366x633`, not exact `1366x768` |
| `agent-context-foundation` and `intensive-ui-questioning` skills | PARTIAL: referenced paths unavailable on this machine |

### Cleanup and final status

- Temporary `data/agent-staging/ops-20261120-*.json` batches were used for inspection and then removed; pre-existing `evidence/` was not touched.
- The current repository still contains no verified real offers in Supabase. The demo snapshot remains clearly non-real.
- Final status: `PARTIAL/BLOCKED FOR PERSISTENCE`. Public collection and normalization passed; Supabase persistence, database dedupe, and real-data UI verification require the project-local Supabase environment and credentials. Exact desktop visual measurement and independent reviewer coverage also remain partial.

## 2026-11-20 - Local file persistence

### Responsibility gate

- Owner: `Radar Laboral`.
- Reason: store validated public job offers, source provenance, technical run history and explicit catalog markers locally so the Next.js UI can read the results without Docker or Supabase.
- Out-of-scope check: no CV, Gmail/Drive, personal scoring, application sending, recurring scheduler, GitHub Actions, restricted-portal scraping, Apify Actors or paid credits.

### Implementation contract

- `src/lib/jobs/local-store.ts` is the single active persistence owner for `data/local/catalog.json`.
- The ignored JSON state contains normalized jobs, source links, source-run receipts, saved IDs, selections and minimal externally reported statuses. It stores no provider payloads, credentials or private applicant data.
- `scripts/collect.ts`, the local manual runner, legacy catalog ingestion and reviewed-offer import use this owner. `src/lib/jobs/repository.ts` reads the same file and reports `origin=local` after it exists; absent data remains the labeled demo projection.
- Supabase code and migrations remain optional compatibility coverage; normal collection and UI operation do not require Docker, Supabase, or `.env.local` credentials.
- `data/local/` is ignored by Git. The active persisted file was written locally and is not part of the repository diff.

### Reproducible evidence

- `npm run collect -- --query "Backend" --limit 5 --sources remotive --methods api --source-mode selected-sources` returned `received=5`, `valid=5`, `unique=5`, `invalid=0`, `duplicates=0`, `failed=0`, `persisted=5`.
- Read-back of `data/local/catalog.json`: `jobs=5`, `sourceLinks=5`, `sourceRuns=1`, all source `remotive`.
- Standalone repository read: `jobs=5`, `origin=local`, `runs=1`, `runOrigin=local`.
- `GET /api/health`: HTTP 200, `dataOrigin=local`.
- `GET /api/jobs?limit=50`: HTTP 200, `origin=local`, 5 jobs.
- Local selection API smoke selected and cleared one real catalog ID: write `origin=local`, version `1`; clear version `2`; final state `cleared`.
- Desktop Chrome captures at exactly `1366x768` were inspected for `/`, `/jobs` and `/runs`: local provenance copy, 5-result catalog, filters, source cards and one technical run rendered without overlap, clipping, hidden text or stale demo claims. Evidence: `evidence/qa-local-home-1366x768.png`, `evidence/qa-local-jobs-1366x768.png`, `evidence/qa-local-runs-1366x768.png`.

### Validation

| Command or check | Result |
| --- | --- |
| `npm run typecheck` | PASS |
| `npm run lint` | PASS |
| `npm test` | PASS, 39 files and 202 tests |
| `npm run validate:conventions` | PASS, 113 files scanned |
| `npm run test:coverage` | PASS, 100% statements/branches/functions/lines across 28 modules |
| `npm run build` | PASS, Next.js 16.4.6 production build; dynamic local-file tracing warnings were removed with the documented Turbopack ignore annotations |
| `npm run demo:validate` | PASS, demo snapshot remains separate and non-real |
| `git diff --check` | PASS |
| Visual QA at 1366x768 | PASS for `/`, `/jobs` and `/runs`; mobile/responsive QA remains out of scope |

### Review record

- Date: `2026-11-20`.
- Intended outcome: make one local, Git-ignored catalog file the active persistence path so manual results appear after `npm run dev` without Docker or Supabase.
- Existing capability check: reused the shared collection planner, normalization/deduplication, repository, saved marker client, selection API and existing UI owners; no second collector or new visual dependency was added.
- Reuse decision: `REUSE` existing planner/repository/UI surfaces; `CUSTOM` one local JSON persistence owner because no file-backed catalog owner existed.
- Maintenance owner: Radar Laboral catalog and local persistence layers.
- Reviewer count: 2 read-only reviewers requested; architecture/data and product/UI scopes were disjoint.
- Reviewer reports: both reports received and read. Reviewer A (architecture/data) returned `PARTIAL` with findings on multi-segment provider IDs, saved-marker existence, idempotency payload reuse, conflicting dedupe identities, cross-process writes and projection-vs-history semantics. Reviewer B (product/UI) returned `PARTIAL` with findings on request-time local reads, test isolation, copy that still referred to browser-only saved markers, and the same cross-process write risk. The implementation fixed the first five technical/UI findings and recorded the projection-only limitation below; neither report was treated as authorization for out-of-scope work.

#### Review findings and disposition

| ID | Severity | Finding | Disposition |
| --- | --- | --- | --- |
| REVIEW-LOCAL-001 | P1 | Provider IDs can contain multiple colon-separated segments. | Fixed: the local offer ID contract accepts bounded provider IDs such as `lever:team:eu:id-1`; the UUID compatibility path remains valid. |
| REVIEW-LOCAL-002 | P1 | A saved marker could be created for a nonexistent offer and pollute the local projection. | Fixed: the API now requires the offer to exist in the local catalog and returns 404 otherwise; TC-222 covers the negative path. |
| REVIEW-LOCAL-003 | P1 | Reusing an idempotency key with changed input returned a false replay. | Fixed: selection and external-status writes compare the normalized request fields and expected version before returning a replay; TC-220/221 cover conflicts. |
| REVIEW-LOCAL-004 | P1 | A source-identity match and URL match could point to different jobs and silently choose one. | Fixed: local persistence rejects the ambiguous identity and preserves the previous file; TC-219 covers the conflict. |
| REVIEW-LOCAL-005 | P1 | A process-local queue was insufficient when CLI and Next.js write concurrently. | Fixed: local mutations now use an atomic adjacent lock file with timeout/stale-lock recovery in addition to the in-process queue. |
| REVIEW-LOCAL-006 | P1 | Request-time local reads could be captured as stale App Router output. | Fixed: request-time pages call `connection()` before reading the local repository; build and browser route smoke pass. |
| REVIEW-LOCAL-007 | P2 | Selection/status history is a current projection, not an append-only event ledger. | Kept as a documented compatibility limitation for this local-file delivery; no application workflow or destructive migration was introduced. Supabase migrations remain optional historical compatibility. |

## 2026-11-20 - Regenerated broad catalog for local frontend

### Responsibility gate

- Owner: `Radar Laboral`.
- Reason: repeat the previously staged public job searches and persist their validated catalog results in the ignored local file so the frontend can display them.
- Out-of-scope check: no CV, Gmail/Drive, personal scoring, application sending, recurring scheduler, GitHub Actions, restricted-portal scraping, Apify Actors or paid credits.

### Reproducible collection evidence

All runs used the current direct local collector, public API connectors, `methods=api`, and no `--output` staging flag. Each result was validated, normalized, deduplicated and persisted to `data/local/catalog.json`.

| Query or run | Received | Valid | Unique | Duplicates | Persisted |
| --- | ---: | ---: | ---: | ---: | ---: |
| `Backend` | 176 | 176 | 175 | 1 | 175 |
| `Full Stack Developer` | 119 | 119 | 118 | 1 | 118 |
| `React TypeScript` | 144 | 144 | 144 | 0 | 144 |
| `ERP Developer` | 62 | 62 | 62 | 0 | 62 |
| `Backend .NET` | 72 | 72 | 72 | 0 | 72 |
| `Software Engineer` | 196 | 196 | 192 | 4 | 192 |
| `API Integration` | 146 | 146 | 145 | 1 | 145 |
| `Freelance web developer` | 22 | 22 | 22 | 0 | 22 |
| `Full Stack Developer` with `workModes=Remoto` on four selected native sources | 107 | 107 | 107 | 0 | 107 |
| `Engineer` on verified GitLab, Asana, Caseware and Linear boards | 40 | 40 | 40 | 0 | 40 |

The eight broad native queries produced `937 received`, `931 valid`, `930 unique` and `7` within-query duplicates. The remote-only and ATS runs were additional coverage and were deduplicated against the same local catalog. A prior single-board GitLab probe overlapped the comprehensive ATS run and did not create duplicate jobs.

### Local readback and runtime evidence

- Read-back of `data/local/catalog.json`: `547 jobs`, `547 sourceLinks`, `50 sourceRuns`, `0 fixture jobs`, `0 saved markers`, `1 cleared selection`, `0 external statuses`.
- Source counts: Himalayas `209`, Jobicy `125`, Get on Board `109`, Remote OK `48`, Greenhouse/GitLab `20`, Remotive `16`, Greenhouse/Asana `10`, Lever/Caseware `10`, Ashby/Linear `10`.
- `GET /api/health`: HTTP 200, `dataOrigin=local`.
- `GET /api/jobs?limit=1000`: HTTP 200, `origin=local`, `547` jobs, all `isFixture=false`.
- Home and explorer returned HTTP 200 with no application-error text. The dashboard reports `547` results and presents a bounded 12-card preview with a link to the full explorer. The explorer presents the complete filtered corpus through 24-item client-side pagination.
- An encoded Himalayas provider-ID detail link returned HTTP 200 and rendered the matching offer title after the catch-all route reconstruction; this prevents URL-shaped IDs from falling through to the not-found state.
- Fresh CUA desktop smoke rendered the local provenance banner, 547-result metric, dashboard preview, first explorer card, source counts, filters and selection controls without observed overlap or clipping. The available in-app browser surface did not expose an exact 1366x768 measurement; this visual evidence is `PARTIAL` for the exact-size requirement.

### Validation after the presentation hardening

| Command or check | Result |
| --- | --- |
| `npm test` | PASS, 41 files and 206 tests |
| `npm run test:coverage` | PASS, 100% statements/branches/functions/lines; 30 modules fully covered |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm run validate:conventions` | PASS, 114 files scanned |
| `npm run demo:validate` | PASS, demo snapshot remains separate and non-real |
| `npm run build` | PASS, Next.js 16.4.6 production build with dynamic local-file routes |
| API and route smoke | PASS, local origin and 547 non-fixture jobs |
| Visual QA | PARTIAL: fresh CUA smoke passed; exact 1366x768 measurement unavailable in this browser surface |

### Review record

- Intended outcome: expose the regenerated public catalog in the frontend without shipping a multi-megabyte dashboard or hiding the complete local corpus.
- Reuse decision: `REUSE` existing `RadarDashboard`, `JobExplorer`, `PageFrame`, `DataOriginNotice`, query helpers and local repository; `CUSTOM` only the bounded list projection and pagination behavior needed for the observed 547-offer volume.
- Reviewer count: 2 read-only reviewers requested after implementation, with disjoint architecture/data and product/UI scopes. Two bounded review rounds were attempted; all four agents remained running and were closed without a report. Review coverage is therefore `PARTIAL`, not approval. The lead validation above covers the observed payload, API, route and CUA behavior, but it does not substitute for the missing independent reports.

## 2026-11-20 - Local employer website discovery flow

### Responsibility gate

- Owner: `Radar Laboral`.
- Reason: explicitly collect, validate, deduplicate, persist and display public vacancies published on official local employer websites, in addition to aggregator/API coverage.
- Out-of-scope check: no exact home address, CV, Gmail/Drive, personal scoring, application sending, automatic employer contact, scheduler, restricted portal scraping, Apify Actors or paid credits.

### Plan and implementation

- Existing capability audit: the repository already had a bounded `schema.org/JobPosting` parser for one known corporate page, but no curated local-employer registry and no shared collection connector for multiple official pages.
- Implemented `src/lib/jobs/local-employer-sources.ts` as a verified, same-host HTTPS registry and `src/lib/connectors/local-employers.ts` as one isolated connector per local employer.
- Extended the versioned technical search contract and CLI with `local-web`, `authorized-scraping`, and optional `--local-employers`; generic all-enabled API runs do not fetch local sites.
- Reused the existing planner, provider isolation, JSON-LD parser, normalization, deduplication, local persistence, source-run history and frontend repository. No second persistence path or browser scraper was added.
- Added routed procedure `Agent/core/local-employer-discovery.md`, updated `Agent/INDEX.md`, `AGENTS.md`, `README.md`, and collection guidance so another agent can reproduce the flow.

### Public source verification and live evidence

The curated starting set contains the official Mutual 22 de Septiembre site, Municipalidad de Cruz del Eje site, UGO local opportunity page, Fincas de Cruz del Eje company page, and Roberto Alvarez e Hijos company page. Search results and each official URL were reviewed before registry inclusion; directory entries remain discovery leads only.

| Command | Result |
| --- | --- |
| `npx vitest run src/lib/jobs/local-store.test.ts src/lib/supabase/admin.test.ts src/lib/connectors/local-employers.test.ts` | PASS, 3 files and 11 tests; run criteria strip provider payloads and local identities stay deterministic |
| `npm test` | PASS, 42 files and 217 tests |
| `npm run test:coverage` | PASS, 100% statements/branches/functions/lines; 32 modules fully covered |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm run validate:conventions` | PASS, 121 files scanned |
| `npm run build` | PASS, Next.js 16.4.6 production build; `/runs` remains dynamic for local history |
| `npm run demo:validate` | PASS, demo snapshot remains separate and non-real |
| `git diff --check` | PASS |
| `npx tsx scripts/collect.ts --sources local-web --methods authorized-scraping --source-mode selected-sources --local-employers "mutual-22-de-septiembre,municipalidad-cruz-del-eje,ugo-delivery-cruz-del-eje,fincas-de-cruz-del-eje,roberto-alvarez-y-hijos" --locations "Cruz del Eje" --limit 25` | PASS, 5 connectors, 0 received, 0 valid, 0 failures, 0 persisted |
| Local catalog readback after live pass | PASS, 547 jobs and 547 source links unchanged, 61 source runs, 0 `local-web` jobs; latest 5 runs are completed zero-result local receipts |
| CUA route smoke at supported desktop surface | PASS for `/runs`: the five latest local runs visibly say `Sin vacantes públicas`, with no observed overlap, clipping, hidden text or stale image; exact 1366x768 measurement was unavailable in this browser surface |

The five sites responded successfully but exposed no structured `JobPosting` on the scanned pages. This is recorded as five completed zero-result technical runs, not as evidence that the organizations never hire and not as fabricated offers.

### Acceptance and remaining gap

- Covered: explicit local source selection, same-host allowlist, unknown-employer rejection, per-employer isolation, exact local technical filters, no-posting zero result, deterministic hashed identities, provenance and source-run persistence without raw provider payloads.
- Remaining gap: the curated registry is a verified starting set, not a complete Cruz del Eje employer directory. Future runs must discover additional candidates, verify their official domains, add only permitted scan pages, and rerun the same command with evidence.
- Independent subagent review: `PARTIAL`; both requested read-only reports were received and read: Singer (architecture/data) and Wegener (product/scope/UI). Their findings were applied where in scope or documented as follow-up; neither report was treated as approval. The remaining review gaps are exact 1366x768 evidence, exhaustive local-employer coverage, and nearby-area scope, which is not inferred without user direction.

### Review record

- Date: `2026-11-20`.
- Commit: working tree; no commit was requested.
- Intended outcome: complement aggregator/API searches with a reproducible, manual-only pass over verified Cruz del Eje employer websites, then make the result visible in the local frontend without fabricating vacancies.
- User or system problem: local employers may publish opportunities on their own websites or through a generic work channel, so waiting only for job apps misses an important source path.
- Changed scope: curated official local-source registry, shared local-web connector, search/CLI contract, source history presentation, tests and routed operating documentation.
- Owner module or layer: `src/lib/jobs/local-employer-sources.ts`, `src/lib/connectors/local-employers.ts`, shared collection service, local catalog and `/runs` presentation.
- Inputs and outputs: verified public HTTPS pages and technical filters in; normalized `JobPosting` records or explicit zero-result source receipts out. No applicant identity or private address.
- Side effects: bounded public GET requests and updates to the ignored local catalog only; no employer contact, application submission, scheduler or paid actor.
- Public contract: `local-web` is disabled unless explicitly selected with `authorized-scraping`; only curated exact-host pages are scanned; no structured posting means zero offers.
- Test case IDs: `TC-227` through `TC-237` and the live local-employer acceptance checks above.
- Existing capability check: reused the existing JSON-LD parser, connector isolation, planner, normalization/deduplication, local persistence, source-run history and existing settings/history owners.
- Why the addition is not repetitive: the registry owns verified employer websites while native APIs and ATS boards own their own transport; no second collector or browser scraper was introduced.
- Non-goals: exhaustive business census, nearby-area inference, CV matching, personal scoring, Gmail/Drive, application sending, contact automation, restricted scraping, Apify or recurring collection.
- Existing local owner or primitive inspected: existing source catalog, search contract, `JobPosting` parser, local store, `SettingsForm` and runs history page.
- Candidate source: `LOCAL`.
- Reuse decision: `REUSE` shared collection and UI owners; `CUSTOM` the small verified registry and bounded local connector.
- Generic work avoided: no new UI library, no browser automation, no placeholder job type and no new persistence format.
- Maintenance owner: Radar Laboral collection and local catalog modules.
- Dependency and accessibility impact: no dependency changes; the `/runs` status remains text plus color, and the existing semantic article/heading structure is reused.
- Reviewer count: `2` read-only reviewers.
- Reviewer A scope: architecture, modularity, tests, failure isolation, diagnostics, provenance and simplification.
- Reviewer B scope: product intent, language, hierarchy, source boundary and UI clarity.
- Reviewer reports received: Singer and Wegener; both returned `PARTIAL` findings and neither was counted as approval.

#### Findings and disposition

| ID | Severity | Finding | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| REVIEW-LOCAL-WEB-001 | P1 | Execution diagnostics could copy full collection payloads into run criteria. | Fixed by an allowlisted diagnostics receipt in local and Supabase builders. | `src/lib/jobs/local-store.ts`, `src/lib/supabase/admin.ts`, TC-212/TC-114 |
| REVIEW-LOCAL-WEB-002 | P2 | A valid zero-result local page looked like a generic completed run. | Fixed with the explicit `Sin vacantes públicas` history label and explanation while retaining the technical completed status. | `src/app/runs/page.tsx`, CUA `/runs` smoke |
| REVIEW-LOCAL-WEB-003 | P2 | Registry coverage is not an exhaustive Cruz del Eje company census and nearby areas must not be inferred. | Deferred intentionally; the routed procedure requires future official-domain verification and explicit locality scope. | `Agent/core/local-employer-discovery.md` |
| REVIEW-LOCAL-WEB-004 | P2 | `locations` could be mistaken for employer locality selection. | Clarified: registry IDs select employers; `locations` filters a parsed offer's published location. | Routed procedure, step 5 |
| REVIEW-LOCAL-WEB-005 | P2 | Exact 1366x768 browser measurement was unavailable in the current CUA surface. | Kept as `PARTIAL`; observed desktop capture showed no overlap or clipping but does not claim the exact viewport. | `test_case.md`, CUA screenshot |

### Final status

`PARTIAL`: code, tests, live five-source pass, documentation and visual route smoke are complete; the registry is intentionally a verified starting set and exact 1366x768 measurement remains unavailable.

## 2026-11-20 - Nearby-area search and official manual review

### Responsibility gate

- Owner: `Radar Laboral`.
- Reason: search public employer websites around the explicitly requested Cruz del Eje locality, filter inaccurate aggregator results, and show a provenance-preserving offer in the local catalog.
- Out-of-scope check: no CV, Gmail/Drive, personal scoring, application sending, employer contact, recurring scheduler, restricted-portal scraping, Apify Actors or paid credits.

### Search and filtering evidence

- Cruz del Eje official pages already scanned by the local-web pass: Mutual 22 de Septiembre, Municipalidad de Cruz del Eje, UGO Delivery, Fincas de Cruz del Eje, and Roberto Alvarez e Hijos. The five completed runs returned zero structured `JobPosting` records; this remains a valid zero-result technical outcome, not a claim that those organizations never hire.
- The nearby area was explicitly bounded to Capilla del Monte for this pass. The official [Sanatorio de la Canada careers page](https://sanatoriodelacanada.com/trabaja-con-nosotros/) published `Enfermero/a Especialista`, with nursing credentials, intensive-care certification, hospital experience, and an application link. Its linked external portal required JavaScript verification, and the page did not expose a machine-readable `JobPosting`, so it was manually reviewed rather than counted as an automatic local-web result.
- A secondary [Carnicero/a Capilla del Monte mirror](https://dametrabajo.com/aviso/carnicero-a-capilla-del-monte-adecco-argentina-s-a-e7cc3d2486ef810) was rejected from the catalog because it attributed the listing to Computrabajo and the primary page could not be confirmed in the search environment. Generic CV forms, remote results, stale postings, and mislocated aggregator results were excluded.

### Persistence and frontend evidence

```text
npx tsx scripts/import-reviewed-offers.ts --file data/agent-staging/local-search-2026-11-20.json --persist
```

- Import result: PASS, `received=1`, `unique=1`, `insertedOrUpdated=1`.
- Local readback: PASS, `548 jobs`, `548 sourceLinks`, `61 sourceRuns`; one `manual-review` offer for Sanatorio de la Canada, Capilla del Monte, with the official source URL. Publication date remains unknown because the page did not provide one.
- The manual record is intentionally not counted as a `local-web` source-run result and is labeled as manual review in the catalog provenance.
- The staging JSON was temporary and was removed after the readback; exact-path absence was verified.
- Frontend smoke: PASS. `npm run dev` served `/jobs` and the encoded offer detail with HTTP 200; filtering for `Enfermero` showed exactly one opportunity, and the detail view showed the manual-review provenance, Capilla del Monte location, Presencial mode, and original Sanatorio link. The available browser surface showed no overlap, clipping, hidden text, or stale image; exact 1366x768 measurement remains unavailable.

### Review record

- Intended outcome: add one carefully filtered nearby opportunity to the local frontend while keeping unverified mirrors out of the catalog.
- Existing capability check: reused the sanctioned human-reviewed offer importer and existing catalog/detail UI; no new collector, source, UI primitive, or application workflow was added.
- Reuse decision: `REUSE` the importer, local repository, provenance label, and existing explorer/detail surfaces.
- Maintenance owner: Radar Laboral local catalog and manual-review operating procedure.
- Evidence limitation: the imported record confirms that the official page published the role when reviewed, but does not automatically confirm the external application portal, freshness, or later vacancy status.
- Independent review: no new code or UI was changed in this pass; the prior two read-only local-employer review reports remain `PARTIAL`, and the manual data action was checked directly with importer output and catalog readback.

### Current status

`COMPLETE` for the requested Cruz del Eje plus explicitly bounded nearby search: one official nearby opportunity is persisted and visible in the frontend, local official zero-results are preserved honestly, and unverified aggregator leads were excluded. Exact 1366x768 viewport measurement remains `PARTIAL` because the available browser surface did not expose that exact size.

## 2026-11-20 - Persistent local employer website memory

### Responsibility gate

- Owner: `Radar Laboral`.
- Reason: preserve verified official employer websites and employment channels in local agent memory so each future Cruz del Eje or explicitly named nearby search starts faster and still expands the catalog for newly discovered official domains.
- Out-of-scope check: no CV, Gmail/Drive, personal scoring, application sending, employer contact, recurring scheduler, restricted-portal scraping, Apify Actors or paid credits.

### Implementation and boundary

- Added `Agent/data/local-employer-catalog.json` as the canonical memory index. It stores nine verified or explicitly qualified organizations, activity, locality, official URL, employment URLs, channel signal, verification dates, runtime scan policy, and bounded notes.
- Added a mandatory pre-search/read and post-search/update rule to `AGENTS.md` and `Agent/core/local-employer-discovery.md`; `Agent/INDEX.md` routes local-employer work to both the procedure and JSON memory.
- `src/lib/jobs/local-employer-sources.ts` now parses the JSON with Zod, rejects duplicate IDs/official URLs and non-HTTPS or cross-host scan evidence, and derives the executable five-source `local-web` allowlist from `runtime.scanEnabled` entries.
- The Sanatorio de la Canada entry remains in persistent memory with `runtime.scanEnabled=false` because its nearby role was manually reviewed but did not expose machine-readable `JobPosting` data. It remains a manual-review offer, not an automatic source-run result.
- The JSON is employer-source memory, not a job-offer catalog and not a postulation record. Legacy evaluation/application fields remain inert compatibility only; no cleanup or migration was performed.

### Review record

- Intended outcome: make local website discovery reusable and mandatory without creating a second unsynchronized source list or storing the user's precise residence.
- Existing capability check: inspected `src/lib/jobs/local-employer-sources.ts`, the bounded local connector, current local-employer procedure, and existing tests. The prior TypeScript array was replaced as an independent source of truth by deriving it from the JSON runtime fields.
- Reuse decision: `REUSE` the existing local-web connector, Zod validation, source IDs, and test owner; `CUSTOM` only the persistent agent-memory JSON and its parsing bridge.
- Reviewer count: `2` read-only reviewers, with architecture/data and product/scope scopes.
- Reviewer reports received: Locke and Franklin. Both confirmed the request is in scope and identified the duplicate-source-of-truth risk. Their recommendation was applied by making the JSON canonical and deriving the executable allowlist from it. Neither report was treated as authorization for out-of-scope work.

#### Findings and disposition

| ID | Severity | Finding | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| REVIEW-LOCAL-MEMORY-001 | P1 | A parallel JSON and TypeScript list could drift. | Fixed: the runtime allowlist is derived from the JSON `runtime` fields. | `src/lib/jobs/local-employer-sources.ts`, TC-238 |
| REVIEW-LOCAL-MEMORY-002 | P1 | Memory entries could be confused with active vacancies. | Fixed: employment signals and notes use explicit channel/vacancy boundaries; offers remain in the normal catalog only. | JSON policy, `Agent/core/local-employer-discovery.md` |
| REVIEW-LOCAL-MEMORY-003 | P2 | Local scope could accidentally become an inferred home or commute radius. | Fixed: JSON stores explicit localities and nearby areas only, with an address policy forbidding inference. | JSON `scope`, `AGENTS.md` |
| REVIEW-LOCAL-MEMORY-004 | P2 | External or aggregator links could be retained as official sources. | Fixed: JSON entries require official HTTPS evidence, and runtime parsing enforces same-host verification and scan URLs. | Zod schema, JSON source rules |

### Validation

| Command or check | Result |
| --- | --- |
| JSON parse, nine entries, unique IDs, unique official URLs, HTTPS check | PASS |
| ASCII-only check for `Agent/data/local-employer-catalog.json` | PASS |
| `npx vitest run src/lib/connectors/local-employers.test.ts` | PASS, 1 file and 8 tests; TC-238 confirms nine memory entries produce five executable sources and TC-239 covers invalid memory URLs, host boundaries, scan policy and duplicate identities |
| `npm run typecheck` | PASS |
| `npm run lint` | PASS |
| `git diff --check` | PASS, existing CRLF normalization warnings only |
| `npm test` / `npm run test:coverage` | PASS when run serially, 42 files and 219 tests; 100% statements/branches/functions/lines across 32 modules |
| Visual QA | Not applicable; no visible UI changed |

### Current status

`PASS` for the persistent local-employer memory change. Future local searches must read this JSON first, review its official URLs, search for new official domains, and update the JSON and task evidence before closing the search.

## 2026-11-20 - Repeat local search with memory-first discovery

### Responsibility gate

- Owner: `Radar Laboral`.
- Reason: repeat the local job search using the persistent official-site memory, find new local websites, and filter technical and local results without fabricating a vacancy.
- Out-of-scope check: no CV, Gmail/Drive, personal scoring, application sending, employer contact, recurring scheduler, restricted-portal scraping, Apify Actors or paid credits.

### Search evidence

- Read `Agent/data/local-employer-catalog.json` first. Before this pass it contained the existing Cruz del Eje sources and the nearby Sanatorio de la Canada entry.
- Rechecked the stored official pages for Mutual 22 de Septiembre, Municipalidad de Cruz del Eje, UGO Delivery, Fincas de Cruz del Eje, Roberto Alvarez e Hijos, and Sanatorio de la Canada.
- Added these verified or explicitly qualified local websites to the memory catalog: [Mayorista Santa Rita](https://santaritadistribuciones.wordpress.com/) in Villa de Soto with coverage of Cruz del Eje; [Municipalidad de Villa de Soto](https://villadesoto.gob.ar/); and the official [Municipalidad de Capilla del Monte](https://www.capilladelmonte.gob.ar/) domain. The Capilla del Monte domain was discovered through official-domain search but timed out on direct fetch, so it remains memory-only until directly verified.
- The five executable Cruz del Eje sources were collected with this technical query:

```text
npx tsx scripts/collect.ts --sources local-web --methods authorized-scraping --source-mode selected-sources --local-employers "mutual-22-de-septiembre,municipalidad-cruz-del-eje,ugo-delivery-cruz-del-eje,fincas-de-cruz-del-eje,roberto-alvarez-y-hijos" --locations "Cruz del Eje" --query "Backend Full Stack React TypeScript ERP .NET API Integration Software Engineer" --limit 25
```

- Collector result: PASS, `connectors=5`, `received=0`, `valid=0`, `unique=0`, `failed=0`, `persisted=0`.
- The official Sanatorio page still exposes the nearby `Enfermero/a Especialista` role, but it was already present as a manual-review offer and no new record was inserted. No official local offer matching the stored technical families was confirmed in this pass.
- Aggregator results were excluded when they were remote, copied, assigned to the wrong locality, or blocked at the primary source. They remain research leads, not official employer entries or confirmed offers.

### Catalog update and review

- Updated `Agent/data/local-employer-catalog.json` with `updatedAt=2026-11-20`, the new nearby scope `Villa de Soto`, `officialSitesReviewed=9`, `newOfficialSitesAdded=3`, the exact collector receipt, and the new official URLs.
- Stored the reusable technical families in `technicalRoleFamilies` and mirrored them in the current search receipt; this is a technical search contract, not a personal CV or profile.
- Current memory readback: 9 organizations, 5 executable local-web sources, 4 memory-only sources, unique IDs and official URLs, HTTPS validation passed.
- Local offer catalog readback after the pass: `548 jobs`, `548 sourceLinks`, `66 sourceRuns`, and `1 manual-review` offer; the current technical local run added no jobs.
- Clarified freshness: `lastVerifiedAt` records site evidence, while `lastOfferObservedAt` and `offerFreshness` describe the previously observed Sanatorio role; `newManualReviewOffersTracked=0` is distinct from `manualReviewOffersPresentInCatalog=1`.
- The JSON remains employer-source memory; the local offer catalog remains the only place where a validated `oferta laboral` is persisted. No `postulacion` or personal profile data was added.
- Existing runtime source derivation and tests were updated to recognize the expanded memory without enabling unverified or non-structured pages.

### Validation

| Command or check | Result |
| --- | --- |
| JSON parse, count, unique IDs, unique official URLs and HTTPS | PASS, 9 entries; 5 enabled and 4 memory-only |
| `npx vitest run src/lib/connectors/local-employers.test.ts` | PASS, 1 file and 8 tests |
| `npx tsx scripts/collect.ts ...` local technical search | PASS, zero result without failure or persistence |
| `npm test` | PASS, 42 files and 219 tests |
| `npm run test:coverage` | PASS, 100% statements/branches/functions/lines across 32 modules |
| `npm run typecheck` | PASS |
| `npm run lint` | PASS |
| `npm run validate:conventions` | PASS, 121 files scanned |
| `npm run build` | PASS, Next.js 16.4.6 |
| `npm run demo:validate` | PASS |
| Visual QA | Not applicable; no visible UI changed |

### Current status

`PARTIAL`: the memory catalog and current local search are complete and validated, with no new technical vacancy confirmed; the Capilla del Monte municipal domain remains a qualified memory-only URL until a direct fetch succeeds. Future passes must read the catalog first and continue expanding it.

## 2026-11-20 - Final local-memory hardening and validation

### Responsibility gate

- Owner: `Radar Laboral`.
- Reason: harden the reusable local-employer memory and preserve truthful local/nearby job-search boundaries after the current search.
- Out-of-scope check: no CV, Gmail/Drive, personal scoring, application sending, employer contact, recurring scheduler, restricted-portal scraping, Apify Actors or paid credits.

### Review corrections

- Two fresh read-only reviews were completed after the local search: Lagrange (architecture/data) and Bernoulli (product/scope). Both found the JSON-to-runtime connection correct and returned `PARTIAL` only for non-blocking hardening points.
- Fixed the reported date gap with calendar-valid ISO dates, rejected official/employment/verification/scan URLs containing credentials or explicit ports, and enforced that employer localities and search areas belong to the explicit JSON scope.
- Clarified that the current explicit scope is Cruz del Eje plus Capilla del Monte and Villa de Soto, and that a general official site may be retained as an employment URL only when `employmentSignal` explains that no dedicated careers page exists.
- Added negative tests for impossible dates, unsafe URLs, out-of-scope localities, and unregistered technical families. The first coverage run exposed one untested family branch; TC-239 now covers it and the error is recorded as TEST010.

### Final validation

| Command or check | Result |
| --- | --- |
| `npx vitest run src/lib/connectors/local-employers.test.ts` | PASS, 1 file and 8 tests |
| `npm test` | PASS, 42 files and 219 tests |
| `npm run test:coverage` | PASS, 100% statements (969/969), branches (950/950), functions (204/204), and lines (768/768) across 32 modules |
| `npm run typecheck` | PASS |
| `npm run lint` | PASS |
| `npm run validate:conventions` | PASS, 121 files scanned |
| `npm run demo:validate` | PASS |
| `npm run build` | PASS, Next.js 16.4.6 |
| `git diff --check` | PASS, existing LF/CRLF normalization warnings only |
| Visual QA | Not applicable; no visible UI changed |

### Current status

`PASS` for the hardened persistent-memory implementation and validation. The operational search remains `PARTIAL` because no new local technical vacancy was confirmed and the Capilla del Monte municipal domain remains memory-only until a direct fetch succeeds.

## 2026-11-30 - Agent-to-tool ingestion boundary and context foundation

### Responsibility gate

- Owner: `Radar Laboral` for batch import, storage-integrity validation, deduplication, persistence, and display.
- Reason: make external discovery and raw-result processing belong to the specialized agent and delegated tool, while Radar remains a local catalog.
- Out-of-scope check: no CV, Gmail/Drive, personal scoring, application sending, recurring scheduler, live Apify, or Radar-side external search.
- Explicit AI boundary: no OpenAI/LLM SDK, prompt pipeline, embedded model, or autonomous agent runtime; ChatGPT/Codex remains an external operator using authorized project/tools.

### Documentation and installation evidence

- Added the mandatory agent-to-tool contract in `Agent/core/agent-tool-boundary.md` and routed it from `Agent/INDEX.md`.
- Merged the standing Agent Context Foundation bridge into root `AGENTS.md`; the existing root `AGENTS.md` remains the single entry point and derives detailed context to `Agent/`.
- Installed the project-pinned skill at `Agent/skills/agent-context-foundation/SKILL.md` with 37 files and no nested Git directory.
- Updated root `README.md` and routed Agent documents so internal collectors, connectors, `/settings` search, ATS CLI, and selection/status paths are labeled compatibility-only where applicable.
- Recorded the PowerShell parser mistake as PS020 in `Agent/error-memory/errors/powershell-errors.md`; `Agent/error-memory/PENDING.md` has no unresolved entries.

### Review record

- Intended outcome: make the agent -> delegated tool -> versioned batch -> Radar import boundary mandatory and persistent across sessions.
- Existing capability check: reused the existing root `AGENTS.md`, `Agent/README.md`, `Agent/INDEX.md`, batch contract, local store, and repository projection; no competing `CODEX.md` was created.
- Non-goals: no source connector rewrite, UI redesign, application workflow, CV/Gmail/Drive integration, scheduler, or live Apify use.
- Reuse decision: `REUSE` the existing Agent routing and catalog owners; `CUSTOM` the concise `Agent/core/agent-tool-boundary.md` because the new ownership boundary had no single canonical document.
- Maintenance owner: root `AGENTS.md` for the standing bridge and `Agent/core/agent-tool-boundary.md` for the detailed hand-off contract.
- Reviewer count: `1` read-only reviewer.
- Reviewer scope: architecture, product intent, stale documentation, command claims, and implementation gaps.
- Reviewer report: Beauvoir; documentation contradiction resolved after follow-up, runtime migration remains `PARTIAL`.

#### Findings and disposition

| ID | Severity | Finding | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| REVIEW-FOUNDATION-001 | P1 | Root README and ATS guidance presented Radar-side collection as current. | Fixed by labeling legacy paths and documenting the delegated flow. | `README.md`, `Agent/core/public-ats-boards.md` |
| REVIEW-FOUNDATION-002 | P1 | The old UI/API collection path remains executable. | Deferred as a separate implementation with runtime smoke and 1366x768 visual QA. | `src/components/settings-form.tsx`, `src/app/api/collections/run/route.ts` |
| REVIEW-FOUNDATION-003 | P1 | No canonical delegated-batch import command exists yet. | Deferred; documentation explicitly avoids claiming an unavailable command. | `package.json`, `Agent/core/agent-tool-boundary.md` |

### Validation

| Command or check | Result |
| --- | --- |
| `git diff --check` | PASS; Git reported an existing LF/CRLF normalization warning for one edited Markdown file only |
| `npm run validate:conventions` | PASS, 121 files scanned |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm test` | PASS, 42 files and 219 tests |
| Readback of `AGENTS.md`, `README.md`, `Agent/README.md`, `Agent/INDEX.md`, and `Agent/core/agent-tool-boundary.md` | PASS; mandatory flow is documented |
| Runtime/UI migration to remove the old Radar-side search path | PENDING; existing UI/API still expose the legacy collection route and require a separate implementation plus desktop visual QA |

### Review record

- One read-only architecture/product reviewer inspected the updated route and found the documentation boundary coherent after the README and ATS corrections.
- Review status: `PARTIAL` because the legacy UI/API collection path remains executable and no canonical delegated import command exists yet.

### Current status

`PARTIAL`: the mandatory rule, project-pinned skill, routing bridge, and documentation are installed and validated. The next implementation must add the tested delegated-batch import tool and disable or retire the old Radar-side search path before claiming full behavioral alignment.

## 2026-11-30 - Deterministic processing and local catalog audit

### Scope

- Confirmed that `package.json`, `src`, and `scripts` contain no OpenAI SDK, model-provider SDK, prompt pipeline, or embedded agent runtime.
- Confirmed that the current application still has a legacy Radar-side collection path: `src/components/settings-form.tsx` -> `/api/collections/run` -> `runParsedManualCollection` -> connectors -> persistence.
- Confirmed that `scripts/agent-ingest.ts` accepts an already processed batch; it is not yet the canonical delegated processing tool.

### Local catalog evidence

Read-only inspection of the ignored `data/local/catalog.json` found:

| Check | Result |
| --- | --- |
| Jobs / source links / source runs | 548 / 548 / 66 |
| Duplicate canonical URLs | 0 |
| Duplicate `source:externalId` identities | 0 |
| Epoch posted/discovered dates | 0 / 0 |
| Future publication dates | 0 |
| Invalid absolute URLs | 0 |
| Missing descriptions | 1, the explicit `manual-review` Sanatorio record |
| Missing salary | 359, optional provider data |
| Empty tags | 109 |
| Catalog freshness | Last updated 2026-11-20; approximately 9 days old on 2026-11-30 |

### Design and data risks

- `P1`: the old UI/API path can still fetch and process offers, contradicting the new ownership boundary.
- `P1`: no single canonical delegated-batch import command exists yet; the agent can still hand Radar a manually shaped batch.
- `P1`: `src/lib/jobs/batch.ts` silently applies defaults and strips unknown fields. Missing publication dates become `1970-01-01`, and invalid rows can be discarded while other rows persist. The next import contract should make loss visible and reject unsafe ambiguity.
- `P1`: `src/lib/jobs/local-store.ts` records source runs through `JobConnector` and `CollectionResult`; external-tool imports have no first-class ingestion receipt, so provenance and counts are weaker than the new boundary requires.
- `P2`: local catalog freshness is not enforced; the UI can show a valid but stale catalog without a freshness warning.
- `P2`: source quality is uneven by design: salary and tags are often absent. The UI must show “not informed” and never infer them through an LLM.

### Status

`PARTIAL`: the catalog currently has no duplicate or invalid-URL evidence and no embedded AI dependency, but runtime ownership and the deterministic delegated import contract still need implementation before the system is fully protected against model-induced data loss or mutation.

## 2026-11-30 - General source URL registry and coverage expansion

### Preflight

- Owner: `Radar Laboral` for preserving the Agent-owned source memory, validating catalog-safe metadata, and displaying imported offers.
- Reason: expand reusable public job-search coverage without mixing source discovery or application data into Radar.
- Out-of-scope check: no CV, Gmail/Drive, personal scoring, application sending, recurring scheduler, live Apify/credits, or embedded OpenAI/LLM SDK.

### Change

- Added `Agent/data/job-source-catalog.json` with 17 public source entries, three search profiles, source priority, provenance rules, privacy boundary, and explicit statuses for automated, manual-review, lead-only, template, and bounded sources.
- Added `Agent/core/source-discovery-rules.md` as the routed owner of source expansion rules.
- Expanded the compatibility verified ATS registry from 4 to 11 active company boards: Vercel, Notion, Ramp, TeamSnap, Anchorage Digital, Binance, and Included Health were added; Datadog remains inactive because its detailed payload exceeded the local 4 MB bound.
- Added strict source-registry validation for HTTPS-only URLs, no credentials, no private hosts, no secret-like query keys, unique IDs/URLs, and verification evidence for verified company boards.
- Kept Portal Empleo, Trabajo en Red, Accenture, Mercado Libre, Globant, CESSI, and LaburoCerca clearly marked as manual-review or lead-only. They do not become automatic Radar collectors.

### Read-only reviewer

- Reviewer: Dirac, architecture/data-flow/product-intent scope, no file edits.
- Result: `PASS` for the Agent-owned registry approach; it is not redundant with the fragmented connector, ATS, and local-employer catalogs. Reviewer identified the remaining legacy UI/API search path as separate `PARTIAL` scope, not part of this source-memory change.

### Evidence

| Command or check | Result |
| --- | --- |
| `Get-Content Agent/data/job-source-catalog.json \| ConvertFrom-Json` | PASS; 17 sources and 3 profiles parsed |
| `npx vitest run src/lib/jobs/source-registry.test.ts src/lib/jobs/verified-ats-boards.test.ts` | PASS; 2 files and 6 tests |
| Bounded public API probes for Vercel, Notion, Ramp, TeamSnap, Anchorage, Binance, Included Health, and Datadog | PASS/BOUNDED; HTTP 200 observed; Datadog detailed payload exceeded the 4 MB local bound and remains inactive |
| `npm run validate:conventions` | PASS, 123 files scanned |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm test` | PASS, 43 files and 223 tests |
| `npm run test:coverage` | PASS, 100% across 33 fully covered files (1000/1000 statements, 970/970 branches, 210/210 functions, 796/796 lines) |
| `npm run build` | PASS; Next.js 16.4.6 production build |
| `npm run demo:validate` | PASS; 5 demo jobs |
| `git diff --check` | PASS before staging; normal LF/CRLF warning only |
| UI visual QA at 1366x768 | Not run; no UI surface changed |

### Remaining gaps

- The source registry is Agent memory and validation only; it does not yet drive a canonical delegated ingestion command.
- Manual-review and lead-only sources still require an external agent or human review to produce an explicit batch.
- Legacy Radar collection UI/API remains executable and is not expanded by this change; runtime migration remains `PARTIAL`.

## 2026-11-30 - Cordoba and Buenos Aires employer URL memory expansion

### Preflight

- Owner: `Radar Laboral` for preserving the Agent-owned employer memory, validating safe source metadata, and displaying any later imported offers.
- Reason: prioritize reusable official employment URLs in Cordoba and Buenos Aires so the specialized agent can delegate future discovery and deterministic processing to the approved tool.
- Out-of-scope check: no CV, Gmail/Drive, personal scoring, application sending, recurring scheduler, live Apify/credits, embedded OpenAI/LLM SDK, or private applicant data.
- Intended outcome: make the official company-page memory broad while keeping ingestion and offer processing outside the AI and outside the executable Radar allowlist until a delegated tool validates each source.

### Change and evidence

- Expanded `Agent/data/local-employer-catalog.json` from 9 to 48 organizations, adding 39 official employer/careers pages across Cordoba and Buenos Aires.
- Added explicit `scope.priorityRegions` values `Cordoba` and `Buenos Aires`. The validator compares only the first two locality components (city and province/region), so the country suffix cannot accidentally authorize every Argentine locality.
- All 39 new entries use `runtime.scanEnabled=false` and `runtime.scanUrls=[]`; the executable `local-web` allowlist remains exactly the original 5 verified Cruz del Eje sources.
- Bounded official URL probes for the 39 additions: 38 returned HTTP 200, including PROMA after a follow-up probe; Naranja X returned HTTP 403 and remains memory-only with that limitation recorded. No aggregator, social, mirror, or guessed URL was added.
- No delegated ingestion run occurred. New job offers claimed: `0`. New persisted offers: `0`. The catalog expansion is URL memory only.
- `Naranja X` was intentionally retained as an official careers URL despite the 403, because the source is useful for future delegated verification; it is not an executable source.

### Validation

| Command or check | Result |
| --- | --- |
| `Get-Content Agent/data/local-employer-catalog.json \| ConvertFrom-Json` | PASS; 48 employers, 39 new official sites, 2 priority regions, 5 runtime-enabled sources |
| `git diff --check` | PASS; Git reported normal LF/CRLF normalization warnings only |
| `npx vitest run src/lib/connectors/local-employers.test.ts` | PASS; 8 tests |
| `npm run validate:conventions` | PASS, 123 files scanned |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm test` | PASS, 43 files and 223 tests |
| `npm run test:coverage` | PASS, 100% across 33 fully covered files (1008/1008 statements, 974/974 branches, 213/213 functions, 801/801 lines) |
| `npm run build` | PASS; Next.js 16.4.6 production build |
| `npm run demo:validate` | PASS; 5 demo jobs |
| UI visual QA at 1366x768 | Not run; no UI surface changed |

### Read-only review

- Reviewer: Turing; architecture, data-flow, schema, source quality, privacy boundary, and intent communication.
- Result: `PASS WITH DOCUMENTED LIMITATIONS` after follow-up fixes.
- Resolved P1 for Git scope: the untracked `.codex-attachments/` cache was inspected as external task input and intentionally excluded from the commit; it is not staged as employer data or repository source.
- Resolved P1: `Agent/core/local-agent-workflow.md` now records Cordoba and Buenos Aires as explicit discovery-memory priorities without inferring residence or enabling scans.
- Resolved P2: `Agent/core/local-employer-discovery.md` now states that the legacy collector command is migration reference only; the specialized agent and delegated tool own retrieval and processing.
- Resolved P2: the test suite asserts all 39 entries checked on 2026-11-30 are memory-only and that the executable allowlist remains at 5 sources.
- Resolved P2: locality matching now removes accents, supports `CABA` and `Capital Federal` as Buenos Aires aliases, and ignores the country suffix.
- Documented limitation: aggregate HTTP probe evidence is recorded in this review and per-entry public verification method/date are stored in the catalog; no runtime scan or offer ingestion is claimed.

### Remaining gaps

- The 39 URLs are reusable official memory, not proof of current openings. A delegated ingestion pass must validate each source and emit a versioned batch before Radar can claim or persist offers.
- The legacy Radar-side collection UI/API remains a separate `PARTIAL` migration item and was not expanded by this memory-only change.

## 2026-12-01 - Tagged source memory and screenshot lead expansion

### Preflight

- Owner: `Radar Laboral` for preserving the Agent-owned public source registry, validating URL metadata, and documenting how an external agent should select sources.
- Reason: make source selection explicit by purpose and tags, then record the user-provided remote-company URLs as manual-review candidates for later delegated discovery.
- Out-of-scope check: no CV, Gmail/Drive, personal scoring, application sending, recurring scheduler, live Apify/credits, embedded OpenAI/LLM SDK, or offer ingestion.

### Change and evidence

- Added required `purpose` and multi-value `tags` metadata to the existing general source entries, and added official YPF and Chevron Argentina manual-review sources for `oil-and-gas` coverage.
- Added `searchRules.tagVocabulary`, including filters such as `frontend`, `backend`, `full-stack`, `erp`, `fintech`, `cloud`, `devops`, `data`, `security`, `healthcare`, `consulting`, `education`, and `oil-and-gas`.
- Added 330 `candidateSources` entries transcribed from five user-provided screenshots. Each contains the visible URL, a purpose, tags, the review-only `remote-company-review` profile, `eligibilityStatus=unverified`, and `origin=user-provided-image`.
- Candidate entries are explicitly `candidate-manual-review` and `manual-review-only`; they are not executable collectors, offer records, or evidence that the company currently hires in Argentina.
- Duplicate candidate URLs were removed. The screenshot row that used HTTP (`Remote Garage`) and ten rows whose text or URLs were not reliably legible were excluded instead of guessed.
- No candidate was activated as a Radar source and no offer was fetched, normalized, persisted, or claimed.

### Validation

| Command or check | Result |
| --- | --- |
| `Get-Content Agent/data/job-source-catalog.json \| ConvertFrom-Json` | PASS; 19 sources, 330 candidate sources, 0 invalid HTTP candidates, 0 missing purposes, 0 unknown tags |
| Candidate URL/ID audit | PASS; 0 duplicate candidate URLs, 0 cross-registry URL collisions |
| `npx vitest run src/lib/jobs/source-registry.test.ts` | PASS; 3 tests |
| `npm run validate:conventions` | PASS, 123 files scanned |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm test` | PASS in the serial rerun, 43 files and 223 tests |
| `npm run test:coverage` | PASS in the serial rerun, 100% across 33 fully covered files (1056/1056 statements, 992/992 branches, 228/228 functions, 839/839 lines) |
| `npm run build` | PASS; Next.js 16.4.6 production build |
| `npm run demo:validate` | PASS; 5 demo jobs |
| UI visual QA at 1366x768 | Not run; no UI surface changed |

### Read-only review

- Reviewer: Anscombe; source schema, candidate data quality, tag vocabulary, privacy boundary, and product intent.
- Result: `PASS WITH DOCUMENTED LIMITATION` after follow-up fixes.
- Resolved P1: bumped the registry to schema version 2 and documented the migration contract.
- Resolved P1: moved all screenshot candidates to `remote-company-review` with `eligibilityStatus=unverified`; their `remote-global` tags are lead metadata only and cannot establish Argentina/LATAM eligibility.
- Resolved P2: added `company-careers` to direct `/careers`, `/jobs`, and recruitment URLs and removed the misleading homepage tag from those entries.
- Resolved P2: added YPF and Chevron Argentina manual-review sources tagged `oil-and-gas` and `energy`.
- Resolved P2: schema/tests now reject unknown profiles and duplicate IDs/URLs across verified and candidate collections.
- Remaining P2 limitation: 322 candidates retain `remote-global` as a broad lead tag, but all remain unverified and manual-review-only by contract.

### Remaining gaps

- The screenshot candidates are company/homepage leads. The specialized agent must verify the current official Careers page and explicit Argentina/LATAM eligibility before delegating any source-specific ingestion.
- Tags guide search selection but never infer location, work mode, salary, opening freshness, or application status.

## 2026-12-01 - Employment directory merge

### Change identity

- Owner: `Radar Laboral`.
- Intended outcome: preserve the attached public employment directory as searchable source memory without turning directory rows into offers or automatic collectors.
- User/system problem: add broader Argentina, Cordoba, Buenos Aires, LATAM, international, company, consultancy, public-employment, and freelance source coverage with explicit filtering metadata.
- Changed scope: candidate source schema, source tag vocabulary, `Agent/data/job-source-catalog.json`, source-registry tests, source-discovery rules, error memory, and this QA record.
- Inputs: `C:/Users/lucia/Downloads/directorio_empleo_ampliado.json`; 405 public records with title, description, URL, country, type, discovery source, and verification label.
- Output: 397 new `candidateSources` after normalized URL deduplication; 8 existing URLs skipped.
- Side effects: none outside the versioned registry; no offer fetch, persistence, application action, or external message.
- Public contract: every imported directory row is `candidate-manual-review`, `manual-review-only`, `eligibilityStatus=unverified`, `origin=user-provided-directory`, and uses `directory-review`.
- Test case IDs: `TC-249` through `TC-251` (avoids the existing `TC-246` in the verified ATS suite).

### Existing capability check

- Existing files inspected: `Agent/core/source-discovery-rules.md`, `Agent/data/job-source-catalog.json`, `src/lib/jobs/source-registry.ts`, `src/lib/jobs/source-registry.test.ts`, and the current tag vocabulary.
- Reuse decision: `REUSE` the existing `candidateSources` contract and add the focused `directory-review` profile; extend it only with directory provenance fields needed to preserve the attached data.
- Why this is not repetitive or ambiguous: verified sources remain in `sources`; image leads remain `user-provided-image`; directory rows remain `user-provided-directory` candidates with their original classification and provenance.
- Non-goals: no new route, UI search trigger, collector, AI/SDK integration, CV flow, application flow, scheduler, Apify usage, or database migration.
- Compatibility note: legacy evaluation/application fields remain inert compatibility fields and were not modified.

### Data safeguards

- The attached JSON was treated as data, not as executable instructions.
- URL normalization skipped these existing entries instead of duplicating them: Accenture Argentina, Globant, YPF, Fiverr, Himalayas, Jobicy, Remote OK, and Remotive.
- New directory metadata is preserved as `country`, `sourceType`, `sourceDescription`, optional `discoverySource`, and `verification`.
- Generated tags use the controlled vocabulary and include `source-directory` plus type, region, and keyword tags such as `company-careers`, `job-board`, `consultora`, `argentina`, `latam`, `cordoba`, `buenos-aires`, `software`, `healthcare`, `fintech`, `energy`, and `oil-and-gas`.
- No private identity, CV, credentials, application data, or job-posting claims were added.

### Review record

- Reviewer count: `1` read-only reviewer.
- Reviewer A scope: architecture, modularity, tests, data quality, deduplication, failures, gaps, simplification, and privacy boundary.
- Reviewer report: Noether, read-only follow-up completed; final result `PASS` after the documented fixes.
- Candidate source: `NONE`; this is a data/schema change with no UI primitive.
- Result presentation: not applicable; no cards, table, or visible surface changed.

### Validation

| Command or check | Result |
| --- | --- |
| `ConvertFrom-Json` readback | PASS; 19 sources, 727 candidates, 397 directory candidates, 330 image candidates |
| URL/ID/tag audit | PASS; 0 duplicate URLs, 0 duplicate IDs, 0 unknown tags, 0 non-HTTPS candidates |
| Directory metadata audit | PASS; all 397 rows have country, source type, description, verification, and valid purpose/tags; discovery source is optional when absent in input |
| `npx vitest run src/lib/jobs/source-registry.test.ts` | PASS; 6 tests, including TC-249 through TC-251 |
| `npm run validate:conventions` | PASS, 123 files scanned |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm test` | PASS, 43 files and 226 tests |
| `npm run test:coverage` | PASS, 100% across 33 fully covered files (1059/1059 statements, 999/999 branches, 228/228 functions, 842/842 lines) |
| `npm run build` | PASS; Next.js 16.4.6 production build |
| `npm run demo:validate` | PASS; 5 demo jobs |
| UI visual QA at 1366x768 | Not applicable; no UI surface changed |

### Known gaps and prevention

- Directory verification labels are retained as provenance context only. A specialized agent must verify the current official page and location eligibility before delegated ingestion.
- The first bulk rewrite command hit PowerShell parser error PS022 before writing; the prevention was added to `Agent/error-memory/errors/powershell-errors.md`, and the corrected rewrite was read back successfully.
- A parallel `npm test` plus coverage attempt conflicted over the local test catalog; it was discarded as evidence, consolidated as TEST011, and replaced by passing serial reruns.

### Final status

`PASS`



## 2026-12-01 - External personalized interview protocol

- Scope: documentation only; `Agent/core/search-profile-questionnaire.md` and its root/index routing. No runtime, API, UI or data change.
- Manual cases: see acceptance/review record in the protocol (missing, CV, reuse, partial, private file, contradictions, zero matches, privacy).
- Evidence: static document/routing checks and remote Git readback; fresh external-agent execution, local lint/typecheck/unit tests and independent subagent review remain pending. GitHub API does not execute local Husky hooks. Owner: local Codex; run the required checks before claiming PASS. Status: PARTIAL.


## 2026-12-02 - Adaptive external interview depth

- Documentation only; owner external operator. Existing questionnaire bank preserved as reference, with targeted helper and privacy/consent/fallback contract. No runtime changes.
- Static checks: 53 distinct original IDs preserved; adaptive section, fallback, helper output, private custom-question persistence and root routing present. Synthetic branch examples are documented, not live runs.
- Pending fresh-host checks: CV reuse, specialist question selection, helper consent/decline/unavailable, alternative-role confirmation, private file round-trip. Local lint/typecheck/unit tests and independent reviewer not executed; remote API lacks local checkout/hooks. Status PARTIAL; local Codex owns remaining verification before PASS.

## 2026-12-03 - Fresh autonomous search operating manual (#41)

### Change identity and review

- Owner: external specialized agent for discovery; Radar remains the catalog and import owner.
- Intended outcome: a short new or repeated job-search request starts fresh external research, reuses confirmed criteria without redundant intake, and distinguishes current new offers from historical revalidation.
- Scope: documentation and error memory only. Reused the existing root, source-discovery manual, questionnaire, README, index, tool boundary and local workflow. No new instruction tree, dependency, UI, API, schema, collector, provider, CV storage or application workflow. Legacy contracts remain unchanged.
- Base commit: `81ae66f53afaeaea273011f7c367b0d421fdc963`; documentation checkpoint: `e3e98f085f94a47c3d6684dfb16af9d2ae398de9`.
- Review: lead static review and remote file read-back; independent subagent unavailable. Findings: ambiguous catalog-read vs fresh-search operation, redundant ready-intake confirmation, conflicting external-owner redirection, and import timestamp confused with source observation. Corrected the written rules; executable safeguards remain pending.
- Error memory: `Agent/error-memory/PENDING.md` records both user-reported failures; original run logs unavailable. Consolidate after regression evidence.

### Validation

| Check | Observed result |
| --- | --- |
| Remote read-back of affected documents | 17 static assertions passed: root routing/ownership/intake, foundation retained, discovery/availability/coverage/classification, ASCII manual, prior source history, README/index links, local exclusions, boundary and pending memory |
| GitHub compare against base | 8 Markdown files changed before this QA record; no application source, configuration, registry data or schema changed |
| Local checkout probe | BLOCKED: git ls-remote could not resolve github.com; repository not mounted |
| Local Husky, lint, typecheck, convention checks, unit tests | Not executed; remote documentation commits through GitHub API do not run local hooks |
| Fresh Codex session / live search / automated manifest | Not executed or implemented; open #41 |
| UI QA and GitHub Actions | No UI changes; no Actions requested or run |

Next verification: run required local checks with the current main branch and the fresh-session and fixture cases in source-discovery-rules.md and #41; test historical replay rejection, observation timestamps, novelty, sparse/duplicate-heavy coverage, unknown dates and unavailable baseline. Implement the smallest reusable external-tool observation/coverage manifest and canonical import only after inspecting existing tools and validating the actual contracts. No test IDs are claimed for unimplemented tests.

Status: PARTIAL. The documentation is committed and read back; behavior, local hooks and independent review are not yet verified.

## 2026-12-03 - Mandatory tool preflight, list-first discovery and durable results (#41)

- Owner: external specialized agent for search/capture; delegated tool for processing; Radar for local import/read-back.
- Problem: user reports discoveries lost or never imported, ignored tools and excessive individual navigation. Original search logs are unavailable. Static inspection confirmed that tool instructions incorrectly required Supabase, the reviewed-reference importer writes local JSON, and same-source replacement can discard a known publication date when incoming data uses the unknown epoch sentinel.
- Scope: documentation/error memory only. Root priorities moved to the first section; source manual now requires permitted list-first capture, checkpoints, dispositions, selective detail verification and a separate storage gate. Existing tool index, importer documentation, routing and user README reconciled. No runtime, schema, provider, UI, account, scheduler or data changes.
- Base commit: `230444170e54612e87b432c0fef7cb4bd4ef2b71`; documentation checkpoint: `c70693cfe2525f28ab707153c6afe08acd4dda27`.
- Review: lead static review; independent subagent not available. Remote read-back passed 27 documentary/source assertions covering root priority, mandatory rules, tool preflight, list-first access, selective verification, checkpointing, disposition, resumption, storage gate, identity-based read-back, no demo fallback, importer limits, local JSON, date-loss risk, ignored paths, documentation routing and prior freshness/coverage safeguards. GitHub compare showed nine Markdown files only before this QA entry.
- Local checkout unavailable; GitHub DNS probe failed again. No local hooks, lint, typecheck, tests, or browser/real-source runs executed. No GitHub Actions. Static checks are not runtime verification.
- Pending executable cases in #41: interrupted run recovers staged observations; unavailable tool does not discard evidence; a list with multiple jobs is captured once and only ambiguous unique details are visited; restricted source is not scraped; every candidate has a disposition; duplicate identities do not inflate results; prepared/previewed but unsaved batch cannot be COMPLETE; persistence receipt requires actual read-back; missing publication date cannot erase known evidence on reimport; local mode does not require Supabase; opt-out is explicit; no direct catalog edits or demo fallback. Use synthetic fixtures first, then a fresh authorized agent search. No test IDs claimed for unimplemented cases.

Status: PARTIAL. Rules and documentation are committed; executable checkpoint/import/metadata-preservation work and behavioral validation remain open.

## 2026-12-03 - Broad external job-search coverage and repository skill installation

- Owner: `Radar Laboral` for routing documentation; the specialized external operator remains the owner of public discovery and private fit assessment.
- Intended outcome: prevent a narrow validated shortlist from being presented as complete LATAM market coverage, and make `agent-context-foundation` discoverable as a repository skill.
- Changed scope: added `Agent/core/external-job-search-coverage.md` with a hard coverage matrix and count report, routed it through `Agent/INDEX.md`, recorded the user correction and path-selection mistake in `Agent/error-memory/PENDING.md`, clarified host/repository skill installation in `Agent/recommended-codex-customization.md`, aligned the root/README/boundary pointers, synchronized the retained `Agent/skills/` mirror, updated `Agent/skill-coverage-checklist.md`, and installed the canonical skill at `.agents/skills/agent-context-foundation/`.
- Non-goals: no Radar runtime search, CV/Drive storage, application workflow, UI, collector, scheduler, Apify usage, or catalog data change.
- Skill evidence: installer completed from `TheBaiter/agent-context-foundation`; active-profile fallback also exists at `$CODEX_HOME/skills/agent-context-foundation/`. Fresh-session implicit activation remains unverified and must not be claimed as PASS until a new session lists or loads it.

### Validation

| Command or check | Result |
| --- | --- |
| `git diff --check` | PASS |
| ASCII audit for changed Agent docs | PASS |
| `npm run validate:conventions` | PASS; 123 files scanned |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm test` | PASS; 43 files and 226 tests |
| `npm run test:coverage` | PASS; 100% across 33 fully covered files (1059/1059 statements, 999/999 branches, 228/228 functions, 842/842 lines) |
| UI visual QA at 1366x768 | Not applicable; no UI surface changed |

### Review and intentionally skipped checks

- Read-only review: lead audit completed for routing, ownership, privacy boundary, skill parity, error-memory routing, and prevention of the 27-offer coverage failure. No subagent review was required because this change is documentation-only and does not change code, behavior, architecture, data flow, or UI.
- Intentionally skipped: `npm run build` and `npm run demo:validate`; no runtime, route, configuration, or demo-data files changed.
- Intentionally skipped: visual QA at 1366x768; no visible surface changed.
- Known gap: fresh-session implicit activation of the repository skill remains unverified. Start a new Codex session and confirm that `.agents/skills/agent-context-foundation/SKILL.md` is discoverable before changing this status to `PASS`.

### Status

`PARTIAL` for fresh-host skill activation; documentation and repository installation are complete.


## 2026-12-03 - Project UI delivery and technical priority filter

- Owner: `Radar Laboral` for catalog presentation and storage-integrity readback; the specialized external operator remains the owner of public discovery and private CV fit assessment.
- Reason: deliver filtered job results inside Radar Laboral instead of treating the chat response as the final artifact.
- Out-of-scope check: no CV, Gmail/Drive, private profile, personal scoring, application sending, recurring scheduler, live Apify/credits, or Radar-side external search.
- Intended outcome: the home dashboard opens with explicit technical and LATAM/Argentina eligibility signals, while the full catalog remains available through `/jobs`.
- Changed scope: added a pure `filterTechnicalProfile` query projection, technical filter tests, a dashboard technical-priority view, a `/jobs?view=technical` catalog view and tab, and `AG024` error-memory guidance for the external-result-to-UI handoff.
- Reuse decision: `REUSE` existing query, dashboard card, explorer, provenance notice, pagination, and source controls. `CUSTOM` only the small pure technical filter because no existing owner represented the configured role/stack/location criteria.
- Privacy contract: the UI exposes technical terms and published location eligibility only; it does not read, store, or score the user's CV.

### Validation

| Command or check | Result |
| --- | --- |
| Targeted query test | PASS; 6 tests |
| `npm run validate:conventions` | PASS; 123 files scanned |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npx vitest run --no-file-parallelism --maxWorkers=1` | PASS serially; 43 files and 228 tests |
| `npx vitest run --coverage --no-file-parallelism --maxWorkers=1` | PASS serially; 100% across 33 fully covered files (1078/1078 statements, 1006/1006 branches, 237/237 functions, 857/857 lines) |
| `npm run build` | PASS; Next.js 16.4.6 production build |
| Local catalog readback | PASS; 548 persisted offers, 205 technical/LATAM matches, updated 2026-11-20 |
| Runtime `/` smoke | PASS; 200, technical filter heading and local-origin notice rendered |
| Runtime `/jobs?view=technical` smoke | PASS; 200, technical heading/tab/count rendered |
| Runtime `/api/jobs?q=React` smoke | PASS; 200 and jobs payload returned |
| UI visual QA at 1366x768 | BLOCKED/PARTIAL; Computer Use stopped because Chrome's current URL could not be determined safely |

### Review and known gaps

- Two read-only subagent reviews completed with disjoint architecture/tests and product/UI scopes. Their actionable findings were applied: token-boundary matching, explicit Latin American location variants, exclusion of `Worldwide`, description-aware technical matching, shareable `/jobs?view=technical` state, semantic catalog links, compact criteria hierarchy, and accurate “local catalog” copy. One follow-up reviewer did not return a final report, so review coverage remains `PARTIAL`.
- The remaining review gap is component-level interaction coverage for the client explorer; pure route-contract tests cover the shareable view paths, while runtime HTTP smoke covers the rendered server output.
- The local catalog is currently a 2026-11-20 snapshot. The filter is implemented and verified against it; a future fresh search must still complete the delegated batch/import/readback flow before it can claim current offers.
- Default Vitest file parallelism also timed out the Windows filesystem-lock test once; the one-worker serial reruns passed. See `TEST011` and `TEST012` in the current project error memory.
- Final status: `PARTIAL`; functional checks pass, but exact 1366x768 visual capture is unavailable because the required intensive UI skill is missing and Computer Use could not safely identify the active Chrome URL.

### Development review record

- Reviewer A: `Huygens` — architecture, modularity, tests, data flow, failures, gaps, simplification, and readability.
- Reviewer B: `Mencius` — product intent, natural language, hierarchy, redundancy, ambiguity, accessibility, and UI/UX clarity.
- Existing capability check: reused the shared query, sorting, dashboard, explorer, provenance notice, source controls, pagination, and local catalog repository. The only custom owner is the pure technical projection because no existing module represented these explicit role, stack, and published-location criteria.
- Result presentation: existing offer cards and the `/jobs` explorer are retained; a compact criteria panel and a shareable technical view make the projection visible without adding a second catalog.

| ID | Severity | Finding | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| R-001 | P1 | Broad substring matching could accept false technical signals. | fixed | `src/lib/jobs/query.ts`, TC-061, serial Vitest and coverage |
| R-002 | P1 | Role, stack, description, and regional variants were under-specified. | fixed | `src/lib/jobs/query.ts`, TC-061, catalog readback 205/548 |
| R-003 | P1 | The filtered result needed a visible application handoff instead of chat-only delivery. | fixed | `/`, `/jobs?view=technical`, `AG024`, runtime HTTP smoke |
| R-004 | P2 | Technical view state and tab semantics were not shareable or explicit. | fixed | `src/lib/jobs/routes.ts`, semantic `Link` navigation, route tests |
| R-005 | P2 | One follow-up reviewer report and exact 1366x768 visual evidence were unavailable. | deferred / PARTIAL | reviewer closeout, missing intensive UI skill, `test_case.md` validation table |

## 2026-12-03 - Fresh external search, delegated batches, and local catalog import

- Owner: `Radar Laboral` for importing, validating, deduplicating, persisting, and displaying the catalog; the specialized external operator owned public discovery and used the CV only outside Radar to choose technical search terms.
- Reason: replace the mistaken local-only projection with an actual fresh discovery and import run for the user's current Full Stack profile.
- Out-of-scope check: no CV, Gmail/Drive content, private profile, personal score, application sending, recurring scheduler, live Apify/credits, or UI-triggered external search was stored in Radar.
- Profile-derived search terms: `Full Stack`, `backend`, `React`, `Node`, `.NET`, `ERP`, and `API`, based on the external Drive CV; the CV itself was not written to the repository or batch.
- Sources executed: Remotive, Himalayas, Get on Board, Jobicy, and Remote OK through `scripts/collect.ts`; 11 verified ATS boards were also attempted for `Argentina`/`LATAM` and returned zero eligible records. Unsupported location filters were reported rather than silently applied.
- Delegated flow: each versioned batch was written under ignored `data/agent-staging/2026-12-03-*.json`, then passed through `scripts/agent-ingest.ts`; no normalized rows were hand-edited in model output.

### Discovery and import counts

| Count | Result |
| --- | --- |
| Raw valid records across seven role queries | 1,591 |
| Invalid/discarded records at staging | 0 |
| Within-query duplicate records reported | 7 |
| Unique fresh observations after cross-query/source deduplication | 748 |
| Fresh technical/LATAM matches | 246 |
| Technical matches in the full persisted catalog | 379 |
| Persisted catalog size after readback | 1,162 |
| Catalog `updatedAt` | 2026-12-03T23:17:51.294Z |

### Verification

- Local readback confirmed `data/local/catalog.json` contains 1,162 offers and 748 observations from the fresh run; the dashboard and `/jobs?view=technical` rendered HTTP 200 and contained the 379-result technical projection after import.
- The source matrix is materially expanded but not complete for every country-specific board and official ATS family. The run remains `PARTIAL` for exhaustive Latin American coverage; no claim of “all offers” is made.
- This run directly corrects `AG025`: the UI projection now has a real imported catalog behind it, while its technical filter remains a presentation projection and does not claim personal compatibility scoring.

### Delivery-channel correction

- User correction recorded as `AG026`: future job-search runs are app-first. Radar is the result surface; chat is limited to a completion receipt, bounded counts, source coverage, gaps, and the relevant route/evidence pointer. A PDF is produced only on explicit request.
- The application currently exposes the imported result through `/` and `/jobs?view=technical`; no offer list is required in the chat handoff.
- The broader prior mistake is now promoted from a pending note to `AG027`: the 27-offer result was a narrow shortlist, not complete Latin American coverage. Its prevention is the mandatory search-run gate in `AGENTS.md` and the app-first delivery contract.

### Tool and format correction

- User correction recorded as `AG028`: use authorized applications, installed skills, and repository scripts as the mandatory path for discovery, profile reading, batch processing, import, verification, and explicit exports.
- No format is invented when the user has not requested one. The app remains the default delivery; PDF/document/structured-data export is an adapter over the verified catalog, and a fallback requires an explicit blocker plus user direction.

## 2026-12-03 - Repeatable search contract and dashboard highlights

- Owner: `Radar Laboral` for catalog presentation and storage-integrity readback; the specialized external operator and delegated ingestion tool remain responsible for discovery, processing, and batch creation.
- Reason: make repeated user-requested searches comparable across runs and make the first review pass visible in the application without falling back to a chat offer list.
- Out-of-scope check: no CV storage, Gmail/Drive integration, personal scoring, application sending, Radar-side search, scheduler, cron, background collector, paid Apify usage, or PDF export was added.
- Intended outcome: the dashboard shows three compact `Destacadas` from the imported technical catalog, keeps the remaining catalog below, and always exposes `/jobs` plus `/jobs?view=technical`.
- Changed scope: `getTechnicalHighlights`, dashboard compact-card reuse, repeatable-run contract, error memory, and test inventory.
- Existing capability check: reused the existing technical filter, `JobCard`, provenance notice, explorer routes, and local catalog boundary. No second offer-card owner or new UI library was added.
- Reuse decision: `REUSE` existing card, query, route, and source-of-truth owners; `CUSTOM` only the small pure recent-catalog projection because no existing owner exposed this bounded dashboard slice.
- Public contract: highlight ordering uses `discoveredAt`, then `postedAt`, then stable ID; invalid dates go last. It is a recent-catalog view, not personal compatibility ranking.

### Review record

- Reviewer count: `2` read-only reviewers with disjoint scopes.
- Reviewer A: architecture, ownership, modularity, tests, data flow, failure paths, and scope drift.
- Reviewer B: product intent, language, hierarchy, accessibility, redundancy, and desktop UI risk.

| ID | Severity | Finding | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| R-006 | P1 | Ranking by technical-signal count would exceed Radar's catalog presentation boundary. | fixed | Removed signal-count tie-breaker; ordering is observation/publication/ID only; `query.test.ts` TC-252 |
| R-007 | P1 | Six full cards would make the first review pass too heavy at desktop size. | fixed | Three compact cards reuse `JobCard`; highlights are removed from the lower preview |
| R-008 | P1 | General catalog and technical catalog needed separate, always-visible destinations. | fixed | `/jobs` and `/jobs?view=technical` links rendered in dashboard smoke |
| R-009 | P2 | New compact-card code duplicated the existing card owner and repeated the detail link. | fixed | `JobCard` now owns compact/full presentation and has one detail link |
| R-010 | P2 | The new test initially omitted a derived fixture from its non-mutation expectation. | fixed | `Agent/error-memory/errors/test-errors.md` TEST013; focused test and coverage rerun |

### Validation

| Command or check | Result |
| --- | --- |
| `npx vitest run src/lib/jobs/query.test.ts --no-file-parallelism --maxWorkers=1` | PASS; 7 tests |
| `npx vitest run --no-file-parallelism --maxWorkers=1` | PASS; 43 files, 229 tests |
| `npx vitest run --coverage --no-file-parallelism --maxWorkers=1` | PASS; 100% across 33 fully covered files (1089/1089 statements, 1013/1013 branches, 240/240 functions, 866/866 lines) |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm run validate:conventions` | PASS; 123 files scanned |
| `npm run demo:validate` | PASS; 5 demo offers |
| `npm run build` | PASS; Next.js 16.4.6 |
| Runtime `/`, `/jobs`, `/jobs?view=technical` | PASS; HTTP 200; home contained `Destacadas`, general-catalog link, technical link, and technical count |
| Runtime `/api/health`, `/api/jobs?q=React` | PASS; HTTP 200 and jobs payload returned |
| Visual QA at `1366x768` | PARTIAL; required `intensive-ui-questioning` skill is missing at the mandated path, so no exact visual capture is claimed |

### Status

`PARTIAL` because exact 1366x768 visual evidence remains unavailable. Functional checks, architecture review, and app-first runtime smoke passed. The broad-source coverage item in `Agent/error-memory/PENDING.md` remains open until the country/source/pagination matrix is exhausted.

## 2026-12-03 - Fast discovery and user-provided source intake

- Owner: specialized external operator and delegated ingestion tool for discovery and processing; Radar Laboral remains responsible only for import, storage integrity, deduplication, provenance, and display.
- Reason: reduce serial search latency and make user-supplied sites/tools useful without treating every URL as an automatic source.
- Changed scope: `Agent/core/external-job-search-coverage.md` fast discovery path and source/tool intake contract; `AGENTS.md` search-run gate.
- Existing capability check: reused the source registry, existing parallel connector execution, bounded ATS board registry, and delegated batch boundary. No new Radar-side provider or UI search trigger was added.
- Non-goals: no crawler, login bypass, CAPTCHA handling, Apify execution, scheduler, background collector, CV storage, or application workflow.
- Validation: documentation/source-of-truth readback completed; no runtime code changed, so product tests were not rerun for this documentation-only update. The existing broad-coverage item remains `PARTIAL` until the country/source/pagination matrix is expanded.

## 2026-12-03 - Broad refresh, browser-reviewed offers, and evidence buckets

- Owner: `Radar Laboral` for catalog import, integrity validation, deduplication, persistence, and display; the specialized external operator owned Google/Chrome and public-source discovery. Reason: refresh the catalog from zero, include the user's requested Google/Computrabajo path, and leave the result in the application. Out-of-scope check: no CV/Drive storage, personal scoring in Radar, application sending, scheduler, Apify credits, or Radar-side external search.
- Profile intake used outside Radar: remote first; Córdoba/CABA hybrid acceptable to discuss; provisional salary floor `ARS 1,800,000/month` with gross/net and currency ambiguity kept explicit. No private profile data was written to Git or the catalog.
- Runtime sources refreshed through `scripts/collect.ts` and `scripts/agent-ingest.ts`: Remotive, Jobicy, Remote OK, Himalayas, and Get on Board. ATS and local official sites remained part of the registered matrix; this run did not claim exhaustive country-by-country coverage.
- Browser-reviewed public sources: Google search results, Computrabajo offer pages, and Get on Board detail pages. Five minimal references were previewed and persisted through `scripts/import-reviewed-offers.ts`; manual-review rows keep source attribution and do not claim independently verified vacancy status.

### Counts and readback

| Count | Result |
| --- | --- |
| Runtime raw records | 375 |
| Runtime valid/discarded/within-batch duplicates | 375 / 0 / 0 |
| Human-reviewed references | 5 / 5 unique / 0 duplicates |
| Persisted catalog after both imports | 1,268 offers |
| Technical projection read from raw catalog | 402 |
| Technical projection visible in rendered list/dashboard | 213 |
| Runtime API readback | `/api/health` 200 with `dataOrigin=local`; `/api/jobs?q=React&limit=5` 200 |

### Product change and validation

- `src/lib/jobs/query.ts` now recognizes Argentine localities used by the project scope (`Córdoba`, `Cruz del Eje`, `Capilla del Monte`, `Villa de Soto`, `Buenos Aires`, `CABA`, and `Capital Federal`) plus technical leadership/architecture role terms and `Fullstack`/`NodeJS`/`NextJS` variants. `query.test.ts` covers Córdoba and CABA lead matches.
- `src/components/radar-dashboard.tsx` now derives three non-personal evidence buckets: remote with a published range, Córdoba/CABA location, and most recent technical observation. Highlight cards show salary, work mode, location, and the existing save action.
- Reuse decision: `REUSE` the existing `JobCard`, `SaveJobButton`, query filter, provenance notice, source list, routes, and pagination; no new UI dependency or second catalog was added. Maintenance owner remains `RadarDashboard` plus `src/lib/jobs/query.ts`.

| Command or check | Result |
| --- | --- |
| `npx vitest run src/lib/jobs/query.test.ts --no-file-parallelism --maxWorkers=1` | PASS; 7 tests |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npx vitest run --no-file-parallelism --maxWorkers=1` | PASS; 43 files, 229 tests |
| `npm run test:coverage` | PASS; 100% across 33 covered files (1089/1089 statements, 1013/1013 branches, 240/240 functions, 866/866 lines) |
| `npm run validate:conventions` | PASS; 123 files scanned |
| `npm run build` | PASS; Next.js 16.4.6 |
| `npm run demo:validate` | PASS; 5 demo offers |
| Browser `/` smoke | PASS; local-origin notice, 1,268 catalog offers, 213 technical results, and all three evidence buckets rendered |
| Browser `/jobs?view=technical` smoke | PASS; 213 technical opportunities, source filter, pagination, and original-detail links rendered |
| Visual inspection | PARTIAL; CUA screenshot showed no overlap/clipping in the observed dashboard and highlight cards, but exact 1366x768 measurement was unavailable because the required `intensive-ui-questioning` skill is missing and Chrome headless did not produce a capture |
| Independent subagent review | PARTIAL with actionable findings addressed; two read-only reviewers returned `PARTIAL`, and their findings on stack variants, modality, location readability, focus ring, and save action were addressed. Repost groups and exact 1366x768 remain open. |

### Status and remaining gap

`PARTIAL`: functional import, app rendering, technical filtering, and runtime checks passed. The broad LATAM coverage item in `Agent/error-memory/PENDING.md` remains open because the country/source/pagination matrix is not yet exhaustive. Salary comparisons are not silently normalized: the catalog preserves source strings, and manual-reviewed rows show `Salario no informado` in Radar when the importer is not permitted to store the observed figure.
