# Runtime QA Errors

## RUNTIME001 - Provider-injected toast CSS covered the mobile shell

- Date: 2026-11-10
- Symptom: `nextjs-toast-notify` inserted a later stylesheet with mobile `!important` rules, so warning and error toasts rendered at the viewport top and covered the mobile navigation/content boundary.
- Root cause: the package injects its stylesheet after the application stylesheet and applies a max-width media rule to the toast container.
- Fix: the existing `src/components/notifications.ts` owner appends one repository-owned style after the provider initializes, and `src/app/globals.css` documents the base layout. The style keeps the approved provider, offsets toasts below the shell, and preserves a bounded viewport width.
- Prevention: when a third-party UI package injects runtime CSS, inspect computed styles at the target viewport and test the wrapper after the provider call. Keep the override in the existing owner instead of adding another notification system.

## RUNTIME002 - Next Cache Components read the local ledger during prerender

- Date: 2026-11-10
- Symptom: development navigation to `/providers` logged an uncached-data/prerender error even though the route rendered.
- Root cause: the route read the filesystem-backed Apify usage ledger without the same dynamic boundary used by `/runs`.
- Fix: `src/app/providers/page.tsx` calls `connection()` before reading the local ledger and the route is covered by the successful build plus a post-fix `GET /providers` smoke request.
- Prevention: any App Router route that reads local filesystem state at request time must declare the runtime boundary explicitly and be checked in the Next dev log, not only with a production build.

## RUNTIME003 - Account and session copy leaked into the local UI

- Date: 2026-11-09
- Symptom: the rendered shell exposed labels such as `Modo demo activo`, `Sesion local`, profile context, and local account-like status even though the product has no account or session scope.
- Root cause: technical data-origin and browser-preference state had been reused as product chrome, and no rendered-copy guard rejected identity-like language.
- Fix: removed the profile block, topbar utility, and duplicated status metric; kept only `Snapshot local` as data provenance; aligned navigation and settings copy; added a convention validator and TC-080 for forbidden demo, account, session, and profile UI copy.
- Prevention: treat `demo` and local persistence as internal data/runtime state, never as identity copy. Run the convention validator and route-level visual QA at 1366x768 and 390x844 after shell or copy changes. Technical docs and schemas may retain the term `demo` when they describe configuration rather than rendered product language.

## RUNTIME004 - Acceptance evidence showed a stale pre-fix shell

- Date: 2026-11-09
- Symptom: an attached user capture still showed the removed `LM` / `Contexto local` / `Preferencias locales` block after the source fix had been published.
- Root cause: the acceptance capture was not tied to a fresh browser tab and the exact validated commit, so pre-fix rendered evidence could be mistaken for the current product state.
- Fix: opened a fresh local tab against the current `main` commit and captured the shell at `1366x768` and `390x844`; the accessibility tree and rendered screenshots no longer contain the block. Route smoke also found no forbidden copy on `/`, `/jobs`, `/providers`, `/runs`, or `/settings`.
- Prevention: every visible delivery must capture after the final source change, record route, viewport, commit, and console result, and run the rendered forbidden-copy scan. Never reuse a screenshot from an earlier implementation checkpoint as final evidence.

## RUNTIME005 - Removing a shell block left an orphaned spacer

- Date: 2026-11-09
- Symptom: after removing the out-of-scope profile block, `Configuracion` remained inside a `mt-auto` wrapper with a bottom margin. The sidebar therefore kept a large empty region and visually disconnected the only remaining utility from the navigation.
- Root cause: the block was removed without re-evaluating the parent flex layout and the semantic relationship of the surviving navigation item.
- Fix: moved `Configuracion` into the existing `Navigation` owner through `includeSettings`; removed the orphaned flex spacer and duplicate link markup.
- Prevention: after deleting a shell island, inspect its parent layout, remaining siblings, responsive variants, and visual hierarchy. Remove empty flex anchors, margins, and duplicated owners in the same change. Recheck the shell at desktop and mobile widths.

## RUNTIME006 - In-app browser navigation timed out during final capture

- Date: 2026-11-10
- Symptom: the in-app browser timed out navigating to the local Next server, then the CUA transport closed during state inspection. The server route smoke had already passed independently.
- Root cause: the available browser surface lost its CDP transport while the local dev server was recompiling after npm/node_modules and Supabase activity; the failure was in the visual harness, not an observed HTTP route failure.
- Fix: do not claim an exact viewport result from the failed capture. Use the successful route smoke and prior fresh screenshots as bounded evidence, and rerun CUA only when a stable browser session is available.
- Prevention: record capture dimensions and commit, keep the dev server stable before navigation, and treat a CUA timeout/transport close as missing visual evidence rather than a pass.

## RUNTIME007 - CUA completion summary exceeded tool limit

