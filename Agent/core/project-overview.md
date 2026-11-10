# Project Overview

## Purpose

Route broad orientation for changes to Radar Laboral structure, data flow, or product scope.

## When to read

- changing source-of-truth files or product scope;
- changing the relationship between collection, Supabase, and the UI;
- starting a task that does not fit a narrower document.

## When not to read

- a trivial edit in a known file;
- a task fully covered by the UI, quality, security, or error-memory route.

## Product and stack

Radar Laboral is a private local catalog of normalized software job offers.

- Next.js 16 App Router
- React and strict TypeScript
- Tailwind CSS 4
- Zod contracts for external and demo data
- Optional local Supabase repository
- No public deployment, account, login, CV, personal scoring, application submission, cron, or GitHub Actions

## Source of truth

- AGENTS.md: canonical repository contract.
- Agent/INDEX.md: task router.
- data/demo/jobs.json: canonical demo snapshot.
- src/lib/jobs/: contract, normalization, demo validation, query, and repository.
- src/lib/connectors/: provider contracts and implementations.
- supabase/migrations/: versioned database schema.
- scripts/collect.ts: manual connector collection and direct persistence.
- scripts/legacy importer: compatibility for old catalog batch files only.

## Data flow

manual collect -> connector result -> Zod validation -> normalization -> deduplication -> Supabase or demo projection -> repository/API -> catalog UI

Keep data provenance and demo origin visible. Do not describe a demo snapshot as live data.

