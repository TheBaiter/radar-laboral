# Selection And External Status Contract

## Purpose

This document is the analysis boundary for issues #18 and #19. Read it before implementing persistent offer selection, selected-offer queries, or externally reported catalog statuses. It does not authorize CV, Gmail, Drive, OpenAI, application sending, webhooks, cron, or an agent bridge.

## Responsibility gate

- Owner: Radar Laboral.
- Reason: preserve explicit offer selections and minimal externally verified statuses as catalog metadata that an external operator may later read or report.
- Out-of-scope check: no CV, Gmail/Drive access, personal scoring, application submission, email content, attachments, credentials, scheduler, GitHub Actions, live Apify, or ChatGPT-to-localhost bridge.

## Current audit

| Existing structure | Observed behavior | Decision |
| --- | --- | --- |
| `saved_jobs` | One row per `job_id`; current route uses `status=saved` for a review marker and deletes the row when unmarked. Legacy check also permits `discarded` and `applied`. | Do not reinterpret `saved` as `selected`, and do not use `applied` as a new catalog state. Keep this compatibility marker stable until a reviewed migration exists. |
| `applications` | Legacy application-manager table with `planned`, `applied`, `screening`, `interview`, `offer`, `rejected`, and other application states. | Compatibility only. Do not populate, render, or extend it for #18/#19. |
| `search_profiles` | Legacy profile-shaped table with personal/evaluation-era fields. | Compatibility only. Technical search criteria remain versioned request data and browser-local preferences. |
| `jobs` | Stable UUID primary key, source/external identity, canonical URL, active flag, and normalized catalog fields. | Use `jobs.id` as the stable offer reference. Preserve `job_sources` provenance for cross-source deduplication. |
| Local catalog JSON | `data/local/catalog.json` stores review markers, selections, and minimal external-status projections in the normal local flow. | Never claim a review marker is a selection, or that any catalog status is a submitted application. Supabase remains compatibility-only. |

### Reuse, wrap, or migrate decision

Here `MIGRATE` means add a new schema entity in a reviewed migration; it does not mean copy or reinterpret legacy rows automatically.

| Existing owner | Decision | Maintenance owner and boundary |
| --- | --- | --- |
| `saved_jobs` and its save route/button | `REUSE` only as the existing saved/review marker. | Catalog review-marker owner; never reinterpret it as `selected`, `sent`, or an application record. |
| `jobs` and `job_sources` | `REUSE` for stable offer identity and source provenance. | Jobs repository and collection normalization; selection code may reference them but must not duplicate identity logic. |
| Supabase admin/configuration and Zod contracts | `WRAP` from any future selection/status repository or CLI. | Existing persistence and validation owners; service-role access remains server-side. |
| `offer_selections` | `MIGRATE` as a new catalog entity. | Selection repository; one current row per `job_id`, with explicit history/idempotency rules. |
| `offer_external_status` plus status events | `MIGRATE` as a separate catalog metadata entity. | External-status repository; it accepts operator reports only and never connects to Gmail/Drive. |
| `applications` and `search_profiles` | `REUSE` is forbidden; compatibility read/schema only. | Legacy compatibility owner; no new rows, UI, or transitions for #18/#19. |
| `localStorage` saved markers | `REUSE` only for offline review convenience. | Browser preference owner; never a source for remote selected-offer JSON. |

There is no existing owner for persistent selection or external status. A future implementation must add the two new repositories rather than wrap `saved_jobs` or `applications` into an ambiguous workflow.

## Decision: separate selection from review markers

Do not overload `saved_jobs`. A future implementation should add a catalog-owned `offer_selections` entity and a mandatory append-only event/history owner. The history is required because `cleared` is a reversible catalog decision, not deletion of the previous selection event.

Minimum proposed selection record:

```text
offer_selections
- id uuid primary key
- job_id uuid not null, stable reference to jobs.id
- selection_state selected | cleared
- selected_at timestamptz
- cleared_at timestamptz nullable
- created_at timestamptz
- updated_at timestamptz
- version bigint not null for optimistic concurrency
```

