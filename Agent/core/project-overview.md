# Project Overview

## Purpose

Route broad orientation for changes to Radar Laboral structure, data flow, or product scope.

## When to read

- changing source-of-truth files or product scope;
- changing the relationship between collection, Supabase, and the UI;
- starting a task that does not fit a narrower document.

## Product and stack

Radar Laboral is a private local catalog of normalized software job offers. Its current implementation covers manual CLI collection, technical search criteria, validation, normalization, deduplication, ignored local JSON persistence, and Next.js presentation with source provenance and original URLs. Optional Supabase compatibility remains available when explicitly selected. Explicit selection/status storage has been implemented and locally verified under #18/#19/#33; it is not an application workflow. The current user-directed delivery phase is data acquisition and quality (#35-#38), not CV, Gmail, or application preparation.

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
- `data/local/catalog.json`: ignored local catalog written by manual collection; never commit it.
- `src/lib/jobs/`: contract, normalization, demo validation, query, repository, versioned search criteria, source catalog, and shared collection service.
- `src/lib/connectors/`: provider contracts for five public aggregate sources plus configured Greenhouse/Lever/Ashby company boards; Apify stays disabled. Company-board APIs require verified company slugs and are not global job search.
- `supabase/migrations/`: versioned database schema.
- `scripts/collect.ts`: manual CLI entry point over the shared search/collection service and direct persistence.
- `scripts/agent-ingest.ts`: legacy compatibility for old catalog batch files only.
- `scripts/import-reviewed-offers.ts`: bounded link-and-metadata import from an explicitly reviewed local staging file, never a portal scraper. See `Agent/core/human-reviewed-offer-import.md`.

## Main routes

- `/`: primary dashboard.
- `/jobs`: searchable job explorer.
- `/jobs/[id]`: job detail.
- `/providers`: connector status.
- `/runs`: technical collection history.
- `/settings`: technical criteria, browser-local preferences, and the explicit manual collection entry point; no personal profile or application workflow.

## Data flow

`manual collect -> connector result -> Zod validation -> normalization -> deduplication -> ignored local JSON or explicit legacy Supabase projection -> repository/API -> catalog UI`

Keep data provenance and demo origin visible. Do not describe a demo snapshot as live data. Do not add a CV, personal scoring, application, ChatGPT bridge, cron, or Apify execution to this path.
