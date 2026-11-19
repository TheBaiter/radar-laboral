# UI And Forms

## Purpose

This document routes frontend behavior, visible state, and interaction ownership.

## When to read

- changing routes, shell, cards, search, filters, tags, forms, responsive layout, accessibility, or visual QA;
- reviewing a visible regression or a claim about data provenance in the UI.

## When not to read

- a backend-only or documentation-only change with no rendered impact;
- a trivial edit in a known non-UI file.

## UI contract

- The home is the primary almost-static surface: one hero, compact metrics, search, filters, tags, and floating cards.
- Desktop is the supported presentation target and uses a shared sidebar, topbar, content gutter, and constrained content width.
- Mobile and responsive layout are blocked/out of scope for the current delivery; do not add new mobile behavior or use mobile QA as an acceptance gate.
- Each job has one primary detail link. Save is the existing review action; the separate explicit "Seleccionar" action records intent only when Supabase persistence is real. Both actions must remain distinguishable.
- Demo or fallback provenance must remain explicit and derived from the repository result.
- Search, source, sort, view, and saved state are component state unless a persistence layer is verified.
- `/settings` stores only technical search criteria in browser local storage. Saving is separate from execution; the execution control uses the last saved criteria and reports unavailable Supabase, blocked filters, duplicates, and completed runs inline.
- Source controls come from `searchSourceCatalog`: five enabled native API sources are selectable, while LinkedIn is explanatory only. Do not expose Apify actors, tokens, or scraping controls in this surface.
- Do not add workflow complexity to the frontend for agent processing that happens upstream.
- Every visible addition must have a stated user intent and must be checked for existing, repetitive, redundant, or ambiguous patterns before implementation.
- Prefer natural language, compact hierarchy, comfortable interaction, and restrained modern patterns. Do not introduce unusual UI or UX patterns without a documented reason.
- Use `review-template.md` and one or two subagents to review intent, hierarchy, readability, redundancy, ambiguity, failure states, and unusual patterns before closing visible work.

## Reuse and compact controls

- Search existing local components and installed dependencies before creating a new component.
- Prefer a fitting shadcn/ui, Radix UI, Lucide, or local primitive when it owns meaningful accessibility, focus, keyboard, positioning, or state behavior.
- Reuse or wrap before adding a second owner. Do not copy a component without checking its full dependency closure and maintenance cost.
- For secondary or familiar controls, evaluate icon-only presentation before showing icon plus text. Keep an accessible name and use a concise Tooltip when explanation is needed.
- Do not show labels that merely repeat a widely understood icon and context, but keep labels for ambiguity, primary actions, destructive actions, or important consequences.
- Borders, persistent backgrounds, shadows, and full hover rectangles require a semantic or design-system reason. Keep the interaction target usable while keeping painted chrome compact.
- Tooltip ownership is exclusive to the local Radix wrapper. Icon-only controls keep their own accessible name; Tooltip is only concise supplemental explanation, never the label or a container for interactive content.
- Warning and error toasts use `nextjs-toast-notify` through `src/components/notifications.ts`. Never toast routine success; keep field validation inline and keep recovery actions visible near the failing surface.
- Persistent demo, fallback, and local-persistence warnings use `notifyWarningOnce` so navigation does not repeat the same toast indefinitely. Keep the inline provenance or recovery owner when it remains relevant after the toast dismisses.

## Validation

Read `ui-plan.md` for the current visual decisions and evidence. Run the UI skill preflight, test the supported desktop viewport at 1366x768, inspect focus and overflow, and check browser console output. Treat mobile/responsive checks as blocked unless the user explicitly reopens them.
