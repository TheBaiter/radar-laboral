# Architecture And Intent

## Purpose

This document routes design rules for modular, testable, scalable, and readable development.

## When to read

- adding or changing a function, component, route, data flow, state owner, script, or public contract;
- deciding whether a new abstraction, UI pattern, copy block, or helper is necessary;
- preparing the mandatory subagent review.

## When not to read

- a trivial typo or formatting-only change in a known file;
- a task that only updates a test inventory without changing implementation intent.

## Intent-first checklist

Before editing, write down:

1. The user or system problem being solved.
2. The expected behavior and the layer that owns it.
3. Why the capability does not already exist.
4. Why the addition is not repetitive, redundant, ambiguous, or over-generalized.
5. Which test case proves the intended behavior.

## Modular design rules

- Keep functions small, cohesive, deterministic when possible, and explicit about inputs and outputs.
- Keep components focused on one visual or interaction responsibility.
- Keep data validation at boundaries and keep transformation logic reusable and testable.
- Prefer composition and existing local patterns over new generic abstractions.
- Give each state, request, side effect, and user action one clear owner.
- Separate pure logic from network, filesystem, browser, and persistence effects so the pure core can reach the 100% coverage target.
- Document every new or changed function and component with purpose, ownership, assumptions, contract, and test intent.

## Primitive reuse and component sourcing

Before implementing a shared UI responsibility manually:

1. Inspect the active design system and project tokens.
2. Inspect installed dependencies and existing local wrappers/components.
3. Check whether a suitable shadcn/ui open-code component, Radix UI primitive, Lucide icon, or other approved source already exists or can be adopted.
4. Name the existing owner and the generic work it removes.
5. Choose one decision: `REUSE`, `WRAP`, `COPY_AND_ADAPT`, `ADD_LIBRARY`, or `CUSTOM`.
6. Record accessibility, dependency, maintenance, test, and visual QA consequences.

Do not add a second component ecosystem for a responsibility already solved well. Do not add a library only for a tooltip or trivial helper. A copied/open-code component still becomes local maintenance ownership and must be checked for dependency closure, tokens, responsive behavior, states, and accessibility.

## Compact controls

For every interactive control, decide:

- `ICON_ONLY`, `ICON_PLUS_TEXT`, or `TEXT_ONLY`;
- whether the action is clear from icon and context;
- accessible name and Tooltip label when needed;
- border, background, shadow, and animation purpose;
- hit target versus painted-state geometry;
- default, hover, focus-visible, pressed, disabled, loading, and mobile states.

Prefer icon-only for secondary, repetitive, and familiar actions such as search, filter, refresh, close, expand, and collapse when context keeps them clear. Keep text for ambiguous, destructive, rare, primary, or consequential actions. An icon-only control must remain keyboard-focusable and usable; a larger hit target does not justify painting a full rectangle by default.

## Scalability criteria

- UI components do not own persistence or provider-specific normalization.
- Provider adapters depend on shared contracts, not on UI modules.
- Pure domain logic does not import browser, network, or filesystem APIs.
- Every new abstraction has a current caller or an explicitly documented extension boundary.
- Cross-layer imports require an architectural reason and a test.
- Side effects stay at boundaries and are not hidden in reusable pure functions.

## Anti-AI-slop rules

- Do not add code, copy, or UI because it is convenient to generate.
- Do not duplicate an existing helper, card, label, filter, state, or route.
- Do not add abstraction layers without a current caller or a clear extension boundary.
- Do not hide ambiguous intent behind generic names such as `handleData`, `doThing`, or `Section2`.
- Prefer natural language, compact hierarchy, calm interaction, and predictable controls.

## Mandatory subagent review

For every code, behavior, architecture, data-flow, or visible product development, create a review record and request one or two read-only reviews before delivery.

Reviewer A should inspect architecture, modularity, testability, failure paths, gaps, deficiencies, simplification quality, and readability.

Reviewer B should inspect user intent, natural language, hierarchy, redundancy, ambiguity, interaction comfort, and unusual UI or UX patterns. Use Reviewer B for UI or copy work; for backend-only work, a second technical reviewer is acceptable.

