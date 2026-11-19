# Agent Operational Entry


## Non-negotiable product ownership check

Before routing any work, confirm that Radar Laboral collects, stores and displays job advertisements plus technical search criteria. Explicit selections and minimal externally reported statuses are catalog scope delivered and locally validated under #18/#19/#33. This is not an active application workflow. The user's CV, personal AI evaluation, Gmail/Drive connectors, and actual applications are handled by an external operator outside this project. Reject out-of-scope implementation requests until the user explicitly changes the scope; do not infer new features from legacy schema/docs. Read the canonical owner gate in `AGENTS.md` and preserve the historical decisions in issues #1 and #15.

This folder contains task-routed operational memory for agents working in Radar Laboral.

## Minimal reading rule

1. Read the repository root AGENTS.md.
2. Read this file.
3. Read INDEX.md.
4. Select only the documents that match the concrete task.
5. Read source code before editing.
6. Update only the document whose meaning changed.

Do not read the whole Agent folder by default. AGENTS.md is the canonical contract.

## Task checklist

- Classify the task and route only the matching documents from INDEX.md.
- State the owner and user/system intent before adding code or UI.
- Check whether the capability already exists; reject repetitive or out-of-scope additions.
- Assign read-only reviewers for code, data-flow, architecture, and UI work.
- Create a review record using review-template.md.
- Run checks that match the change and update test_case.md.
- Add error memory only for reusable root causes.

## Documentation rules

- Agent-facing documentation must be English and ASCII-only.
- Keep documents short and task-routed.
- Never store secrets, tokens, credentials, private resumes, or raw logs.

## Project snapshot

Radar Laboral is a private local Next.js 16 catalog for collecting, validating, normalizing, deduplicating, storing, and showing job offers. It also owns technical search criteria, explicit offer selection, and minimal verified status data. There is no account or public deployment scope. Manual collection uses one shared search/collection contract from `npm run collect` or a future local UI action. The legacy importer is compatibility-only and never evaluates a person.

## Main routes

- /: catalog dashboard.
- /jobs: searchable offer explorer.
- /jobs/[id]: offer detail with source and original URL.
- /providers: connector status.
- /runs: technical collection history.
- /settings: technical search configuration, browser-local preference storage, and an explicit manual collection entry point; it writes only when Supabase mode and admin credentials are configured.

## Data flow

technical search criteria -> explicit CLI invocation today (future local UI handler) -> shared collection engine -> public connector or authorized JobPosting parser -> Zod validation -> normalization -> deduplication -> optional Supabase persistence -> repository -> API/server components -> local catalog UI

Demo data is clearly labeled and is never evidence of real persistence. A saved review marker is not a selected offer, and a selected offer is not a sent application.

## Test contract

Husky runs convention validation, lint, typecheck, unit tests, coverage, build, and demo validation at the configured hooks. Read test_case.md for current evidence and gaps.

## Error memory

Start at error-memory/errors/INDEX.md when a known command or runtime failure is relevant. Record root cause and prevention, not raw logs.

## External operator procedures

For issues #28-#31, read `core/external-operator-boundary.md` after the selection/status contract. It contains the real CLI commands, capability separation between Codex-local and ChatGPT connectors, synthetic no-side-effect simulations, and recovery rules. It does not authorize CV, Gmail, Drive, sending, reply scanning, or a Radar runtime integration.

