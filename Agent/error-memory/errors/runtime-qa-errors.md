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
