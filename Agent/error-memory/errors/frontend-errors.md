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