The table should have one current row per `job_id` and a uniqueness constraint on that key. The mandatory `offer_selection_events` table should retain `selected` and `cleared` events with an idempotency key, observed timestamp, and previous/new version. Re-selecting or clearing is handled by a transaction that updates the current row and appends exactly one event.

Minimum selection event fields are `id`, `job_id`, `selection_state`, `idempotency_key` (unique), `payload_hash`, `observed_at`, `previous_version`, `new_version`, and `created_at`. Selection writes require `expectedVersion`: an initial row uses 0, an existing row must match its current version, a repeated idempotency key with the same normalized payload returns the original result, and a stale version returns a stable conflict without changing current state or history. The write transaction first locks the existing `jobs` row with `FOR UPDATE`, then reads or creates the current selection row, appends one event, and updates the projection. The stable parent-row lock serializes the first-write race when no selection row exists.

Do not add `sent` to the selection state. `selected` means human/catalog intent; `sent` means an externally verified action and belongs to a separate minimal external-status record or event stream. This prevents the catalog from turning into an application manager.

## Minimal external status proposal

The next design task should use a separate `offer_external_status` current projection plus append-only status events. It must be tied to `job_id` and never store message bodies or attachments. The two tables are a proposal for the migration contract, not an authorization to implement them in this analysis lot.

Minimum current projection:

```text
offer_external_status
- job_id uuid primary key references jobs(id) on delete restrict
- status manual_action_required | sent_by_external_operator | delivery_failed | reply_received | failed | cancelled
- channel email | portal | other nullable
- attempt_id text nullable, bounded opaque identifier
- evidence_source operator_report | gmail | other not null
- evidence_ref text not null, bounded opaque identifier
- reason_code operator_confirmation_required | delivery_failure | technical_failure | operator_cancelled nullable
- observed_at timestamptz not null
- last_event_id uuid not null references offer_external_status_events(id)
- version bigint not null, starts at 1 and increments on every accepted event
- created_at timestamptz not null
- updated_at timestamptz not null
```

Minimum append-only event:

```text
offer_external_status_events
- id uuid primary key
- job_id uuid not null references jobs(id) on delete restrict
- event_type status_reported
- status as above
- channel as above
- attempt_id text nullable
- evidence_source as above, not null
- evidence_ref as above, not null
- reason_code as above
- observed_at timestamptz not null
- idempotency_key text not null unique
- payload_hash char(64) not null, SHA-256 of the normalized request fields
- previous_version bigint not null
- new_version bigint not null
- created_at timestamptz not null
```

The migration should create `offer_external_status_events` before `offer_external_status`, or add the `last_event_id` foreign key in a later `ALTER TABLE`, so the dependency order is deterministic.

The database check constraints and the Zod contract must reject unknown statuses, channels, evidence sources, reason codes, empty identifiers, and values above the agreed bounds. Every persisted status requires `evidence_source` and `evidence_ref`. `reason_code` is required for `manual_action_required`, `delivery_failed`, `failed`, and `cancelled`; it is null for `sent_by_external_operator` and `reply_received`. `reply_received` requires an opaque message or thread correlation in `evidence_ref`. If `evidence_source=gmail`, `channel` must be `email`; other source/channel combinations must be explicitly allowed by the contract. `evidence_ref`, `attempt_id`, and `idempotency_key` are opaque identifiers only: reject whitespace, control characters, query strings, fragments, message bodies, email addresses, credentials, and arbitrary free-form URLs. `reason_code` replaces a free-text explanation to reduce accidental personal-data storage. The exact bound should be shared by the Zod contract and the migration, with 128 characters as the implementation bound.

Both status writes and selection writes first lock the stable `jobs` parent row with `FOR UPDATE`. If that row does not exist, return `OFFER_NOT_FOUND`; if it exists but has no current projection, the parent lock serializes competing `expectedVersion=0` inserts. Within the same transaction, verify the expected version, enforce the idempotency hash, append history, update the current projection, and commit. A unique-key violation from an unexpected retry is resolved by re-reading the idempotency key and returning either the original result or `CONFLICT`.

