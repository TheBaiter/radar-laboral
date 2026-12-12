# Frontend Error Patterns

## FE001 - Next.js 16 dynamic data outside Suspense

Category:
Frontend and Next.js errors

Keywords:
next 16, params, searchParams, suspense, prerender, cache components

Symptoms:
Build or development prerender reported dynamic route data outside a streaming boundary.

Context:
App Router pages using `params`, `searchParams`, or runtime data with Next.js 16 Cache Components.

Root cause:
Dynamic values were read directly in the route root instead of inside an async component under `Suspense`.

Fix:
Keep a stable route shell and move dynamic reads and data queries into an async child rendered inside `Suspense`.

Avoid:
Do not read `params`, `searchParams`, cookies, headers, `Date`, or `Math.random` in a static route shell without the required boundary.

Affected tools or modules:
Next.js App Router, React Suspense

Related files:
src/app/jobs/page.tsx, src/app/jobs/[id]/page.tsx

Last updated:
2026-11-09

## FE002 - Next route-aware helper unavailable before type generation

Category:
Frontend and Next.js errors

Keywords:
Next.js 16, LayoutProps, next typegen, typecheck

Symptoms:
`npm run typecheck` reports that the global `LayoutProps` helper is not defined in an App Router layout.

Root cause:
Next.js 16 generates route-aware global helpers during `next dev`, `next build`, or `next typegen`; a fresh checkout with dependencies installed may not have generated `.next/types` yet.

Fix:
Run `npx next typegen` from the repository before repeating the typecheck. Keep the route helper usage aligned with the generated route contract.

Avoid:
Do not replace the Next.js 16 route-aware helper with an untyped prop just to make a fresh checkout typecheck.

Affected tools or modules:
Next.js 16, TypeScript, App Router layouts

Related files:
src/app/layout.tsx, tsconfig.json

Last updated:
2026-11-18

## FE004 - UI preflight receipt unavailable without host trace

Category:
Frontend and visual QA errors

Keywords:
UI preflight, visual QA, host trace, viewport, evidence

Symptoms:
The UI preflight diagnostic returned `UNVERIFIED` because the host-owned trace or receipt path was unavailable, even though the page could be rendered and inspected in the controlled browser.

Root cause:
The diagnostic depends on host trace artifacts that are not produced in every desktop session; the browser surface also did not expose an exact 1366x768 measurement.

Fix:
Record the rendered interaction evidence and mark the exact preflight/viewport gate as `PARTIAL` until a host trace and measured viewport are available.

Avoid:
Do not fabricate a receipt or claim exact viewport compliance from an approximate screenshot.

Affected tools or modules:
UI preflight diagnostic, controlled browser, desktop visual QA

Last updated:
2026-11-19

## FE006 - Local origin aliases rejected a valid selection write

Category:
Frontend and Next.js route errors

Keywords:
local API, Origin, localhost, 127.0.0.1, selection write, 403

Symptoms:
The real Supabase explorer loaded selected markers with `GET`, but clicking the selection toggle returned `403 Origen no permitido` when the page was opened at `127.0.0.1`.

Root cause:
The local-only API compared the `Origin` header as a literal string with `request.url`. Next's local request normalization can represent `localhost` and `127.0.0.1` differently even though both are allowed local aliases on the same port.

Fix:
Validate both target and origin as local hosts with the same protocol and port instead of requiring an identical host string. Keep external hosts and mismatched ports rejected.

Avoid:
When local development supports multiple loopback aliases, test both the browser's actual origin and the framework's normalized request URL. Do not weaken the route to accept arbitrary origins.

Affected tools or modules:
`src/app/api/offer-selections/route.ts`, `src/app/api/offer-selections/route.test.ts`.

Last updated:
2026-11-19

## FE005 - Repeated catalog tags caused duplicate React keys

Category:
Frontend and Next.js errors

Keywords:
React key warning, duplicate key, repeated tags, runtime QA

Symptoms:
The Next.js development log reported `Encountered two children with the same key` when real catalog offers contained the same tag text more than once.