- Date: 2026-11-10
- Symptom: the first visual-QA completion summary was rejected because it exceeded the tool's 80-character limit.
- Root cause: the summary included the full limitation explanation instead of the required short headline.
- Fix: resend a concise summary and preserve the detailed viewport limitation in `Agent/ui-plan.md` and `test_case.md`.
- Prevention: keep CUA completion summaries under 80 characters; put evidence and limitations in repository records.

## RUNTIME008 - Chrome profile inside the watched project triggered Turbopack panic

- Date: 2026-11-11
- Symptom: Next development briefly panicked while rendering `/` because Turbopack tried to read a locked Chrome `Network/Cookies` file under `data/agent-staging`.
- Root cause: the visual harness used persistent Chrome profiles inside the Next.js project, so the dev file watcher scanned browser state while Chrome held a database lock.
- Fix: stopped the dev server, removed the exact temporary profiles, restarted cleanly, and reran Chrome in incognito mode without a persistent profile. The fresh desktop capture then produced exact `1366x768` PNGs and clean route logs.
- Prevention: never store browser profiles inside a watched project; use incognito or an external disposable profile only when policy permits, and remove every capture/profile after inspection.

## RUNTIME009 - Supabase credentials did not switch Next.js out of demo mode

- Date: 2026-11-11
- Symptom: a Next.js smoke run had valid local Supabase URL/key variables but reported `dataOrigin=demo` and `jobOrigin=demo`.
- Root cause: `RADAR_DATA_MODE` defaults to `demo`; credentials alone do not select the Supabase repository.
- Fix: reran the smoke with `RADAR_DATA_MODE=supabase` and asserted `/api/health` before accepting any database result. The corrected run reported `dataOrigin=supabase` and read persisted jobs.
- Prevention: every Supabase smoke command must set the data mode explicitly and fail validation when health or jobs origin is not `supabase`.

## RUNTIME010 - Saved-jobs smoke read the wrong response field

- Date: 2026-11-11
- Symptom: the first manual saved-job probe reported that a saved offer was missing even though both API writes returned `200`.
- Root cause: the probe searched `savedJobs`, while `GET /api/saved-jobs` returns the identifier list in `ids`.
- Fix: inspected the route contract, reran the cycle using `ids`, and verified `saveConfigured=true`, one matching ID after save, and zero matching IDs after clear.
- Prevention: derive manual smoke assertions from the route response contract and check the response body shape before declaring persistence failure.

## RUNTIME011 - Job batch smoke read a non-existent URL field

- Date: 2026-11-11
- Symptom: the real JSON-LD staging probe reported a null URL even though the scraper had staged one job successfully.
- Root cause: the normalized catalog contract uses `url`; the manual probe looked for `originalUrl`, which belongs to a different persistence concern.
- Fix: inspected `NormalizedJob`/batch types, reran the probe using `jobs[0].url`, and confirmed the original HTTPS Ashby URL.
- Prevention: derive smoke assertions from the normalized schema and fail on missing required fields instead of printing an optional/unknown property.

## RUNTIME012 - Broad text locator matched multiple controls

- Date: 2026-11-19
- Symptom: the visual QA locator for the `Todas` filter matched two buttons and the interaction failed before reaching the intended control.
- Root cause: a text-only locator did not encode the control role or the exact accessible name, so duplicate visible labels were ambiguous.
- Fix: reran the interaction using the exact button role and accessible name, then checked the resulting accessibility tree and screenshot.
- Prevention: prefer role-based locators with exact names for repeated UI labels; treat an ambiguous locator as missing interaction evidence, not as a product failure or a pass.

## RUNTIME013 - Chrome tab creation rejected an unsupported visibility option

- Date: 2026-11-19
- Symptom: creating a fresh Chrome extension tab with `visible: false` failed because that browser surface does not expose the visibility capability.
- Root cause: the in-app browser and Chrome extension adapters expose different tab-creation options; the option was copied across surfaces without checking the selected browser capability.
- Fix: created the fresh Chrome tab without the unsupported visibility option and kept the visual QA session in the existing browser surface.
- Prevention: inspect the selected browser's capabilities before passing optional tab-creation flags; do not treat a rejected harness option as product evidence.

## RUNTIME014 - Large local catalog overloaded list rendering

- Date: 2026-11-20
- Symptom: after the local catalog grew to 547 real offers, the dashboard transferred several megabytes and the development browser repeatedly reported that a Suspense boundary could not finish before switching to client rendering.
- Root cause: list routes passed full provider descriptions for the entire catalog to client components and rendered every dashboard/explorer card in one response.
- Fix: `src/lib/jobs/list-projection.ts` truncates descriptions for list routes while the detail route keeps the full record; the dashboard renders a 12-offer preview and `JobExplorer` renders 24 offers per client page with explicit previous/next controls.
- Prevention: when local catalog volume grows, inspect response size and browser hydration behavior; keep full offer content on the detail route and bound list rendering without reducing the searchable source collection.

## RUNTIME015 - Encoded provider URL IDs returned a detail 404

