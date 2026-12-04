# Agent Operational Entry


## Non-negotiable product ownership check

Before routing any work, confirm that a specialized agent owns offer discovery and delegates raw-data processing to a dedicated tool/script. Radar Laboral only receives the resulting catalog batch, validates storage integrity, deduplicates, stores and displays job advertisements. Technical criteria may appear as batch provenance, but Radar must not initiate the external search. Explicit selections and minimal externally reported statuses are compatibility-only under the current catalog-only boundary. The user's CV, personal AI evaluation, Gmail/Drive connectors, and actual applications are handled outside this project. Reject out-of-scope implementation requests until the user explicitly changes the scope; do not infer new features from legacy schema/docs. Read the canonical owner gate in `AGENTS.md` and preserve the historical decisions in issues #1 and #15.

This folder contains task-routed operational memory for agents working in Radar Laboral. All applicable rules are mandatory. For a job-search request, follow the read-first workflow in root `AGENTS.md`, the search manual in `core/source-discovery-rules.md` and the tool index in `tools/README.md`. Finding links is not the end of the task: capture, process, import and verify read-back, or preserve permitted evidence and report the actual blocker.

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
- Confirm the mandatory agent -> delegated tool -> batch -> Radar import boundary before changing ingestion behavior.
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

Radar Laboral is a private local Next.js 16 catalog for importing, validating, deduplicating, storing, and showing job offers. A specialized agent discovers offers and MUST delegate raw-data processing and batch creation to a versioned tool/script. Radar never searches external sources in its normal flow. There is no account or public deployment scope. The legacy collector and selection/status paths are compatibility-only and never evaluate a person.

## Main routes

- /: catalog dashboard.
- /jobs: searchable offer explorer.
- /jobs/[id]: offer detail with source and original URL.
- /providers: compatibility source metadata; no live search from the UI.
- /runs: imported-batch and persistence history.
- /settings: only catalog/import configuration when needed; it must not start an external search.

## Data flow

specialized agent -> permitted source list observations -> ignored run/staging checkpoint -> delegated ingestion tool/script -> versioned catalog batch -> Radar import boundary -> storage-integrity validation -> deduplication -> ignored local JSON catalog -> read-back -> repository/API -> local catalog UI

Demo data is clearly labeled and is never evidence of real persistence. A saved review marker is not a selected offer, and a selected offer is not a sent application.

## Test contract

Husky runs convention validation, lint, typecheck, unit tests, coverage, build, and demo validation at the configured hooks. Read test_case.md for current evidence and gaps.

## Error memory

Start at error-memory/errors/INDEX.md when a known command or runtime failure is relevant. Record root cause and prevention, not raw logs.

## Instruction and memory lifecycle

- The root `AGENTS.md` is the canonical standing instruction for this repository. Do not create a competing `CODEX.md`; route detailed guidance through `Agent/README.md`, `Agent/INDEX.md`, and the owning `Agent/core/` document.
- `Agent/error-memory/PENDING.md` is a short-lived work queue for unresolved mistakes found during the current task. It must contain only active items with a next check, not a historical list of resolved errors.
- After verification, promote reusable prevention to the relevant `Agent/error-memory/errors/<category>.md` case and keep one routing pointer in `Agent/error-memory/errors/INDEX.md`. Put durable product or workflow rules in `AGENTS.md` or the owning `Agent/core/` document.
- Use `test_case.md` for evidence, commands, reviewer disposition, and remaining gaps; do not use it as a substitute for the canonical rule owner.

## External operator procedures

For issues #28-#31, read `core/external-operator-boundary.md` after the selection/status contract. It contains the real CLI commands, capability separation between Codex-local and ChatGPT connectors, synthetic no-side-effect simulations, and recovery rules. It does not authorize CV, Gmail, Drive, sending, reply scanning, or a Radar runtime integration.