Issue #19's Gmail-shaped fields are intentionally mapped rather than copied into the schema:

| Proposed external field | Catalog treatment |
| --- | --- |
| `channel` | Keep as a small enum (`email`, `portal`, `other`); it describes the reported channel, not an integration. |
| `attempt_id` | Keep as a bounded opaque operator correlation ID. |
| `gmail_message_id` or `gmail_thread_id` | Store only one opaque `evidence_ref` when an external operator reports it with `evidence_source=gmail`; do not add Gmail columns or a connector. |
| `sent_at` | Represent the accepted event's `observed_at`; do not infer it from a message. |
| `last_reply_message_id` or `reply_at` | Represent a later `reply_received` event and its opaque `evidence_ref`/`observed_at`; do not maintain a Gmail-specific projection. |
| `event_type` | Constrain to `status_reported`; the status enum carries the catalog meaning. |
| `application_id` | Omit. Radar does not create or join application-manager records; an external operator may keep that context outside Radar. |
| message body, attachment, CV path, token, or password | Reject and never persist. |

Allowed status vocabulary is intentionally small and evidence-oriented. The first implementation slice should start with `manual_action_required`, `sent_by_external_operator`, `delivery_failed`, `reply_received`, `failed`, and `cancelled`. `preparing` remains a reviewed extension only if an external operator demonstrates a catalog need for it; it is not a workflow engine.

| Status | Meaning | Required evidence |
| --- | --- | --- |
| `none` (sentinel; not persisted) | No external status reported. | None. |
| `preparing` (deferred) | An external operator is preparing an action. | Operator/reference context, not a CV or message body; review before adding. |
| `manual_action_required` | The operator must finish or inspect a step outside Radar. | Evidence source and constrained `reason_code`. |
| `sent_by_external_operator` | The external system confirmed that an action was submitted. | Evidence source plus stable external reference and timestamp. |
| `delivery_failed` | The external system reported a delivery failure or bounce. | Evidence source, external reference, and timestamp. |
| `reply_received` | A correlated incoming message was observed. | Message/thread ID, source, and timestamp; never body content. |
| `failed` | The external procedure failed technically. | Constrained `reason_code` and evidence source; never infer rejection. |
| `cancelled` | The external operator cancelled the procedure. | Evidence source and timestamp. |

`rejected`, `interview`, `offer`, and similar application lifecycle states are not part of the first catalog contract. They require a separate product decision and must not be copied from the legacy `applications` table.

## Stable identity, disappearance, and deduplication

- Use `jobs.id` as the request and selection identity. Do not use a title, URL string, or provider display name as the primary key.
- Keep `job_sources` links and original source URLs. A cross-source canonical merge must not move or silently duplicate a selection.
- Collection refresh should set `jobs.is_active=false` or otherwise mark an offer unavailable rather than deleting a selected offer.
- A selected or externally reported offer remains listable when `jobs.is_active=false`; the result must expose `isActive=false`. Inactive state does not erase history or block a later external report for the same stable `job_id`.
- A future migration should use a restrictive foreign key or a catalog tombstone policy so hard deletion cannot silently erase selection history. If hard deletion is ever required, retain a minimal catalog snapshot of `job_id`, source/external identity, canonical URL, and timestamps in the history record. A missing ID is different from an inactive row and must have a distinct error code.
- Cross-source deduplication must not silently reparent a selection. Until an explicit identity-alias migration exists, the surviving `jobs.id` is the existing stable row and a duplicate candidate remains linked through `job_sources`; no merge is performed by selection/status code. A later merge must record `old_job_id -> new_job_id`, preserve both identities in history, and define which row is returned by CLI pagination before it is enabled.
- Re-selecting an already selected offer is idempotent. Clearing an already cleared offer is idempotent. A conflicting transition must return a stable conflict, not overwrite history.

## Local, demo, and Supabase semantics

