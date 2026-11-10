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

## RUNTIME006 - Default QA viewport policy drifted into mobile-by-default guidance

- Date: 2026-11-10
- Symptom: repository guidance required desktop and mobile visual QA for every visible change, despite the agreed default being desktop-only unless mobile was explicitly requested or the change was responsive.
- Root cause: historical responsive evidence and current acceptance policy were written together without distinguishing the default validation scope from optional mobile coverage.
- Fix: updated `AGENTS.md`, `Agent/core/ui-and-forms.md`, `Agent/ui-plan.md`, and `Agent/recommended-codex-customization.md` to make `1366x768` the default and gate mobile QA behind an explicit request or responsive scope.
- Prevention: document the required default viewport separately from historical mobile evidence, and do not expand QA scope beyond the user request unless the code change itself is responsive.

## RUNTIME007 - Toast messages rendered as a single-line strip

- Date: 2026-11-10
- Symptom: the approved toast provider rendered a short warning on one line and allowed its package geometry to compete with the page shell, making the feedback look like a horizontal strip instead of a readable floating card.
- Root cause: the provider owns a flex content row and injects its stylesheet after application CSS. The repository override constrained only the outer container, did not set a readable message width, and did not give each toast its own containing block for the close and progress elements. Settings validation also duplicated the same failure as inline text and a toast.
- Fix: the existing notification owner now injects its override before emitting, mounts a fixed body-level layer above shell chrome, uses the semantic `--layer-toast` token, bounds message text to a readable width with normal wrapping, anchors each toast, and leaves field validation inline while retaining toasts for storage or unexpected failures. Duplicate global toast geometry was removed.
- Prevention: inspect computed styles and a fresh screenshot at 1366x768 after provider emission. Verify short and long messages, message wrapping, stacking, close/progress anchoring, pointer behavior, and the absence of duplicate inline/toast validation feedback. Keep the package wrapped by the existing owner; do not add a second provider or notification system.

## RUNTIME008 - Viewport control was called on the tab instead of the browser

- Date: 2026-11-10
- Symptom: a desktop QA call failed because `setViewport` was not a tab method.
- Root cause: the browser capability API was not consulted before applying the requested viewport.
- Fix: read the CUA viewport capability, call `set({ width: 1366, height: 768 })` on the browser capability, and use the tab only for navigation and observation.
- Prevention: use `rewriteDocumentation` or the capability documentation whenever a CUA surface exposes optional browser controls.

## RUNTIME009 - Partial provider batches could deactivate stale jobs

- Date: 2026-11-10
- Symptom: a source with at least one valid row and additional invalid rows could be marked complete and hide older offers during cleanup.
- Root cause: source completion used `sourceValid > 0` instead of requiring every received candidate to validate.
- Fix: completion now requires zero invalid candidates and `valid === received`; explicit empty successful responses remain eligible.
- Prevention: test both all-invalid and partially invalid provider responses before enabling stale-row cleanup.

## RUNTIME010 - Missing source links were silently discarded

- Date: 2026-11-10
- Symptom: a saved job could be reported as persisted while its `job_sources` provenance link was omitted when the source lookup did not contain its slug.
- Root cause: link construction used a filtering `flatMap` and treated a missing source ID as a valid empty result.
- Fix: persistence now throws before reporting success when a saved job has no matching source ID; TC-090 covers the boundary.
- Prevention: persistence must fail closed on missing provenance relations instead of silently dropping links.

## RUNTIME011 - Apify base URL accepted a non-origin endpoint

- Date: 2026-11-10
- Symptom: a custom port or path could pass the Apify host check even though the client contract is restricted to the official API origin.
- Root cause: validation checked protocol and hostname but not port, path, query, fragment, or credentials.
- Fix: validation now requires exactly `https://api.apify.com` as the origin and tests ports and paths.
- Prevention: validate outbound service URLs as exact origins when the transport does not support custom endpoints.

## RUNTIME012 - Structured database diagnostics were truncated

- Date: 2026-11-10
- Symptom: PostgREST-style errors lost `code`, `details`, and `hint` before reaching the structured log event.
- Root cause: the shared serializer only retained HTTP status, host, and retry metadata.
- Fix: the logging owner now preserves those non-secret diagnostic fields and tests that unrelated properties remain excluded.
- Prevention: when a backend error contract adds safe diagnostics, extend the single serializer and its focused test instead of adding direct console output.

## RUNTIME013 - Nested active-navigation icon chrome competed with the parent state

- Date: 2026-11-10
- Symptom: the active sidebar link showed a mint selected row plus a second white rounded icon surface, making the icon look bordered and visually inconsistent with the native filter selects.
- Root cause: `.nav-link-active .nav-link-icon` painted a persistent background even though `.nav-link-active` already owned the navigation state.
- Fix: removed only the nested background rule from `src/app/globals.css`; the 25x25 wrapper, icon alignment, link hit target, `aria-current`, and focus treatment remain unchanged.
- Prevention: when a parent control already communicates current/selected state, inspect child borders/backgrounds separately and remove chrome that adds no independent semantic boundary. Verify computed styles and a fresh desktop capture at 1366x768.
