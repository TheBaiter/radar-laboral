# AGENTS.md - Radar Laboral

## Canonical product boundary (2026-11-10)

**Radar Laboral ONLY collects, validates, deduplicates, stores in an ignored local catalog file, and displays job advertisements on demand in Next.js.** Optional Supabase compatibility remains available but is not required for the normal local flow. It may also store technical search criteria, explicit offer selections, and minimal externally reported statuses. It is a private local job listing catalog, NOT a job application manager or AI career assistant.

- App responsibilities: public authorized APIs/feeds/scraping, one manual collection engine callable from the CLI or local UI, technical search criteria, job/source provenance, ignored local JSON persistence in `data/local/`, and the catalog boundary for explicit offer selection/status data.
- Outside the app, ChatGPT handles the user's CV, private career history, personal job-fit assessment, interview/application messaging, and submitting applications when explicitly requested and tools allow. These are NOT requirements for this repository.
- Never build CV upload/selection, Google Drive/Gmail connectors, application sending or autonomous application workflows, personal scoring, agent-to-localhost bridges, or autonomous application tracking. Never store private resumes/contact data or job application credentials in the app or Git. A verified external status is catalog metadata, not a submitted application.
- Existing legacy evaluation/application fields or scripts are NOT new product requirements. Simplify/remove only with safe migrations, tests, and no user-data loss.
- No periodic collector, cron, GitHub Actions, or Apify charges. Apify stays disabled pending separate explicit user authorization.
- Source of truth for the current scope is [epic #16](https://github.com/TheBaiter/radar-laboral/issues/16) and its implementation contract in [#23](https://github.com/TheBaiter/radar-laboral/issues/23). Issues #1 and #15 remain historical records of the previous catalog-only boundary. Scope changes require explicit user direction; never infer them from old issues or docs.


### Mandatory responsibility gate — every task, issue and subagent

Before writing code or accepting a new request, explicitly name the **owner** and verify the requested work is within the catalog:

| Work | Owner | Repository action |
| --- | --- | --- |
| Fetch public job offers using allowed APIs, feeds, or permitted site extraction | Radar Laboral | ALLOWED |
| Validate, normalize, deduplicate, record sources, persist the local catalog | Radar Laboral | ALLOWED |
| Render accurate job postings, technical filters, original links, run errors | Radar Laboral | ALLOWED |
| Save technical search criteria and start one explicit manual run from local UI or CLI | Radar Laboral | ALLOWED |
| Persist an explicit offer selection or a minimal verified external status | Radar Laboral | ALLOWED |
| Read/select/attach CV, access Gmail/Drive, store applicant identity | ChatGPT outside this repository | FORBIDDEN |
| Personalized job-fit evaluation, ranking against career history, AI percentages | ChatGPT outside this repository | FORBIDDEN |
| Apply to jobs, send messages/forms, or run application workflows | ChatGPT outside this repository | FORBIDDEN |
| Connect ChatGPT to localhost or transfer applicant data for applications | Out of catalog scope | FORBIDDEN |

**Required preflight in every issue and implementation report:** `Owner: Radar Laboral`; `Reason: <which collecting/storing/displaying need this serves>`; `Out-of-scope check: no CV, Gmail/Drive, personal scoring, application sending, recurring scheduler, or live Apify/credits`. If the requested task belongs to ChatGPT, do **not** build it here; document it as outside scope and refer it back to the user. This applies to subagents and overrides older instructions or examples.

**Required before closing any task:** inspect diff, routes, DB schema, UI text, and tests for accidental scope drift. Document whether old evaluation/application fields are inert compatibility only and avoid destructive cleanup. Use precise labels: an **oferta laboral** is a listing; a **postulación** is a submitted action and is not a Radar Laboral record. Add/maintain executable regression checks where appropriate. See [scope guard #15](https://github.com/TheBaiter/radar-laboral/issues/15).

## Current delivery priority — data-first phase (2026-11-19)

**Current user decision:** prioritize coverage, freshness, validity, and actual local-file persistence of real job offers BEFORE preparing emails, reading CVs, Gmail/Drive integration, or application automation. This is a phase-specific priority, not a permanent ban on future user-authorized external work.

- Current P0 parent: [data-first epic #35](https://github.com/TheBaiter/radar-laboral/issues/35). First obtain a real source-by-source baseline (#36), then improve verified Greenhouse/Lever/Ashby company-board coverage (#37); integrate allowed corporate JobPosting extraction afterward (#38) where domain permissions are proven.
- Reuse existing CLI/UI collection, source catalog, filters, provenance, deduplication, and run history. Do not build a second collector or use demo results as evidence of coverage. Quantify fetched, valid, fresh/verified, duplicate, newly persisted, excluded, and blocked/failed by source, always with a timestamp and reproducible search criteria.
- #21 remains the source-research track; #24/#25 already have working code and must be audited against acceptance criteria before any new implementation. Apify #26 stays research-only; LinkedIn #27 requires a permitted access path. No scraping of restricted employment portals merely because an operator runs locally.
- Operator/application issue #29 and CV/Gmail/Drive work are **P3 deferred**, not canceled; do not work on them until the user explicitly resumes that phase. ChatGPT and Codex do not automatically inherit each other's app/localhost access.
- Remain on manual, user-invoked runs; no cron, background monitoring, paid Actors, AI integration, outbound emails, or application submissions under this phase.

## First-read contract

- Read this file and `Agent/README.md` before any important task.
- Treat this file as the canonical repository contract.
- Use `Agent/INDEX.md` to route task-specific context; do not bulk-load `Agent/`.
- Read `Agent/ui-plan.md` for UI, UX, accessibility, responsive, copy, or visual QA work.
- Read `Agent/core/local-agent-workflow.md` for the local catalog boundary, manual collection, and retention rules.
- Read `Agent/error-memory/errors/INDEX.md` first when known errors or command failures are relevant.
- For every local-employer or nearby job search, read `Agent/data/local-employer-catalog.json` before external discovery and update it after the search with verified official-domain evidence.
- Record only reusable errors at the end of meaningful work. Store root cause and fix, never raw logs or secrets.

## Agent context foundation

- The repository uses `$agent-context-foundation`, maintained by TheBaiter.
- The canonical install source is `TheBaiter/agent-context-foundation`.
- The skill was verified on this machine at `C:/Users/lucia/.codex/worktrees/2889/mini-erp/skills/agent-context-foundation/SKILL.md`; treat that worktree path as a local diagnostic path, not as a portable requirement.
- If the local reference is unavailable, use `npx skills add TheBaiter/agent-context-foundation` when possible. If that is unavailable, use `$find-skills` to search for the skill by TheBaiter.
- Keep agent docs short, task-routed, English, and ASCII-only. Add new guidance only when it prevents repeated context loading or errors.

## Permanent skills

- `$agent-context-foundation` is required for agent documentation, routing, error memory, reusable tools, and Codex customization.
- `$intensive-ui-questioning` is required for visible frontend changes or reviews. Read `C:/Users/lucia/.codex/skills/intensive-ui-questioning/SKILL.md` and run its preflight/router.
- `$frontend-design` is required when creating or redesigning a visual surface. Read `C:/Users/lucia/.agents/skills/frontend-design/SKILL.md` before choosing visual direction.
- `$vercel:verification` is required for end-to-end validation of server, API, data, environment, and rendered output.
- `$vercel:react-best-practices` is required when creating or reviewing multiple TSX/React files.
- If a required skill cannot be read, report `PARTIAL` or `BLOCKED`; do not recreate its rules from memory.
- Subagents must use the session permissions already granted, work within their assigned scope, and return concrete evidence.

## Project rules

- Keep Next.js App Router, strict TypeScript, React, and Tailwind.
- This project uses Next.js 16. Read the relevant guide in `node_modules/next/dist/docs/` before changing Next.js behavior.
- This is a private local tool, not a public production service. Do not add public deployment, marketing, analytics, billing, or hosted-service assumptions.
- Do not add accounts, login, sign-up, password recovery, user sessions, role management, authentication UI, CV storage, or identity/personal career profiles. Technical search criteria are allowed when they contain only catalog filters and source/method choices.
- Apify is frozen for this delivery: never execute Actors or consume credits. Keep the adapter disabled until a separate, explicit user request authorizes live usage. Keep all credentials out of Git.
- Never commit `.env.local`, secrets, private resumes, personal data, API keys, service-role keys, or credentials.
- The collector runs only when the user explicitly invokes the manual CLI command today; a future local UI action must consume the same validated search contract and collection engine. Radar Laboral collects, validates, deduplicates, stores, and shows offers; it does not embed an AI reviewer, CV workflow, application flow, cron, periodic polling, scheduled tasks, or GitHub Actions.
- Validate external source data with Zod, normalize it, and deduplicate it before persistence.
- A failed provider must not stop other providers; respect rate limits and 429 responses.
- Use `apply_patch` for source and documentation edits. Keep changes small and traceable.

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

## Test and Git hook contract

- Husky is required for repository changes. Do not bypass hooks with `--no-verify` unless the user explicitly authorizes it and the reason is recorded.
- `pre-commit` runs `npm run validate:conventions`, `npm run lint`, `npm run typecheck`, and `npm test`.
- `pre-push` runs `npm run validate:conventions`, `npm run test:coverage`, `npm run build`, and `npm run demo:validate`.
- `npm run validate:conventions` is a mandatory executable check for Radix-only Tooltip imports, the toast policy, and structured logging ownership.
- Every new behavior must have a unit test or a documented reason why it requires an integration, browser, or external-system test.
- Every new function or component must document its purpose and test intent in the nearest routed document or test case inventory.
- Keep `test_case.md` updated with covered cases, commands, evidence, and the next coverage gaps.
- The quality target is 100% coverage for every module included in the coverage gate. Expand that gate deliberately as new stable tests are added; never claim whole-repository 100% without evidence.
- Documentation alone cannot replace an automated test. If automation is genuinely impossible, record a waiver with reason, owner, follow-up case, and expiration date; delivery remains `PARTIAL` until resolved.

## Demo and data contract

- The local file catalog is the default; `RADAR_DATA_MODE=demo` explicitly forces the labeled demo snapshot.
- The canonical demo snapshot is `data/demo/jobs.json`.
- Use `npm run demo:validate` to validate the snapshot.
- Use `npm run collect -- --query "Backend" --limit 25` for direct manual collection and local persistence in `data/local/catalog.json`.
- Use `npm run collect -- --output data/agent-staging/<run-id>.json` only to stage a catalog batch for inspection or replay. The output contains offers, not private context.
- Use `npm run legacy:ingest -- path/to/batch.json` only for old local files; it is compatibility code and performs catalog validation only.
- Use `npm run demo:ingest -- path/to/batch.json` only for demo-only import; it does not claim database persistence.
- Do not claim that real offers are stored unless the local catalog file was actually written and read back successfully.
- Keep data provenance visible in the UI and in runtime validation.
- Radar Laboral does not implement `Revisa postulaciones para mi`, CV reading, personal scoring, Gmail/Drive access, application sending, or a bridge to ChatGPT. It may expose explicitly selected offers and display minimal statuses reported by an external operator; the personal work remains outside this repository.
- Never submit an application, contact an employer, or send an external message automatically. `saved`, `selected`, and `sent` are distinct: saving is a review marker, selecting is user intent, and `sent` requires external evidence. The selection/status implementation is delivered and locally validated under #18/#19/#33; external operator procedures remain routed through `Agent/core/external-operator-boundary.md` and are not Radar runtime features.

## Debugging contract

Every functional flow must be inspectable by layer: UI input, request, handler/API, data source, validation/normalization, response, and render. Prefer reproducible commands and preserve evidence in the routed Agent document.

## Verification gate

Before delivery, read the relevant Agent documents, inspect the diff, create the review record from `Agent/review-template.md`, and run checks by change type:

- Every repository change: lint, typecheck, and unit tests.
- Source, API, repository, connector, or script change: coverage.
- Build, dependency, configuration, or route change: build.
- Demo data or ingestion change: demo validation.
- Visible UI change: runtime smoke and visual QA at the supported desktop size; mobile/responsive work and QA are blocked for this delivery.

Record the command, result, date, commit, and intentionally skipped checks in `test_case.md`. Previous evidence cannot be reused after source changes.

```text
npm run lint
npm run typecheck
npm test
npm run validate:conventions
npm run test:coverage
npm run build
npm run demo:validate
```

When UI is changed, run the local server, smoke the relevant interaction, and perform visual QA at the supported desktop viewport `1366x768`. Do not add or validate mobile/responsive behavior unless the user explicitly reopens that scope. Check desktop overlap, clipping, stale images, hidden text, console errors, and false data claims.

## Current architecture

- `src/app`: App Router routes, dashboard, explorer, detail, providers, runs, and settings.
- `src/components`: shell and interactive UI components.
- `src/lib/jobs`: job contract, demo snapshot, normalization, repository, versioned search criteria, source catalog, and shared collection service.
- `src/lib/connectors`: Zod contracts and Remotive, Jobicy, Remote OK, Himalayas, and Get on Board connectors.
- `src/lib/jobs/local-employer-sources.ts` and `src/lib/connectors/local-employers.ts`: curated official local pages and explicit, bounded `JobPosting` extraction for Cruz del Eje; see `Agent/core/local-employer-discovery.md`.
- `Agent/data/local-employer-catalog.json`: canonical memory of verified local employer websites and employment channels; the executable local-web allowlist is derived from its `runtime` fields.
- `supabase/migrations`: versioned database schema.
- `scripts/collect.ts`: isolated manual collection and local catalog persistence; Supabase remains optional compatibility code.
- `Agent/core/local-agent-workflow.md`: canonical local agent orchestration and retention contract.

## Honest status

The interface starts with an explicit demo snapshot until a local collection writes `data/local/catalog.json`. Local persistence is active only after the file is written and read back successfully. Supabase and scheduled collection are optional/out of the normal flow. The demo snapshot is not a set of real offers. There is no public production deployment or account system in scope.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
