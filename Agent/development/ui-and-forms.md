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

- Home and explorer share one read-only desktop feed of stacked posts with temporary filters, continuous scroll and a floating detail reader. No sidebar, setup or marker controls.
- Demo or fallback provenance must remain explicit and derived from the repository result.
- Search and filter state are component state unless a persistence layer is verified.
- `/settings` explains offline imports. Only active offers appear on list and detail routes. Local file events refresh server projections without resetting filters. No collector controls.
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
