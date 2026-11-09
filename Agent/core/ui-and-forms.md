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
- Desktop uses a shared sidebar, topbar, content gutter, and constrained content width.
- Mobile uses a compact navigation row below the topbar.
- Each job has one primary detail link. Save is the only independent action.
- Demo or fallback provenance must remain explicit and derived from the repository result.
- Search, source, sort, view, and saved state are component state unless a persistence layer is verified.
- Do not add workflow complexity to the frontend for agent processing that happens upstream.

## Validation

Read `ui-plan.md` for the current visual decisions and evidence. Run the UI skill preflight, test at 1366x768 and a mobile viewport, inspect focus and overflow, and check browser console output.
