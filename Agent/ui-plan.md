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
- The notification wrapper owns one body-mounted fixed overlay above shell chrome. Its messages wrap within a readable line length, while field validation remains inline.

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
- Validate the home at 1366x768 by default. Use 390x844 only when the user requests mobile validation or the change is specifically responsive.
- Mobile captures recorded in the historical evidence below do not change this default QA scope.
- Check the demo notice, search, filters, tags, metrics, floating cards, focus states, and mobile navigation when responsive QA is in scope.
- Smoke search `React` and the `Nuevas` filter.
- Check for overlap, clipping, hidden text, stale images, irrelevant copy, duplicate actions, and browser console errors.
- Check runtime `/api/health` and `/api/jobs?q=React` when data flow is part of the change.

## State matrix

| State | Owner | Current status | Required evidence |
| --- | --- | --- | --- |
| Loading | `src/app/loading.tsx` and route Suspense fallback | PASS | Built route and shared `PageSkeleton` ownership |
| Error | `src/app/error.tsx` | PARTIAL | Generic boundary copy validated; forced browser throw remains a separate integration case |
| Empty dataset | `EmptyState` and repository result | PASS | `/runs` empty ledger state and repository fallback tests |
| No search results | `JobExplorer` | PASS | Query/filter unit coverage and no-result state owner |
| Combined filters and reset | `JobExplorer` | PASS | `React` returned 2 offers; reset restored 5 and retained accessible focus path |
| Source failure and fallback | repository origin result | PASS | Mocked Supabase failure and visible provenance tests |
| Saved and unsaved | `SaveJobButton` and local preferences | PASS | Saved view, browser preference tests, and accessible save names |
| Demo loaded | repository and dashboard | PASS | Runtime API and visual smoke |

## Current evidence

Last verified against the current working tree on `2026-11-10`. The capture artifact is retained in the Codex QA session and is not committed to the repository.

| URL | Viewport | Result | Console |
| --- | --- | --- | --- |
| `/` | 1366x768 | PASS: `Snapshot local`, search, filters, metrics, and cards rendered with no horizontal overflow | No browser error entries in the fresh capture |
| `/` | 390x844 | PASS: mobile navigation, provenance notice, search area, filters, and metric cards remained readable | No browser error entries in the fresh capture |
| `/jobs` | 1366x768 | PASS: source/sort controls, reset control, cards, and 5-offer count rendered without clipping | No new errors after route smoke |
| `/jobs` | 390x844 | PASS: `React` returned 2 offers; reset restored 5; no horizontal overflow | No browser error entries in the fresh capture |
| `/jobs` | keyboard focus | PASS: Radix Tooltip showed `Limpiar filtros`; the icon-only reset kept an accessible name | No browser error entries in the fresh capture |
| `/jobs?view=saved` | 1366x768 | PASS: saved view showed 2 locally saved demo opportunities with the same compact card owner | No new errors after route smoke |
| `/settings` | 390x844 | HISTORICAL: clean settings state had no legacy scheduler/raw-retention copy; this pre-dates the current inline-only validation correction | Do not reuse this mobile capture as current evidence |
| `/providers` | 390x844 | PASS: Apify appeared as `Deshabilitado`; connector cards stacked with no horizontal overflow | `GET /providers` returned 200 after the dynamic-route fix; no new server log errors |
| `/runs` | 390x844 | PASS: `Sin ejecuciones`, subtotal `—`, zero CU, and usage metrics remained readable | No horizontal overflow; no new server log errors |

Smoke details: `/api/health` returned demo origin; `/api/jobs?q=React` returned two offers. Toasts are emitted only for warnings/errors; routine success remains inline. Apify usage QA used the missing-ledger state and did not execute an Actor. The dev server had an earlier `/providers` prerender error before the final `connection()` fix; a post-fix request returned `200` with no new error log entries.

Latest visual QA: `2026-11-10`, explicit viewport overrides `1366x768` and `390x844`, fresh in-app browser tab. A mobile overflow was found in `/providers`, fixed with a reusable `min-w-0` constraint on the card owner, and rechecked PASS. A provider stylesheet precedence issue was also found in the settings toast path; the notification wrapper now reapplies the approved offset after package injection and the corrected mobile toast was rechecked inside the viewport.

Latest current-state QA: `2026-11-10`, explicit desktop viewport `1366x768`, after the global toast correction. `/settings` rendered the local-persistence warning as a bounded multi-line body-level overlay with no overlap or clipping; computed styles confirmed fixed positioning, the toast layer token, readable wrapping, `status/polite` semantics, and keyboard dismissal. Browser console had no warning or error entries. Mobile was intentionally not rechecked under the default QA rule.

Latest functional desktop QA: `2026-11-10`, explicit viewport `1366x768`, after the collection/persistence review. `/providers` showed `Configurada` plus `Se verifica al ejecutar` for public feeds and `Deshabilitada` plus `Sin ejecuciones observadas` for default Apify; `/runs`, `/settings`, and `/` rendered without overlap or clipping. The browser console returned no warning or error entries. Mobile was intentionally not executed.

## Copy regression closure

- Date: `2026-11-09`
- Scope: remove account, session, profile, and demo-status language from rendered UI without removing truthful data provenance.
- Fresh CUA evidence: home at `1366x768` and `390x844`, settings at `390x844`, plus `/jobs`, `/providers`, and `/runs` route smoke showed no forbidden copy, no horizontal overflow, and no browser error entries. The captures were shown in the Codex QA session and are not committed.
- Disposition: the shell now uses `Navegacion`, `Explorar`, `Fuentes`, and `Historial`; settings uses `Preferencias de busqueda`; the duplicate topbar utility and status metric were removed. `Snapshot local` remains because it identifies data provenance, not a user identity or session.
- Responsive hardening: tablet sidebar labels keep an accessible name while remaining visually compact; mobile brand copy remains visible. The latest changes are additionally covered by lint, typecheck, build, unit tests, and convention validation.

## Post-delivery screenshot reconciliation

- Date: `2026-11-09`
- User evidence: an attached screenshot showed the pre-fix shell block with `LM`, `Contexto local`, and `Preferencias locales`.
- Fresh rendered evidence: a new local tab at the current `main` commit was checked at `1366x768` and `390x844`; the shell contains only brand and navigation, with no identity-like block. The accessibility tree also has no profile/session/account node.
- Runtime evidence: `/`, `/jobs`, `/providers`, `/runs`, and `/settings` returned `200` and the rendered scan found zero forbidden-copy matches.
- QA rule added to error memory: final captures must be fresh and tied to the final commit; earlier screenshots are debugging evidence only.

## Shell spacing follow-up

- Date: `2026-11-09`
- User evidence: a follow-up screenshot showed `Configuracion` isolated at the bottom of the sidebar with an empty region above it after the profile block was removed.
- Disposition: `Configuracion` now belongs to the same existing `Navigation` owner as the other routes. The orphaned `mt-auto` wrapper and extra margin were removed; no new component or layout primitive was introduced.
- Required recheck: shell hierarchy, desktop/mobile spacing, active settings state, accessible names, no horizontal overflow, and no duplicate configuration link.

## Reopen conditions

Reopen layout, state ownership, provenance, and responsive checks after any material change to shell, card structure, data source, filters, or route framing.
