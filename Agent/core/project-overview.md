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

Radar Laboral is a private local dashboard for reviewing normalized software job opportunities in Argentina, LATAM, and remote markets. The user asks the agent to research and process opportunities; the localhost UI is the review surface.

- Next.js 16 App Router
- React and strict TypeScript
- Tailwind CSS 4
- Zod contracts for external and demo data
- Optional Supabase server-side repository
- Agent-reviewed ingestion requires a configured Supabase instance; manual collection can stage without persistence.
- Local demo snapshot for agent-processed data
- No public deployment, account, login, or application-submission product scope

## Source of truth

- `AGENTS.md`: canonical repository contract.
- `Agent/INDEX.md`: task router for agent documentation.
- `data/demo/jobs.json`: canonical demo snapshot.
- `src/lib/jobs/`: job contract, normalization, demo validation, and repository behavior.
- `src/lib/connectors/`: provider contracts and connector implementations.
- `supabase/migrations/`: versioned database schema.
- `scripts/demo.ts`: demo validation and ingestion.
- `scripts/collect.ts`: manual connector collection and agent staging.
- `scripts/agent-ingest.ts`: validated agent-processed ingestion with optional Supabase persistence.

## Main routes

- `/`: primary almost-static dashboard.
- `/jobs`: searchable job explorer.
- `/jobs/[id]`: job detail.
- `/providers`: connector status.
- `/runs`: demo snapshot and collection status.
- `/settings`: local preferences.

## Data flow

`manual collect or user request -> shared connector collection -> optional agent preprocessing -> Zod validation -> normalization -> deduplication -> private DB or data/demo/jobs.json -> repository -> API/server components -> localhost UI`

Keep demo provenance visible. Do not describe the snapshot as live production data.