- The local browser marker `saved` remains a review convenience and is not a remote selection.
- `selected` and external statuses are persisted in the ignored local catalog file during the normal local flow. The optional legacy Supabase path remains explicit; do not simulate success in the browser or CLI when the local file cannot be read or written.
- Demo snapshot jobs are fixtures, not selected real offers. The UI must not show a selected count derived from the demo snapshot.
- Service-role credentials remain server-only. Never expose them through JSON, logs, browser bundles, or CLI output.
- Structured logs must redact or hash `evidence_ref` and `attempt_id`, omit raw request payloads, and never print message bodies, email addresses, URLs with query strings, credentials, CV paths, or tokens. `reason_code` may be logged only as its constrained enum value.

## #19 CLI/JSON contract proposal

The implementation should reuse the existing scripts, Zod boundaries, structured logging, and Supabase admin owner. It must not create an SDK for ChatGPT or a localhost bridge.

### List selected offers

Proposed command:

```text
npm run selections:list -- --selection-state selected --limit 50 --cursor <opaque> --json
```

Stable success envelope:

```json
{
  "version": 1,
  "origin": "supabase",
  "items": [
    {
      "jobId": "<uuid>",
      "selectionState": "selected",
      "selectedAt": "2026-11-18T00:00:00.000Z",
      "updatedAt": "2026-11-18T00:00:00.000Z",
      "isActive": true,
      "title": "Backend Engineer",
      "canonicalUrl": "https://example.invalid/jobs/1",
      "sources": ["remotive"]
    }
  ],
  "pagination": { "limit": 50, "nextCursor": null }
}
```

Rules: `--json` is the machine-readable contract; cursor values are opaque and bind the sort/filter version; items are ordered by `updatedAt DESC, jobId ASC`; the default limit is 50 and the maximum is 100; an invalid or expired cursor returns `CURSOR_INVALID`; an empty result is a successful empty `items` array; inactive jobs remain visible with `isActive=false`; demo/fallback results are never returned as real selections; no CV or personal fields are included. With `--json`, stdout contains only the JSON envelope and diagnostics/logging go to stderr. Without `--json`, human-readable output is allowed but is not a machine contract.

### Report an externally verified status

Proposed command:

```text
npm run external-status:update -- --id <job-id> --external-status sent_by_external_operator --evidence-source gmail --evidence-ref <message-id> --idempotency-key <key> --expected-version <n> --json
```

For an existing status projection, `--expected-version` is required; an initial report uses `0`. The CLI spelling is kebab-case (`--expected-version`); if the same value is represented in JSON or an internal service contract, its name is `expectedVersion`. This command reports an external assertion; it never reads, queries, validates, or interprets Gmail, Drive, or any other external system. The command must validate the status and evidence requirements before writing. `evidence-ref` may be a message, thread, provider, or operator reference, but the catalog stores only the bounded opaque reference and metadata. It never accepts message text, attachments, CV paths, passwords, or tokens.

Stable success envelope:

```json
{
  "version": 1,
  "origin": "supabase",
  "jobId": "<uuid>",
  "externalStatus": "sent_by_external_operator",
  "statusVersion": 2,
  "evidenceSource": "gmail",
  "evidenceRef": "<opaque-reference>",
  "observedAt": "2026-11-18T00:00:00.000Z"
}
```

Suggested exit codes:

| Code | Meaning |
| --- | --- |
| 0 | Valid operation completed. |
| 2 | Invalid arguments or invalid command configuration syntax. |
| 3 | Stable offer ID not found. An inactive existing offer is not this error. |
| 4 | Idempotency conflict or optimistic-concurrency mismatch. |
| 5 | Persistence or database failure. |
| 6 | Supabase persistence is unavailable, required Supabase configuration is missing, or the command is running in demo/local mode. |
| 7 | Cursor is invalid or expired. |

The error envelope should remain stable and should not include raw provider payloads or secrets:

```json
{ "version": 1, "error": { "code": "PERSISTENCE_UNAVAILABLE", "message": "Supabase no esta configurado" } }
```

### Idempotency and concurrent updates

