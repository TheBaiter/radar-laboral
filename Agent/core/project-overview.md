# Project Overview

## Purpose

This document routes broad project orientation for agents working on Radar Laboral.

## When to read

- the task changes repository structure, source-of-truth files, or product scope;
- the agent needs to understand the relationship between the demo pipeline and the UI;
- a new task does not fit a narrower document.

## When not to read

- a trivial edit in a known file;
- a task fully covered by the UI, quality, security, or error-memory routes.

## Product and stack

Radar Laboral is a private local catalog for fetching, storing and viewing software job advertisements from Argentina, LATAM and remote markets. Collection runs only on manual request. ChatGPT handles CV, personal fit, and applications outside this repository; no interface to its private connectors is part of the product.

- Next.js 16 App Router
- React and strict TypeScript
- Tailwind CSS 4
- Zod contracts for external and demo data
- Optional Supabase server-side repository
- Local Supabase storage for real offers; manual collection can stage data when persistence is unavailable.
- Clearly labeled local demo snapshot for development only.
- No public deployment, login, CV handling, personal AI scoring, or application-submission/tracking product scope.

## Source of truth

- `AGENTS.md`: canonical repository contract.
- `Agent/INDEX.md`: task router for agent documentation.
- `data/demo/jobs.json`: canonical demo snapshot.
- `src/lib/jobs/`: job contract, normalization, demo validation, and repository behavior.
- `src/lib/connectors/`: provider contracts and connector implementations.
- `supabase/migrations/`: versioned database schema.
- `scripts/demo.ts`: demo validation and ingestion.
- `scripts/collect.ts`: manual connector collection and agent staging.
- `scripts/agent-ingest.ts`: legacy compatibility script; not a requirement to personalize or apply.

## Main routes

- `/`: primary almost-static dashboard.
- `/jobs`: searchable job explorer.
- `/jobs/[id]`: job detail.
- `/providers`: connector status.
- `/runs`: demo snapshot and collection status.
- `/settings`: local preferences.

## Data flow

`manual CLI invocation -> connector collection -> Zod validation -> normalization -> deduplication -> private Supabase -> repository/API -> localhost Next.js UI` (demo snapshot is a separate development path).

Keep demo provenance visible. Do not describe the snapshot as live production data.
