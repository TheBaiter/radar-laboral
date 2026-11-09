# UI Plan - Radar Laboral

## Purpose

This is the routed visual QA and interaction ownership document for the almost-static job board.

## When to read

- before or after a visible frontend change;
- when reviewing layout, copy, states, filters, tags, responsive behavior, accessibility, or screenshots.

## When not to read

- backend-only, data-only, or documentation-only work with no rendered impact;
- a trivial known-file edit that cannot affect the UI.

## Product shape

The home is the primary product surface: one page with a restrained editorial signal, compact metrics, search, quick filters, tags, and floating job cards. Agent processing happens upstream; the UI only presents the processed result and its provenance.

## Visual decisions

- Ink blue provides structure.
- Petrol green marks actions and positive states.
- Sand highlights new items and lightweight rules.
- The radar appears as one restrained brand or hero gesture.
- Avoid gradients, glassmorphism, repeated identical cards, and decorative complexity.

## Layout frame

- Desktop: shared sidebar, topbar, content gutter, and constrained content width.
- Mobile: compact navigation row below the topbar.
- Search, source, sort, view, and save state remain local UI state unless persistence is verified.
- Each result has one primary detail link; save has its own accessible name.

## Primitive and control rules

- Before creating UI from zero, inspect local components, installed dependencies, shadcn/ui, Radix UI, Lucide icons, and approved sources.
- Reuse or wrap an existing owner before adding a new component ecosystem. Record the reuse decision and maintenance owner.
- For secondary or familiar actions, evaluate icon-only presentation first. Keep accessible names and use a concise Tooltip when visible explanation is needed.
- Keep hit targets usable but avoid painting full borders, backgrounds, shadows, or hover rectangles unless they communicate state, hierarchy, grouping, or discoverability.

## Data and provenance

- Demo mode is explicit and points to the processed local snapshot.
- Fallback mode is reserved for a Supabase failure.
- Do not invent operational history when only the demo snapshot exists.
- `/runs#demo` explains the snapshot, offer count, source count, batch date, and ingestion command.

## Required QA

- Run the `$intensive-ui-questioning` preflight and relevant packs.
- Validate the home at 1366x768 and 390x844.
- Check the demo notice, search, filters, tags, metrics, floating cards, focus states, and mobile navigation.
- Smoke search `React` and the `Nuevas` filter.
- Check for overlap, clipping, hidden text, stale images, irrelevant copy, duplicate actions, and browser console errors.
- Check runtime `/api/health` and `/api/jobs?q=React` when data flow is part of the change.

## State matrix

| State | Owner | Current status | Required evidence |
| --- | --- | --- | --- |
| Loading | `src/app/loading.tsx` | PARTIAL | Browser check during route transition |
| Error | `src/app/error.tsx` | PLANNED | Forced error and recovery check |
| Empty dataset | `EmptyState` and repository result | PLANNED | Demo or mocked empty response |
| No search results | `JobExplorer` | PLANNED | Query with zero matches |
| Combined filters and reset | `JobExplorer` | PLANNED | Search plus source/mode and clear action |
| Source failure and fallback | repository origin result | PLANNED | Mocked Supabase failure and visible provenance |
| Saved and unsaved | `SaveJobButton` and local preferences | PLANNED | Browser storage and accessible state check |
| Demo loaded | repository and dashboard | PASS | Runtime API and visual smoke |

## Current evidence

Last verified against commit `c44bead` on `2026-11-09`. The capture artifact is retained in the Codex QA session and is not committed to the repository.

| URL | Viewport | Result | Console |
| --- | --- | --- | --- |
| `/` | 1366x768 | PASS: demo notice, metrics, search, filters, tags, and cards visible | No errors |
| `/` | 390x844 | PASS: compact navigation and content remain readable | No errors |
| `/runs#demo` | 1366x768 | PASS: snapshot, source count, batch date, and ingest command visible | No errors |

Smoke details: search `React` returned two demo offers and the `Nuevas` filter returned one result.

## Reopen conditions

Reopen layout, state ownership, provenance, and responsive checks after any material change to shell, card structure, data source, filters, or route framing.