- Require an idempotency key for every external status report. Normalize `job_id`, status, channel, attempt, evidence, reason, and `observed_at`, then hash those fields. Repeating the same key with the same hash returns the original result; reusing it with a different hash returns code 4. The key is globally unique, not merely unique per offer.
- Use `expectedVersion` for optimistic concurrency. An initial report may use `expectedVersion=0` when no projection exists; every later write must provide the current version. A missing or stale version returns code 4 and does not append an event or update the projection.
- Append the event and update the current projection in one database transaction. The transaction must lock the stable `jobs` parent row and then the current projection for `job_id`, verify the version, insert the unique idempotency key, increment the version, and commit both records. A retry after an unknown network result must query by idempotency key before attempting another write.
- `none` is the absence of a projection, not a persisted status. The first report may be any first-implementation status. Later reports may replace the current status only through the version-checked write above; no transition is inferred, scheduled, or generated from a missing reply. A repeated status with a new idempotency key is a new external report and must include its own observed evidence.
- `sent_by_external_operator`, delivery failure, and reply evidence remain distinct. Do not infer rejection from no reply, an ambiguous subject, or a missing row.

### MVP boundary versus deferred guarantees

The first implementation review should require only the following: separate current selection and external-status projections; mandatory append-only events for both; stable `job_id` identity; constrained status/evidence fields; idempotency keys; version-checked transactions; bounded CLI JSON; and explicit Supabase/demo behavior. These are needed to make a selected offer and an externally reported catalog status truthful.

The following are deliberately deferred: `preparing`, free-text operator notes, a richer attempt object, Gmail-specific columns, a Gmail/Drive connector, automatic polling or webhooks, application lifecycle states, identity-alias/merge automation, analytics, and a selected-offers UI before the remote repository exists. Deferring them keeps #18/#19 a catalog contract instead of an application manager.

## Implementation slices after this analysis

1. #18 migration/repository: add the selection entity, history/idempotency constraints, and read/write service; audit with a local Supabase integration test before UI changes.
2. #19 external-status schema/repository: add the minimal current projection and append-only status events, evidence constraints, idempotency uniqueness, and write service. This is separate from `offer_selections` and is the only owner allowed to store externally reported status metadata.
3. #18 UI: add a clearly named catalog selection action and selected-offers view only after remote persistence exists; preserve `saved` as a review marker and show explicit unavailable/demo states.
4. #19 CLI list: implement `--selection-state selected`, the versioned JSON envelope, bounded pagination, stable exit codes, and no-demo/no-secret behavior.
5. #19 CLI update: implement `external-status:update` with `--external-status`, evidence validation, idempotency, optimistic concurrency, append-only history, and adversarial retry tests.
6. Integration regression: prove offer refresh, cross-source deduplication, unavailable offers, repeated selection, concurrent update, and failed persistence without private data.

No migration, route, CLI command, or UI control should be implemented until these slices are separately reviewed and authorized against this contract.

## Required validation before implementation delivery

- Unit tests for state transitions, idempotency, stable error envelopes, and status evidence rules.
- Local Supabase migration/reset and integration tests with removable synthetic catalog records.
- CLI JSON snapshots and exit-code tests on Windows command forwarding.
- Regression checks that legacy `saved_jobs`/`applications` data is not reinterpreted or deleted.
- Desktop visual QA at the supported viewport if a visible selection surface is later added; no mobile scope unless explicitly reopened.

## Implementation checkpoint (2026-11-19; local QA pending)

This section records the actual implementation after the analysis above. The historical sections remain as decision history, not proof of runtime validation.