Each reviewer must return concrete evidence, not a generic approval. The record must include the intended outcome, changed scope and owner, reviewer count and scope, findings, disposition for every finding, validation commands, evidence, and final status. Use one reviewer for a narrow technical change; use two when implementation quality and user-facing intent are both affected. If a reviewer cannot complete, record reduced coverage as `PARTIAL`.

## Completion evidence

The final report should name the intent, changed owner, tests, validation commands, subagent findings, and any intentionally deferred gap.

## Permanent skills

- `$agent-context-foundation` is required for agent documentation, routing, error memory, reusable tools, and Codex customization.
- `$intensive-ui-questioning` is required for visible frontend changes or reviews. Read `the installed intensive-ui-questioning SKILL.md in the current host's skill directory` and run its preflight/router.
- `$frontend-design` is required when creating or redesigning a visual surface. Read `the installed frontend-design SKILL.md in the current host's skill directory` before choosing visual direction.
- `$vercel:verification` is required for end-to-end validation of server, API, data, environment, and rendered output.
- `$vercel:react-best-practices` is required when creating or reviewing multiple TSX/React files.
- If a required skill cannot be read, report `PARTIAL` or `BLOCKED`; do not recreate its rules from memory.
- Subagents must use the session permissions already granted, work within their assigned scope, and return concrete evidence.

## Modular, scalable, and intent-first design

- Design every feature as modular, testable, and scalable from the first change. Prefer small cohesive functions, explicit contracts, clear ownership, and composition over duplicated logic or premature abstractions.
- Before adding a function, component, route, state, label, or visual pattern, verify that the capability does not already exist and that the addition is not repetitive, redundant, ambiguous, or owned by another module.
- Every function and component must have a clear purpose, documented intent, test coverage, and validation evidence appropriate to its layer.
- Before building UI from zero, inspect existing local components, installed dependencies, and approved primitives such as shadcn/ui, Radix UI, and Lucide icons. Reuse or wrap a suitable owner before creating a new one.
- For any material UI primitive decision, record `REUSE`, `WRAP`, `COPY_AND_ADAPT`, `ADD_LIBRARY`, or `CUSTOM`, plus the existing owner, avoided work, maintenance owner, and accessibility/test impact.
- Keep user-facing language natural and direct. Use a compact hierarchy, comfortable spacing, modern but restrained patterns, and no unusual UI or UX patterns without a documented reason.
- Tooltips are Radix-only: use the local `src/components/tooltip.tsx` wrapper, keep the accessible name on the control, and never use another tooltip library or a native `title` as the interaction contract.
- Toast notifications are warning/error-only through `nextjs-toast-notify`, isolated in `src/components/notifications.ts`. Do not add success toasts; successful state belongs inline or in the updated surface. Field validation remains contextual to its field and must not be duplicated by a toast.
- Runtime and CLI diagnostics use structured events from `src/lib/logging.ts`. Do not add direct `console.log`, `console.warn`, `console.error`, `console.info`, or `console.debug` calls outside that owner.
- For secondary, repetitive, and widely recognized actions, evaluate icon-only presentation first. Icon-only controls always keep an accessible name; use the active Tooltip primitive when visible explanation is needed.
- Keep interaction-target size separate from painted chrome. Do not add borders, persistent backgrounds, shadows, or a full rectangular hover surface unless they communicate hierarchy, state, grouping, discoverability, or a real design-system rule.
- Do not add AI slop: code, copy, components, or UI that exists only because it is easy to generate. Every addition must explain the user or system problem it solves.

## Mandatory subagent review

- Every code, behavior, architecture, data-flow, or UI development must be reviewed by one or two read-only subagents before delivery.
- The review must explicitly search for: failures, gaps, deficiencies, non-optimal simplification, readability, and the intent being communicated.
- The lead agent must first state the intended outcome and the reason the addition is needed, then ask reviewers to check that the solution is not already present, repetitive, redundant, or ambiguous.
- Use disjoint scopes when two reviewers are used: one for architecture, tests, and code quality; one for product intent, language, hierarchy, and UI/UX clarity.
- A missing subagent report is reduced coverage, not approval. Record `PARTIAL` when the review could not be completed.

## Stack and edit conventions

- Keep Next.js App Router, strict TypeScript, React, and Tailwind.
- This project uses Next.js 16. Read the relevant guide in `node_modules/next/dist/docs/` before changing Next.js behavior.
- Use `apply_patch` for source and documentation edits. Keep changes small and traceable.
