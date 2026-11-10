# Agent Operational Entry


## Non-negotiable product ownership check

Before routing any work, confirm that Radar Laboral ONLY collects, stores and displays job advertisements. The user's CV, personal AI evaluation, Gmail/Drive connectors, and actual applications are handled by ChatGPT outside this project. Reject out-of-scope implementation requests until the user explicitly changes the scope; do not infer new features from legacy schema/docs. Read the canonical owner gate in `AGENTS.md` and track cleanup in issue #15.

This folder contains task-routed operational memory for agents working in Radar Laboral.

## Minimal reading rule

1. Read the repository root `AGENTS.md`.
2. Read this file.
3. Read `INDEX.md`.
4. Select only the documents that match the concrete task.
5. Read source code before editing.
6. Update only the document whose meaning changed.

Do not read the whole `Agent/` folder by default. For a trivial known-file change, read only this entry, the router, and the target file unless the change exposes a real domain, security, data, or error-memory risk.

When the user says to read agent memory, start with `AGENTS.md`, this file, and `INDEX.md`, then read the routed documents for the request. `AGENTS.md` is the canonical memory contract; do not create a duplicate `Codex.md` unless the repository explicitly needs a separate compatibility file.

## Task checklist

- Classify the task as trivial, narrow, or domain-specific.
- Identify the source files likely to change.
- Route only the matching core or specialized documents from `INDEX.md`.
- State the user or system intent before adding code, copy, state, or UI.
- Check whether the capability already exists and reject repetitive, redundant, ambiguous, or ownerless additions.
- Keep functions and components modular, testable, documented, and easy to extend.
- Assign one or two read-only subagents to review failures, gaps, deficiencies, simplification, readability, and communicated intent.
- Create a review record using `review-template.md`; record findings, disposition, evidence, and `PASS`, `PARTIAL`, or `BLOCKED` status.
- Decide whether error memory is relevant. If it is, start with `error-memory/errors/INDEX.md`.
- Run checks that match the change before delivery.
- Run the Husky-equivalent checks directly when hooks are unavailable in the current shell.
- Update `test_case.md` when test coverage or test scope changes.
- Update docs or error memory only when reusable knowledge changed.

## Documentation rules

- Agent-facing documentation added or updated here must be English and ASCII-only.
- Use short task-routed files instead of one large manual.
- Include `when to read` and `when not to read` in new task-specific documents.
- Never store secrets, credentials, tokens, passwords, private customer data, or raw logs.
- Local QA setup may be documented only with explicit permission; it must never imply product accounts or user authentication.

## Project snapshot

Radar Laboral is a private local Next.js 16 App Router dashboard for reviewing normalized software job opportunities. There is no account or public deployment scope. Manual collection uses `npm run collect`; agent-processed batches enter through `npm run agent:ingest`, which validates and deduplicates before optional Supabase persistence and a local demo projection.

## Test contract

Husky is part of the repository workflow. Pre-commit runs convention validation, lint, typecheck, and unit tests. Pre-push runs convention validation, coverage, build, and demo validation. Read `test_case.md` for the current test inventory, evidence records, and known gaps.

## Error memory

Error memory is separate and expensive context. Start at `error-memory/errors/INDEX.md`, search the routed category, and read the smallest useful section. Add a new entry only for a meaningful reusable root cause, not for every failed attempt.

## Reusable tools

Read `tools/README.md` only when the task involves generated files, encoding, bulk transformations, fragile commands, or a reusable helper.
