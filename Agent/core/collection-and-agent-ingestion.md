# Collection And Agent Ingestion

## Purpose

This document defines the two supported ways to obtain job data without duplicating collection, validation, normalization, or deduplication logic.

## When to read

- running a manual collection;
- executing the request `Revisa postulaciones para mi`;
- preparing, reviewing, or ingesting a job batch;
- changing connector, staging, retention, or persistence behavior.

## When not to read

- a trivial UI-only change with no data, script, or ingestion impact;
- a known documentation typo with no contract change.

## Shared ownership

| Concern | Canonical owner | Responsibility |
| --- | --- | --- |
| Provider calls | `src/lib/connectors/` | Fetch and map source-specific payloads to `NormalizedJob`; Apify is optional and remains disabled unless its live safety contract passes. |
| Multi-provider collection | `src/lib/jobs/collection.ts` | Run providers concurrently, isolate failures, validate output, and deduplicate. |
| Batch contract | `src/lib/jobs/batch.ts` | Validate the versioned envelope and job fields, apply defaults, and deduplicate again at ingestion. |
| Manual command | `scripts/collect.ts` | Choose direct persistence or safe agent staging and emit structured events. |
| Contextual agent review | Codex/agent workflow | Use authorized CV, history, skills, and preferences to filter open jobs, score relevance, and decide retain/discard. |
| Agent ingestion | `scripts/agent-ingest.ts` | Accept only `agent-processed`, persist when configured, and update the demo projection. |
| Local demo import | `scripts/demo.ts` | Import a processed batch into the demo snapshot without claiming database persistence. |
| Database writes | `src/lib/supabase/admin.ts` | Upsert normalized records only when server-side Supabase configuration exists. |

## Mode A: manual collection

Run:

```text
npm run collect
```

The command calls the configured connectors with a bounded limit, validates the normalized output, removes duplicates, and upserts into Supabase only when the server-side configuration is present. Without that configuration it reports `persistence_skipped`; it does not silently replace the demo snapshot with live data.

Staged output is resolved after its parent directory is created and realpathed; an output file that is itself a symlink is rejected so collection cannot write through staging to another location.

When a collection context provides `timeoutMs`, each provider receives a bounded `AbortSignal`. The current CLI uses a 30-second provider deadline so a stalled source cannot keep the local workflow open indefinitely. Unknown provider work-mode values are normalized to `No informado` rather than guessed as remote. A source is eligible for stale-row cleanup only when every received candidate is valid or the provider explicitly returns an empty successful response; partial or all-invalid responses are kept out of cleanup so bad source data cannot hide prior offers.

When Supabase persistence is enabled, a completed source updates `last_seen_at` and reactivates rows it returned. Rows not seen in that completed source are marked inactive and the repository reads only active rows. A failed source is excluded from that cleanup, so one provider outage does not hide its previous offers. Agent-reviewed batches do not deactivate sources because they are filtered snapshots, not complete provider responses.

Before the job upsert, persistence checks existing canonical URLs. A cross-source collision is reported in `canonicalConflicts` and skipped instead of violating the database unique constraint or failing the complete batch.

Apify is not called by default. Read `Agent/core/apify-and-usage.md` before enabling it. Live mode requires an allowlisted actor, a per-run charge cap, and a cumulative budget. Each observed run is recorded in the ignored local usage ledger.

## Mode B: agent-assisted collection

Use this mode for `Revisa postulaciones para mi`.

1. Stage the shared collector output without persisting unreviewed jobs:

   ```text
   npm run collect -- --output data/agent-staging/<run-id>.json
   ```

   On this npm 11 Windows setup, the same option is also available as `RADAR_COLLECT_OUTPUT=data/agent-staging/<run-id>.json` (PowerShell: `$env:RADAR_COLLECT_OUTPUT=...` before `npm run collect`) to avoid npm's custom-flag warning.

2. Read the staged batch as the agent. Use only authorized user context. Add the contextual decisions that deterministic code cannot infer safely: open/current status, relevance to the user, explainable match signals, stale or low-confidence discard decisions, and useful tags. Do not invent salary, company status, availability, or application outcomes.

3. Write a processed batch inside `data/agent-staging/` with this envelope:

   ```json
   {
     "version": 1,
     "mode": "agent-processed",
     "generatedAt": "2026-11-09T00:00:00.000Z",
     "jobs": []
   }
   ```

4. Ingest only the processed batch:

   ```text
   npm run agent:ingest -- data/agent-staging/<run-id>.processed.json
   ```

   The command validates and deduplicates again, persists to Supabase when configured, and writes the validated local demo projection for fallback and local review. The input path must resolve inside `data/agent-staging/`, including after symlink resolution. It rejects a raw `agent-input` batch so unreviewed collection output cannot enter the UI through this path.

The agent reports the actual tool state: `available and used`, `configured but not used`, `unavailable`, or `not configured`. Apify is used only when it is actually available and authorized in the current session.

## Demo-only import

`npm run demo:ingest -- path/to/processed-batch.json` remains a local demo importer. It accepts the legacy `{ "jobs": [] }` shape for compatibility and the versioned envelope. It writes only `data/demo/jobs.json`; it does not claim Supabase persistence.

## Retention and safety

- Staging is inside the project and ignored by Git. Do not place raw CV text, credentials, service-role keys, or private profile data in a batch.
- Invalid, duplicate, closed, stale, and low-confidence candidates may be discarded during agent preprocessing. Saved opportunities are protected unless the user explicitly asks for deletion.
- Neither mode submits applications, contacts employers, creates accounts, or sends external messages.
- A successful command is not evidence of database persistence unless the structured event reports it and the configured path was verified.

## Debugging path

Trace a run in this order: connector result -> `CollectionResult` counts and failures -> batch envelope -> `PreparedJobBatch` counts -> Supabase upsert or demo snapshot -> repository data origin -> localhost route. Use structured events from `src/lib/logging.ts`; do not add direct console output.
