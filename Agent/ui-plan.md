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

## Result presentation decision

Keep floating cards as the canonical result view for the current demo: the dataset is small, each offer has one primary detail link and one save action, and cards keep location, source, tags, match, and work mode scannable without a dense table. A DataTable is deferred until the product needs higher-density comparison, stable columns, bulk actions, or pagination. Search and filter state stays local and derives from the same result list.

## Primitive and control rules

- Before creating UI from zero, inspect local components, installed dependencies, shadcn/ui, Radix UI, Lucide icons, and approved sources.
- Reuse or wrap an existing owner before adding a new component ecosystem. Record the reuse decision and maintenance owner.
- For secondary or familiar actions, evaluate icon-only presentation first. Keep accessible names and use a concise Tooltip when visible explanation is needed.
- Keep hit targets usable but avoid painting full borders, backgrounds, shadows, or hover rectangles unless they communicate state, hierarchy, grouping, or discoverability.
- Use only the local Radix Tooltip wrapper for concise explanations of icon-only controls. Accessible names remain on the controls.
- Use `nextjs-toast-notify` only for warnings and errors. Routine success is represented by the updated inline state; field errors stay next to their fields.

## Current primitive decision

- Tooltip: `WRAP` the installed Radix primitive in `src/components/tooltip.tsx`; no second Tooltip owner exists.
- Notifications: `WRAP` `nextjs-toast-notify` in `src/components/notifications.ts`; warning/error only, no success channel.
- Diagnostics: `REUSE` the centralized structured logger in `src/lib/logging.ts` for scripts and the error boundary.
- Convention enforcement: `CUSTOM` repository validator in `src/lib/conventions.ts`, covered by unit tests and Husky.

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

Last verified against the current working tree on `2026-11-10`. The capture artifact is retained in the Codex QA session and is not committed to the repository.

| URL | Viewport | Result | Console |
| --- | --- | --- | --- |
| `/jobs` | 918x563 available desktop capture | PASS: demo notice, search, source/sort filters, reset control, cards, and no overlap visible | No new errors after fix |
| `/jobs` | keyboard focus | PASS: Radix Tooltip announced `Limpiar filtros`; focus stayed on the reset control before reset action | No new errors after fix |
| `/jobs` | runtime smoke | PASS: `React` returned 2 offers; reset restored 5 offers and focused the search field | No new errors after fix |
| `/settings` | 1366x768 | PASS: local-persistence warning toast and invalid-form error toast were readable; inline recovery text remained visible | No console warnings or errors |
| `/settings` | 390x844 | PASS: warning/error toast stayed inside the viewport; settings fields and inline error did not overlap | No console warnings or errors |
| `/` | 390x844 | PASS: demo provenance notice, search area, filters, and cards remained readable without overlap | No console warnings or errors |
| `/runs` | 1366x768 | PASS: local usage card showed `Sin ejecuciones`, subtotal `—`, zero CU, and no clipping or overlap | Clean fresh-tab console |
| `/runs` | 390x844 | PASS: usage metrics stacked within the viewport and no horizontal overflow was detected | Clean console |
| `/providers` | 1366x768 | PASS: Apify appeared as `Deshabilitado` with explicit local configuration copy; cards remained aligned | Clean console |
| `/providers` | 390x844 | PASS: connector cards stacked correctly after adding `min-w-0`; no horizontal overflow was detected | Clean console |

Smoke details: `/api/health` returned demo origin; `/api/jobs?q=React` returned two offers. Toasts are emitted only for warnings/errors; routine success remains inline. Apify usage QA used the missing-ledger state and did not execute an Actor.

Latest visual QA: `2026-11-10`, explicit viewport overrides `1366x768` and `390x844`, fresh in-app browser tab, console clean. A mobile overflow was found in `/providers`, fixed with a reusable `min-w-0` constraint on the card owner, and rechecked PASS.

## Reopen conditions

Reopen layout, state ownership, provenance, and responsive checks after any material change to shell, card structure, data source, filters, or route framing.
