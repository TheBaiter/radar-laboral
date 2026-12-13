# Project Overview

## Purpose

Route broad orientation for changes to Radar Laboral structure, data flow, or product scope.

## When to read

- changing source-of-truth files or product scope;
- changing the relationship between explicit offline import, local JSON persistence, and the UI;
- starting a task that does not fit a narrower document.

## Product and stack

Radar Laboral is a private local CLI-first toolkit and catalog of job offers across occupations. The current product boundary is import, storage-integrity validation, deduplication, ignored local JSON persistence, and Next.js presentation with source provenance and original URLs. A specialized agent discovers offers and delegates raw-result processing and batch creation to a dedicated tool/script. Radar does not search external sources in its normal flow. All persistence is local JSON; no remote database implementation remains. Explicit selection/status storage is compatibility-only under the current catalog-only boundary.

- Next.js 16 App Router
- React and strict TypeScript
- Tailwind CSS 4
- Zod contracts for external and demo data
- Ignored local JSON repository in `data/local/`
- No public deployment, account, login, CV, personal scoring, application submission, cron, or GitHub Actions-based acquisition. User-authorized synthetic technical QA is separate from the product; see AGENTS.md.

## Source of truth

- `AGENTS.md`: canonical repository contract.
- `Agent/INDEX.md`: task router.
- `data/demo/jobs.json`: canonical demo snapshot.
- `data/local/catalog.json`: ignored local catalog written by the explicit import boundary; never commit it.
- `src/lib/jobs/`: contract, normalization, demo validation, query, local JSON repository, lifecycle, metadata and public source knowledge.
- `scripts/radar.ts`: canonical offline CLI for schema/help, validate, save, refresh, list, get, stats and close. `src/lib/jobs/radar-client.ts` uses the existing locked JSON store; `catalog-lifecycle.ts` owns date/status rules. The operator contract is `.agents/skills/job-search-operator/SKILL.md`. See test_case.md for verification.
- `scripts/import-reviewed-offers.ts`: compatibility adapter; bounded link-and-metadata import from an explicitly reviewed local staging file, never a portal scraper. See `Agent/job-search/human-reviewed-offer-import.md`.
- `Agent/data/sources/INDEX.md`: generated categorized source views, <=25 references per page; `radar sources` reads validated original records via source-directory-data.ts and source-directory.mjs. No network or catalog access. `npm run sources:index "--" --check` and synchronization tests guard derived pages.
- `Agent/data/job-source-catalog.json`: Agent-owned memory of public search URLs, source status, location profiles, and access rules; it is not a Radar search trigger.

## Main routes

- `/`: read-only job explorer.
- `/jobs`: same active-only list. Inactive data remains available through the offline client.
- `/jobs/[id]`: job detail.
- `/providers`: active catalog counts by source.
- `/runs`: imported-batch and persistence history.
- `/settings`: offline import guidance only. POST `/api/collections/run` returns 410.

## Data flow

`specialized agent -> delegated ingestion tool/script -> versioned catalog batch -> Radar import -> storage-integrity validation -> deduplication -> ignored local JSON -> repository/API -> catalog UI`

Keep data provenance and demo origin visible. Do not describe a demo snapshot as live data. Do not add a CV, personal scoring, application, ChatGPT bridge, cron, or Apify execution to this path.

## Local-only retirement (2026-12-12)

The user confirmed JSON-only storage. Provider runners, Apify/Supabase SDKs, remote verification scripts and SQL migrations were removed from the tracked source. Existing local catalog schema and metadata are retained. The former collection endpoint remains a side-effect-free 410. Public registries and ATS references are unchanged. No remote or private data operation was performed. [Previous architecture](https://github.com/TheBaiter/radar-laboral/blob/eb71e988798a6f62f6f819a517c196cdcaa1d972/Agent/development/project-overview.md) is historical evidence only. Synthetic dependency installation, tests and desktop QA passed in run 49044992225; actual local and fresh-agent acceptance remain under #41. See test_case.md.

## Open issue routing (2026-12-12, 3 open issues)

- #41 (P0): finish offline client QA and verify local-only dependency retirement. #39 import QA consolidated here.
- #36 (P0): fresh external-agent search and repeat-search validation, with actual CLI receipts and frontend readback. Not an engineering collector task.
- #37 (P1): public source knowledge, verified URLs and access constraints. No internal provider integration.

Closed as obsolete or outside scope: #16, #20, #22, #24, #25, #26, #29, #38, #40. Consolidated: #21, #27, #35, #39. Completed scope reconciliation: #17. Historical issue text remains available; no issue deletion. The current mission in AGENTS.md supersedes old plans.

Actual local runtime and fresh-agent checks remain pending; the passing synthetic CI is evidence for its tested revision, not later host behavior.

## Current architecture

- `src/app`: App Router routes, shared explorer, detail, providers, runs, and settings.
- `src/components`: shell and interactive UI components.
- `src/lib/jobs`: local job contract, demo, normalization, locked JSON store, lifecycle, queries, explicit import and local marker metadata.
- `src/lib/jobs/source-directory-data.ts`, `source-registry.ts`, `local-employer-sources.ts`, `verified-ats-boards.ts`: offline source knowledge; no provider execution.
- `Agent/data/`: canonical public source/employer registries and generated bounded reference pages. Historic runtime fields are metadata, not executable permissions.
- `scripts/radar.ts`: explicit offline CLI. Use `npm run qa:visual` after a production build for the synthetic desktop round trip.
- `Agent/job-search/local-agent-workflow.md`: canonical local agent orchestration and retention contract.
