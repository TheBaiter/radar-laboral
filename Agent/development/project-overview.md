# Project Overview

## Purpose

Route broad orientation for changes to Radar Laboral structure, data flow, or product scope.

## When to read

- changing source-of-truth files or product scope;
- changing the relationship between collection, Supabase, and the UI;
- starting a task that does not fit a narrower document.

## Product and stack

Radar Laboral is a private local CLI-first toolkit and catalog of job offers across occupations. The current product boundary is import, storage-integrity validation, deduplication, ignored local JSON persistence, and Next.js presentation with source provenance and original URLs. A specialized agent discovers offers and delegates raw-result processing and batch creation to a dedicated tool/script. Radar does not search external sources in its normal flow. Optional Supabase compatibility remains available only as legacy storage compatibility. Explicit selection/status storage is compatibility-only under the current catalog-only boundary.

- Next.js 16 App Router
- React and strict TypeScript
- Tailwind CSS 4
- Zod contracts for external and demo data
- Ignored local JSON repository in `data/local/`; optional legacy Supabase repository
- No public deployment, account, login, CV, personal scoring, application submission, cron, or GitHub Actions

## Source of truth

- `AGENTS.md`: canonical repository contract.
- `Agent/INDEX.md`: task router.
- `data/demo/jobs.json`: canonical demo snapshot.
- `data/local/catalog.json`: ignored local catalog written by the explicit import boundary; never commit it.
- `src/lib/jobs/`: contract, normalization, demo validation, query, repository, versioned search criteria, source catalog, and shared collection service.
- `src/lib/connectors/`: legacy provider contracts retained for migration safety; they are not the normal Radar ingestion path. Apify stays disabled.
- `supabase/migrations/`: versioned database schema.
- `scripts/agent-ingest.ts`: compatibility import for catalog batch files.
- `scripts/radar.ts`: canonical offline CLI for schema/help, validate, save, refresh, list, get, stats and close. `src/lib/jobs/radar-client.ts` uses the existing locked JSON store; `catalog-lifecycle.ts` owns date/status rules. The operator contract is `.agents/skills/radar-laboral/SKILL.md`. See test_case.md for verification.
- `scripts/import-reviewed-offers.ts`: compatibility adapter; bounded link-and-metadata import from an explicitly reviewed local staging file, never a portal scraper. See `Agent/job-search/human-reviewed-offer-import.md`.
- `Agent/data/job-source-catalog.json`: Agent-owned memory of public search URLs, source status, location profiles, and access rules; it is not a Radar search trigger.

## Main routes

- `/`: primary dashboard.
- `/jobs`: searchable job explorer. Use ?view=archive for retained inactive offers.
- `/jobs/[id]`: job detail.
- `/providers`: active catalog counts by source.
- `/runs`: imported-batch and persistence history.
- `/settings`: offline import guidance only. POST `/api/collections/run` returns 410.

## Data flow

`specialized agent -> delegated ingestion tool/script -> versioned catalog batch -> Radar import -> storage-integrity validation -> deduplication -> ignored local JSON -> repository/API -> catalog UI`

Keep data provenance and demo origin visible. Do not describe a demo snapshot as live data. Do not add a CV, personal scoring, application, ChatGPT bridge, cron, or Apify execution to this path.

## Residual dependency audit (2026-12-12)

- Apify: src/lib/apify/client.ts imports apify-client; src/lib/connectors/apify.ts calls it. Existing apify usage script, provider adapters and coverage-gated tests remain. Do not run them or restore collection triggers. Remove obsolete modules, references, coverage targets and the dependency/lockfile together after verifying actual callers and local tests.
- Supabase: src/lib/jobs/offer-repository.ts still exposes legacy selection/status RPC paths through src/lib/supabase/admin.ts; verification scripts and migrations retain real remote compatibility. The normal catalog repository is local. Removing the SDK alone breaks these paths; retire after checking whether any legacy remote data requires preservation/export. Do not contact or migrate remote data without authorization. No remote audit was executed.
- Local cleanup uses catalog-cleanup.ts and removed-offers.ts with the existing lock/schema; catalog events now include lifecycle boundaries. Local browser/server refresh never fetches an external job source. Access need not be loopback-only, but this does not authorize exposing private user files or changing mutation safeguards.
- The full local dependency audit/build and new cleanup integration suite are pending. Do not delete compatibility code merely to reduce file count.

## Open issue routing (2026-12-12, 17 open issues)

- #41 is the implementation owner. Follow its Dec 12 scope and latest acceptance comments. #16 and #17 retain the ownership split only. Their earlier acquisition and application assumptions are superseded.
- #39 remains relevant for safe offline import QA. Use radar save and refresh as the primary path. Remote storage checks are separate compatibility work.
- #21, #27, #35, #36, #37 and #40 need reframing. Keep public source references, access constraints and external coverage research. Remove internal provider integration, acquisition metrics and network tests from catalog requirements.
- #22, #24, #25, #26 and #38 are obsolete as implementation requests. Do not restore collection controls, shared runners, Actor configuration or scraping. Keep offline parsing and provenance only where required.
- #20 and #29 remain deferred external operator work. They do not authorize applicant features in Radar.

This is a local assessment. No issue was changed or closed.