Root cause:
Tag chips used the tag label alone as a React key, but provider data can repeat a published tag within one offer.

Fix:
Include the stable job id and tag index in the key for dashboard and explorer tag lists. The displayed tags remain unchanged.

Avoid:
Do not assume normalized provider arrays are unique by display text. Check runtime console output with real data after rendering repeated values.

Affected tools or modules:
React, Next.js, `src/components/radar-dashboard.tsx`, `src/components/job-explorer.tsx`

Last updated:
2026-11-19

## FE003 - React effect initialization rejected by the hooks lint rule

Category:
Frontend and Next.js errors

Keywords:
React hooks, setState in effect, hydration, localStorage, eslint

Symptoms:
The settings component failed `npm run lint` because it synchronously called `setState` while initializing browser preferences in a `useEffect`.

Root cause:
The effect was used to bridge SSR-safe initial values and browser local storage, but the update happened directly in the effect body and triggered `react-hooks/set-state-in-effect`.

Fix:
Defer the post-hydration local-storage state update to a microtask, keeping the server-safe initial render and the browser preference synchronization separate.

Avoid:
Do not read browser-only storage in the server render, and do not add a synchronous state cascade in an effect merely to silence hydration differences.

Affected tools or modules:
Next.js, React, ESLint

Related files:
src/components/settings-form.tsx

Last updated:
2026-11-18

## FRONTEND - New action icon absent from the local Icon union

Category:
UI primitive reuse and TypeScript contract

Keywords:
React, IconName, icon, selection, TypeScript

Symptoms:
A new selection control referenced `plus` when the local Icon primitive's closed `IconName` union did not yet define that icon.

Root cause:
The existing owner uses a finite icon registry; assuming every Lucide icon is available would fail strict typechecking.

Fix:
Add the minimal `plus` symbol to the established local Icon registry, not a second icon system or a package.

Avoid:
Read the exact existing icon owner before authoring JSX; verify every referenced name is available and run typecheck.

Related files:
`src/components/ui.tsx`, `src/components/select-offer-button.tsx`.

Last updated: 2026-11-19.

## FE007 - Selected-view counter claimed zero before remote state was known

Category:
Frontend and selection-state rendering errors

Keywords:
selected offers, loading state, unavailable state, false zero, result counter

Symptoms:
The selected-offers view displayed `0 oportunidades` while its remote selection snapshot was still loading or unavailable, which could be mistaken for a confirmed empty result.

Root cause:
The shared result-counter markup always formatted `filtered.length`, even when the selected projection had not produced a trustworthy ready snapshot.

Fix:
`getSelectedResultCountLabel` now renders `Consultando…` during loading and `No disponible` for unavailable/error states; only a ready snapshot uses the numeric count. Unit cases cover all branches.

Avoid:
Do not derive a user-facing empty count from a remote collection before its state is ready. Keep loading, unavailable, error, empty, and ready semantics distinct.

Affected tools or modules:
`src/components/job-explorer.tsx`, `src/components/selected-offers-client.ts`, `src/components/selected-offers-client.test.ts`.

Last updated: 2026-11-19

## Catalog round trip - #41 (2026-12-12)

Profile-specific subsets, stored isNew flags and automatic fixtures hid real imports. Use one lifecycle projection, first-save ordering, hostname groups for manual links, and explicit empty, error and archive views. Preserve known publication dates on refresh. Validate a real CLI process against the opened production UI using npm run qa:visual. Check the filter remains selected on external writes and the primary input is wide enough for its placeholder. Avoid capturing active navigation transitions.

Related checks: Node ESM needs the default @next/env export even when TypeScript accepts named imports. Replace retired projection tests with executable contract tests. Keep the Git hook interpreter and LF endings for raw Git on Windows and assert the privacy rejection reason. Use explicit paths for PowerShell rg, check connector errors before reading payloads, wait for helper initialization, and check npm argument forwarding in actual command output. See test_case.md for evidence.