- Date: 2026-11-20
- Symptom: a Himalayas offer opened through its encoded frontend link with HTTP 200 but rendered the not-found state.
- Root cause: the provider ID contains a full URL; the router split its encoded path into catch-all segments and the original `https://` separator was not reconstructed before catalog lookup.
- Fix: the detail route now uses the catch-all `[...id]` route and `jobDetailIdCandidates`, which decodes the joined segments and restores a split URL scheme. TC-226 covers both link encoding and route reconstruction; a live local route smoke found the offer title in the response.
- Prevention: any provider ID that includes a URL or slash must be tested through the generated frontend detail link, not only through direct catalog lookup.

## RUNTIME016 - CUA tab wait and text methods were assumed incorrectly

- Date: 2026-11-20
- Symptom: a visual-QA script reported that `tab.waitForTimeout` and then `tab.getText` were not functions, although the tab had already loaded and its initial accessibility state was available.
- Root cause: browser-surface methods were inferred from another automation API instead of using the methods documented by the initialized CUA runtime.
- Fix: rely on the tab creation result for the accessibility tree, use the supported screenshot call for visual evidence, and avoid unsupported helper methods.
- Prevention: inspect the returned CUA documentation before scripting waits or text extraction; treat a method error as harness failure and do not use it as product evidence.

## RUNTIME017 - CUA tab state method was retried after the documented API mismatch

- Date: 2026-11-20
- Symptom: the follow-up visual capture attempted `localRunsTab.getState`, which is also not a method on the returned browser tab; the tab still exposed its accessibility state in the creation result and the screenshot succeeded.
- Root cause: the prior RUNTIME016 harness mistake was repeated instead of using only the documented tab operations.
- Fix: use the creation result for accessibility assertions and the supported `screenshot()` method for visual evidence; do not call inferred tab state or text helpers.
- Prevention: after a CUA method error, stop using inferred browser APIs in that capture and read the initialized runtime documentation before the next action.

## RUNTIME018 - Next.js HMR warned about a loopback origin mismatch

- Date: 2026-11-20
- Symptom: the dev log warned that HMR requests from `127.0.0.1` were blocked because the server was started on `localhost`, while `GET /runs` still returned HTTP 200 and rendered correctly.
- Root cause: the visual harness navigated to a numeric loopback host while the default Next dev server origin was `localhost`.
- Fix: treat the HMR warning as harness noise for this smoke, keep the successful route evidence, and do not add `allowedDevOrigins` solely for a private local check.
- Prevention: use the same host in the dev command and browser URL for future HMR captures, or explicitly document the origin setting before changing Next configuration.

## RUNTIME019 - Chrome socket path exceeded Linux limit

- Date: 2026-12-12
- Symptom: [CI run 49044590025](https://github.com/TheBaiter/radar-laboral/actions/runs/49044590025) passed Linux build and unit tests but Chrome aborted before a page opened: Socket path too long.
- Root cause: qa-visual.mjs used a long staging path plus UUID for TMPDIR, leaving insufficient space for Chrome's Unix-domain SingletonSocket.
- Fix: use the existing ignored project tmp/ directory and a short unique mkdtemp prefix, with exact cleanup in finally; keep production-server QA isolated. [Final run](https://github.com/TheBaiter/radar-laboral/actions/runs/49044992225) completed the desktop round trip and produced eight reviewed captures.
- Prevention: keep browser temp/socket paths short within the authorized project workspace; do not move private data outside it or weaken browser/coverage checks. Validate an actual browser launch on the target OS.

## RUNTIME020 - Read-only catalog geometry (#41, TC-READ)

- 2026-12-13. A first-of-type rule targeted the search label and clipped the mode text. A later article padding rule crowded the modal close button. Group optional fields and reserve a separate close area outside scrolling content.
- A stable scrollbar gutter reduced content width by 15px. Check innerWidth and innerHeight separately from scrollWidth versus clientWidth. Verify select text fit and action bounding boxes in qa:visual.
- Import Tooltip via @/components/tooltip. The relative wrapper import failed validate:conventions. Check its reported event.
- Initial QA checked continuous scrolling but missed the requested post layout. TC-READ now rejects tables and verifies separate vertically stacked articles, source labels, whole-post activation and modal scroll retention.
- A separate source link intercepted post clicks. Test each field and blank space, keeping the external link in the dialog. Waiting for visibility alone raced native close handling. Wait for dialog removal before the next click. Check direct routes before removing shared icons such as chevron.
- Short locations missed oversized posts. Test a long comma-separated list, a single-line preview, matching by an omitted location and full text in the dialog. Keep company names without generated initials.
- The first three entries can hide a highlighted country. Check an out-of-order long list, no remainder count and unchanged detail. Vitest skips .test.tsx here. Use .test.ts for the formatter and verify the selected test count.
- Slicing visible posts still sent the whole catalog. Verify the initial markup, bounded projection, delayed page skeleton, canceled search and retry after failure. Check the smaller location text with fractional line heights rounded up and a separate width assertion. Integer clientHeight alone produced a false failure.
- Verified on Windows Chrome 1366x768. See test_case.md.
