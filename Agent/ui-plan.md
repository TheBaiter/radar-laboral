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

The home is the primary desktop product surface: one page with a restrained editorial signal, compact metrics, search, quick filters, tags, and floating job cards. The UI presents collected catalog data and its provenance; it does not evaluate a person or manage applications. Mobile/responsive work is blocked for the current delivery.

## Visual decisions

- Ink blue provides structure.
- Petrol green marks actions and positive states.
- Sand highlights new items and lightweight rules.
- The radar appears as one restrained brand or hero gesture.
- Avoid gradients, glassmorphism, repeated identical cards, and decorative complexity.

## Layout frame

- Desktop: supported target with shared sidebar, topbar, content gutter, and constrained content width.
- Mobile/responsive: blocked and out of scope; existing legacy rules are not an acceptance target and must not be extended without explicit scope reopening.
- Search, source, sort, view, and saved-offer state remain local UI state unless persistence is verified.
- Each result has one primary detail link; save has its own accessible name.

## Result presentation decision

Keep floating cards as the canonical result view for the current catalog: each offer has one primary detail link and one optional saved-offer marker, and cards keep location, source, tags, salary, and work mode scannable without a dense table. The dashboard shows a bounded result preview, while the explorer uses compact client-side pagination so a large local catalog remains responsive without hiding the full search corpus. A DataTable is deferred until the product needs higher-density comparison or bulk actions. Search and filter state stays local and derives from the same result list.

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

- Offers show published catalog metadata only. No match percentage, evaluation state, personal reason, application state, or fabricated compatibility appears.
- New visual changes require a fresh desktop browser QA pass; mobile/responsive QA is intentionally blocked for this delivery.

- Demo mode is explicit and points to the processed local snapshot.
- Fallback means a local read error. Show recovery without demo data or false zero counts.
- Do not invent operational history when only the demo snapshot exists.
- `/runs#demo` explains the snapshot, offer count, source count, batch date, and the explicit external-ingestion/import boundary.

## Required QA

- Run the `$intensive-ui-questioning` preflight and relevant packs.
- Validate the home at 1366x768 only.
- Check the demo notice, search, filters, tags, metrics, floating cards, focus states, desktop navigation, overlap, clipping, and browser console.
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

## Historical evidence - superseded

The table below is historical evidence from an earlier source state. It is retained for debugging context only; it is not acceptance evidence for the current scope reconciliation. The capture artifact is not committed to the repository.

| URL | Viewport | Result | Console |
| --- | --- | --- | --- |
| `/` | 1366x768 | PASS: `Snapshot local`, search, filters, metrics, and cards rendered with no horizontal overflow | No browser error entries in the fresh capture |
| `/` | 390x844 | PASS: mobile navigation, provenance notice, search area, filters, and metric cards remained readable | No browser error entries in the fresh capture |
| `/jobs` | 1366x768 | PASS: source/sort controls, reset control, cards, and 5-offer count rendered without clipping | No new errors after route smoke |
| `/jobs` | 390x844 | PASS: `React` returned 2 offers; reset restored 5; no horizontal overflow | No browser error entries in the fresh capture |
| `/jobs` | keyboard focus | PASS: Radix Tooltip showed `Limpiar filtros`; the icon-only reset kept an accessible name | No browser error entries in the fresh capture |
| `/jobs?view=saved` | 1366x768 | PASS: saved view showed 2 locally saved demo opportunities with the same compact card owner | No new errors after route smoke |
| `/settings` | 390x844 | PASS: clean settings state had no legacy scheduler/raw-retention copy; validation emitted the approved error toast and inline recovery state | Toast stayed below the mobile shell and inside the viewport after the provider-style override |
| `/providers` | 390x844 | PASS: Apify appeared as `Deshabilitado`; connector cards stacked with no horizontal overflow | `GET /providers` returned 200 after the dynamic-route fix; no new server log errors |
| `/runs` | 390x844 | PASS: `Sin ejecuciones`, subtotal `—`, zero CU, and usage metrics remained readable | No horizontal overflow; no new server log errors |

Smoke details: `/api/health` returned demo origin; `/api/jobs?q=React` returned two offers. Toasts are emitted only for warnings/errors; routine success remains inline. Apify usage QA used the missing-ledger state and did not execute an Actor. The dev server had an earlier `/providers` prerender error before the final `connection()` fix; a post-fix request returned `200` with no new error log entries.

Historical visual QA: `2026-11-10`, explicit viewport overrides `1366x768` and `390x844`, fresh in-app browser tab. A mobile overflow was found in `/providers`, fixed with a reusable `min-w-0` constraint on the card owner, and rechecked PASS at that earlier checkpoint. A provider stylesheet precedence issue was also found in the settings toast path; the notification wrapper now reapplies the approved offset after package injection. These captures are superseded by the scope-reconciliation validation below.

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

## Evidence supersession - persistence and history integration

