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

## Data and provenance

- Demo mode is explicit and points to the processed local snapshot.
- Fallback mode is reserved for a Supabase failure.
- Do not invent operational history when only the demo snapshot exists.
- `/runs#demo` explains the snapshot, offer count, source count, batch date, and ingestion command.

## Required QA

- Run the `$intensive-ui-questioning` preflight and relevant packs.
- Validate the home at 1366x768 and 390x844.
- Check the demo notice, search, filters, tags, metrics, floating cards, focus states, and mobile navigation.
- Smoke search `React` and the `Nuevas` filter.
- Check for overlap, clipping, hidden text, stale images, irrelevant copy, duplicate actions, and browser console errors.
- Check runtime `/api/health` and `/api/jobs?q=React` when data flow is part of the change.

## Current evidence

- Home QA passed at 1366x768 and 390x844.
- `/runs#demo` passed at 1366x768.
- Search `React` returned two demo offers.
- The `Nuevas` filter returned one result.
- The browser console had no errors in the recorded final smoke.

## Reopen conditions

Reopen layout, state ownership, provenance, and responsive checks after any material change to shell, card structure, data source, filters, or route framing.
