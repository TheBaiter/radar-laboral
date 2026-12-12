# Apify And Usage Control

Historical implementation reference only. The permanent mission in root AGENTS.md prohibits internal provider calls, scraping, collection and live Apify. Do not use this document as a job-search procedure or permission to extend the old runtime.

## Current delivery freeze

Apify is reserved for a separate future user-approved scope. Even with valid credentials, do not enable or run it during this delivery. No Actor calls, credit consumption, or billing tests are authorized. The live-mode contract below is documentation for future work, not permission to execute it.

## Purpose

This document owns the optional Apify Actor adapter, explicit spend gates, local usage ledger, and cost visibility.

## When to read

- changing Apify configuration, Actor execution, dataset mapping, or usage accounting;
- reviewing the frozen Apify boundary for the catalog;
- changing `/runs` cost visibility or the `apify:usage` command;
- investigating an Apify run, budget block, or unknown cost.

## When not to read

- a manual connector change that does not touch Apify or usage accounting;
- a UI typo unrelated to `/runs` or `/providers`.

## Safety contract

- Apify is disabled by default with `APIFY_RUN_MODE=disabled`.
- The repository does not execute Actors during tests, build, demo validation, or ordinary startup.
- Live mode requires `APIFY_API_TOKEN`, `APIFY_ACTOR_ID`, `APIFY_ALLOWED_ACTORS`, `APIFY_MAX_TOTAL_CHARGE_USD`, and `APIFY_BUDGET_USD`.
- The token is sent only in a server-side `Authorization: Bearer` header. It is never a `NEXT_PUBLIC_*` variable, URL query parameter, usage record, log field, or Agent document.
- The configured actor must be in the explicit allowlist. The per-run cap is reduced to the remaining cumulative budget.
- The base URL is not user-controlled: runtime requests are restricted to `https://api.apify.com` over HTTPS.
- A previous run with unknown dollar usage blocks the next live run. This prevents the local ledger from silently undercounting spend.
- No automatic retry is used for an Actor start. A known run ID is preserved when a later dataset read fails.

## Official application integration

The application follows Apify's agent guidance for code that outlives an interactive session: it uses the official `apify-client` package server-side with the token from `.env.local`. The REST-shaped transport remains injectable only for deterministic unit tests; the default runtime adapter does not call Apify through the browser or the UI.

## Environment contract

Copy `.env.example` to `.env.local` and fill secrets locally only:

```text
APIFY_RUN_MODE=disabled
APIFY_API_TOKEN=
APIFY_ACTOR_ID=owner~actor
APIFY_ALLOWED_ACTORS=owner~actor
APIFY_BUDGET_USD=1.00
APIFY_MAX_TOTAL_CHARGE_USD=0.50
APIFY_MAX_RUNS_PER_COMMAND=1
APIFY_MAX_ITEMS=25
APIFY_TIMEOUT_SECS=300
APIFY_WAIT_FOR_FINISH_SECS=60
APIFY_MAX_POLLS=5
APIFY_INPUT_JSON={"query":"","limit":25}
```

For a future separately authorized delivery, the local file could use `APIFY_RUN_MODE=live` only after reviewing the Actor, input, per-run cap, and cumulative budget. That is not an instruction for the current delivery: the current factory always keeps Apify out and no real command is authorized here. A future command must be documented and authorized in that separate scope.

The legacy collector still isolates provider failures. This delivery never appends Apify: the existing native connectors remain compatibility code only, and a structured `collect.apify_disabled` event explains the frozen gate when legacy live mode is requested.

## Dataset contract

The Actor default dataset should emit one JSON object per opportunity. The mapper accepts these common aliases:

- required: `title` or `position`, `company` or `companyName`, and `url` or `jobUrl`;
- identity: `externalId`, `id`, or the URL;
- optional: `location`, `workMode`, `postedAt`, `description`, `tags`, `skills`, `technologies`, and `salary`.

The adapter maps valid items to `NormalizedJob`, strips HTML through the shared normalizer, drops malformed items, and lets the shared collector deduplicate them.

The live connector factory also requires both an observed usage summary and an `recordApifyUsage` callback. This prevents a live run from executing without a local cost receipt.

## Usage ledger and interpretation

`data/agent-runs/apify-usage.json` is local and ignored by Git. Each record stores the observed run ID, actor ID, status, dataset ID, item count, duration, `usageTotalUsd`, `usage`, and `usageUsd`. It never stores the API token or raw dataset payload.

The ledger includes compute units, external and internal transfer, dataset/key-value/request-queue operations, and proxy metrics when Apify returns them. `usageTotalUsd` is a subtotal observed for that run, not the account balance. Apify documents that historical dollar values are calculated using current service pricing and may be eventually consistent; the `/runs` card therefore labels the result as a local observed subtotal and distinguishes unknown costs.

Use:

```text
npm run apify:usage
```

The command emits a structured `apify.usage_summary` event. `/runs` is the canonical UI owner for the same local summary; `/providers` reports whether the live contract is currently ready or blocked.

`readApifyUsageLedger` returns both validated records and an explicit status: `missing`, `valid`, or `invalid`. An invalid ledger is never presented as zero usage. Concurrent writes use a repository-local lock; a lock with a recorded timestamp older than five minutes is recoverable, while an unreadable or unowned lock remains active and is not removed blindly.

Model tokens are not available from this ledger. If a future model provider reports token usage, add a separate usage owner and keep it distinct from Apify compute units and platform charges.

## Debugging path

Trace: environment gate -> connector factory -> Actor run ID -> run status -> dataset items -> usage record -> normalized jobs -> agent staging -> `/runs`.

If the ledger is invalid, do not delete or overwrite it automatically. Inspect the file locally, preserve the error evidence without secrets, repair or archive it intentionally, then rerun `npm run apify:usage` before enabling live mode.