- Date: `2026-11-10`
- Historical scope: search preferences, remote/local saved-job state, source-run history, provider status copy, pending-evaluation detail, score ordering, and public connector result presentation.
- Fresh CUA evidence: a new in-app browser tab checked `/`, `/jobs`, `/jobs/fixture-2`, `/settings`, `/providers`, and `/runs`. Search `React` reduced the explorer to 2 offers; clearing restored 5; saving `.NET Integration Developer` changed the accessible action to `Quitar ... de guardados`; the saved filter showed 2 offers; the detail page explained that an unevaluated offer cannot show contextual compatibility; settings, providers, and runs rendered without visible overlap or clipping in the available capture.
- Console/server evidence: the controlled `npx next dev --hostname 127.0.0.1` log showed only successful `GET` requests for the inspected routes and preference/saved-job endpoints; no new error entry appeared after the `/providers` dynamic boundary.
- Viewport limitation: the available in-app browser did not expose a programmatic viewport override or measured CSS viewport in this pass. The screenshot surface was narrow and visually exercised responsive wrapping, but this pass must not be reported as exact `1366x768` or `390x844` evidence. Those exact-size checks remain `PENDING` until a controllable, measured viewport is available.
- Supersession rule: the earlier exact-size captures in this document were produced before the latest source changes and are not reused as proof for this scope.
- Reuse receipt: `REUSE` existing `PageFrame`, `AppShell`, `DataOriginNotice`, local Radix Tooltip wrapper, notification owner, query helpers, and saved-job owner; `CUSTOM` only the server-backed preference/run contracts because no existing owner existed. No new UI dependency or account/session surface was added.

## Scope reconciliation - 2026-11-10

The updated issue contract supersedes earlier evidence that described personal evaluation, pending scores, or profile preferences. The current UI owner is the offer catalog: technical filters, source provenance, original URLs, manual run history, and optional saved-offer markers. The old score/evaluation/detail-copy checks are historical and must not be reused as acceptance evidence.

The latest source changes require a fresh browser pass at measured desktop `1366x768`. Mobile/responsive evidence is intentionally `BLOCKED/NOT_APPLICABLE` under the current scope and must not be reported as a failed acceptance gate.

## Final validation rerun - 2026-11-10

- The source/runtime route smoke passed against Supabase data: `/`, `/jobs`, `/jobs/1`, `/providers`, `/runs`, and `/settings` returned `200`; `/api/health` reported `supabase`; `/api/jobs?q=Backend` returned six catalog records with `origin=supabase`.
- Rendered HTML scans found no active `matchScore`, personal evaluation, compatibility, or application-action copy on home, detail, and runs.
- A fresh in-app browser capture was attempted after the server restart, but navigation timed out and the CUA transport closed. This is recorded as `RUNTIME006`; it is not visual PASS evidence.
- Exact measured desktop `1366x768` evidence was `PENDING` at that checkpoint and is superseded by the current desktop QA section below. Mobile evidence is intentionally not requested for this scope.

## Current desktop QA - 2026-11-11

- Owner: Radar Laboral. Reason: verify the catalog presentation and data-origin copy at the supported desktop size. Out-of-scope check: no CV, Gmail/Drive, personal scoring, applications, scheduler, GitHub Actions, or Apify use.
- Chrome executable QA: fresh headless Chrome captures were generated and inspected at exactly `1366x768` for `/`, `/jobs`, `/providers`, and `/runs`. The captures showed the sidebar/topbar hierarchy, provenance notice, filters, offer cards, provider cards, and demo history without visible overlap, clipping, hidden headings, stale imagery, or fabricated scoring/application copy.
- Server evidence: a clean `npm run dev` log for the same routes contained only HTTP `200` responses after the capture. No browser profile was persisted inside the repository; the temporary captures were removed after inspection.
- Exact desktop status: `PASS` for the observed routes at `1366x768`. Mobile/responsive implementation and QA remain `BLOCKED/NOT_APPLICABLE` by product scope and are not acceptance criteria.

## Current desktop QA - 2026-11-19

- Owner: Radar Laboral. Reason: verify the real Supabase catalog and settings surface at the supported desktop size. Out-of-scope check: no CV, Gmail/Drive, personal scoring, applications, scheduler, GitHub Actions, or Apify use.
- Fresh Chrome headless captures were generated and inspected at exactly `1366x768` for `/` and `/settings`: [home-supabase-1366x768.png](../../evidence/home-supabase-1366x768.png) and [settings-1366x768.png](../../evidence/settings-1366x768.png). The home displayed 15 Supabase offers from Ashby, Lever and Greenhouse; settings displayed the criteria and source controls without overlap or clipping.
- Runtime evidence: `/api/health` returned `dataOrigin=supabase`; `/api/jobs?limit=50` returned 15 offers. The dev server returned `200` for both routes and emitted no browser console warning after duplicate tag keys were fixed.
- Exact desktop status: `PASS` for the observed real-data routes. Mobile/responsive implementation and QA remain `BLOCKED/NOT_APPLICABLE` by product scope and are not acceptance criteria.

## Explicit offer selection UI (2026-11-19 source checkpoint)
- Product owner: Radar Laboral catalog, not an application workflow.
- REUSE existing `JobExplorer`, `SaveJobButton`, `/jobs/[id]`, common Icon and button tokens. CUSTOM separate `SelectOfferButton` because save/review is not selection/intent.
- `/jobs?view=selected` shows only real Supabase selections; no demo/localStorage selected fallback. When unavailable the new action is disabled and must communicate why on detail.
- The selected action never sends a message, applies to an ATS or loads a CV. A separate remote status label shows only facts *reported by an external operator*, not delivery/read proof.
- Required desktop validation: 1366x768 for explorer all/saved/selected, detail, loading, mode=demo, mode=supabase, selection/clearing, optimistic conflict (two tabs), keyboard focus, no overlap/console warning; evidence with screenshot and reviewer reports.
- Implementation pending local QA: no visual validation of these new controls is claimed by the GitHub connector session.
