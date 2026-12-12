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
- `scripts/collect.ts`: legacy internal collector retained only for migration safety; do not extend it without an explicit scope change.
- `scripts/agent-ingest.ts`: compatibility import for catalog batch files.
- `scripts/radar.ts`: canonical offline CLI for schema/help, validate, save, refresh, list, get, stats and close. `src/lib/jobs/radar-client.ts` uses the existing locked JSON store; `catalog-lifecycle.ts` owns date/status rules. The operator contract is `.agents/skills/radar-laboral/SKILL.md`. Full runtime validation pending.
- `scripts/import-reviewed-offers.ts`: compatibility adapter; bounded link-and-metadata import from an explicitly reviewed local staging file, never a portal scraper. See `Agent/job-search/human-reviewed-offer-import.md`.
- `Agent/data/job-source-catalog.json`: Agent-owned memory of public search URLs, source status, location profiles, and access rules; it is not a Radar search trigger.

## Main routes

- `/`: primary dashboard.
- `/jobs`: searchable job explorer.
- `/jobs/[id]`: job detail.
- `/providers`: compatibility source metadata; no live search from the UI.
- `/runs`: imported-batch and persistence history.
- `/settings`: currently contains the obsolete manual collection UI; target is catalog/import guidance only. `/api/collections/run` still exists and must be retired under #41. Do not use either acquisition path.

## Data flow

`specialized agent -> delegated ingestion tool/script -> versioned catalog batch -> Radar import -> storage-integrity validation -> deduplication -> ignored local JSON -> repository/API -> catalog UI`

Keep data provenance and demo origin visible. Do not describe a demo snapshot as live data. Do not add a CV, personal scoring, application, ChatGPT bridge, cron, or Apify execution to this path.