- Migration: `supabase/migrations/0006_offer_selection_external_status.sql`. New current/history tables `offer_selections`, `offer_selection_events`, `offer_external_status`, `offer_external_status_events`, plus global `catalog_operation_keys`. No destructive edit to `saved_jobs`, `applications`, or `search_profiles`.
- A repeated selection request with the same idempotency key returns the original receipt. A new key that repeats the current selected/cleared state also returns the current projection without increasing its version or appending a redundant state event; the new request key is still recorded in the global receipt table. A real state transition increments the version and appends one event.
- Mutations: service-role-only PostgreSQL RPC `catalog_set_selection` and `catalog_report_external_status`, with stable `jobs.id` parent row lock, a required expected version, atomic event/projection writes and replay by idempotency key.
- Selection API: local-only `GET/PUT /api/offer-selections`. `GET` returns selected and cleared row versions; the browser must preserve versions for cleared rows to permit future reselection without a conflict. No demo success. `PUT` requires a version and unique idempotency key.
- UI: existing `Guardar` remains the review marker. A distinct `Seleccionar` button exists on job cards/detail; `/jobs?view=selected` filters only the real selection projection. The client does not store selection IDs in localStorage. Status labels say "reported by external operator".
- CLI: `scripts/offer-cli.ts` with `npm run selections:list -- --json`, `npm run selections:set -- ...`, `npm run external-status:get -- ...`, `npm run external-status:update -- ...`. Under npm 11 on Windows, use `npx tsx scripts/offer-cli.ts list --json` etc. if npm misforwards flags. It does not call Gmail, read CVs or submit applications.
- Status input: required opaque evidence reference (not email, URL, token, text body or attachment); `evidenceSource`, status, channel, expectedVersion and idempotency key. `observedAt` is optional; when omitted the DB supplies the observation timestamp, and idempotency hashes the explicit null input for stable retries.
- Read contract: selected list with keyset cursor, 50 default / 100 max, stable JSON envelope. Status updates use fixed reason codes and small reported-event vocabulary. A missing response does not imply rejection.
- No public deployment or authentication is authorized. UI writes are confined to localhost and same-origin requests. If deployment beyond local host is ever required, the current route is NOT an authentication substitute and must be redesigned and re-reviewed.

**Historical QA gate:** At the time of this implementation checkpoint, the connector-session implementation had not yet been locally executed. That statement is retained as decision history, not as the current delivery status. The completed local validation is recorded below and in `test_case.md`; documentation alone is not treated as evidence of execution.

## Local validation completion (2026-11-19)

- Owner: Radar Laboral. Scope remained limited to catalog selection, minimal externally reported status metadata, Supabase persistence, the local CLI, and the Next.js catalog surfaces.
- An isolated local Supabase stack was started from the existing `supabase/config.toml`; migrations `0001` through `0010` were applied in order. The isolated database was reset only after creation and contained synthetic fixtures only. The stack was stopped and generated state was removed after verification.
- `npm run verify:offer-selections` passed against the live database. It covered first selection, same-key replay, new-key no-op, clear/reselect version continuity, stale-version and idempotency conflicts, concurrent writes, missing/inactive offers, pagination, status history/projection, direct-write defenses, protected deletion, anonymous/RLS boundaries, and independent `saved_jobs`. The structured result reported 5 synthetic jobs, 4 selected offers, 8 selection events, 3 status events, 2 pagination pages, one concurrent winner, and CLI exit codes `[0,2,3,4,5,6,7]`.
- `npm run verify:supabase` passed against Supabase with persisted catalog rows and concurrent same-source/cross-source deduplication. The CLI subprocess checks asserted versioned JSON, clean stdout/stderr, opaque evidence handling, pagination, status read/write, persistence failures, unavailable Supabase, invalid input, missing offers, conflicts, and invalid cursors.
- Browser QA at the supported desktop viewport `1366x768` verified real select, reload persistence, clear/reselect, selected-vs-saved separation, detail controls, external-status presentation, unavailable/error states, and no external application or messaging action. Console warnings/errors were zero in the final demo capture. The host-owned intensive UI receipt was unavailable and remains `PARTIAL/UNVERIFIED`; mobile QA remains out of scope.
- Static gates also passed: conventions, lint, typecheck, unit tests (173), coverage gate (100% of configured modules), build, and demo validation. The implementation and evidence were published in commits `b77ea16`, `8e60c97`, and `55a212c`; issues #18, #19, and #33 were closed as completed after the evidence was posted.
