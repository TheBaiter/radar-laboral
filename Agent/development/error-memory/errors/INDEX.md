# Development Error Memory Router Index

Only load this directory for engineering or maintenance. Do not bulk-load this directory. Decide whether error memory is relevant, then select one category and search it.

## Git errors

File: `git-errors.md`

Read when:

- Git status, branches, remotes, commits, push, ignore rules, or tracked artifacts fail;
- a repository integrity or secret-tracking check needs a known pattern.

Do not read when:

- the task has no Git or repository-state impact.

Keywords: git, status, remote, branch, commit, push, ignore, tracked, secret, diff

Priority: High for repository validation.

Scope notes: Git state and tracked-file hygiene.

## PowerShell and Windows command errors

File: `powershell-errors.md`

Read when:

- a Windows command, path, quoting, shell, npm, node, or environment operation fails.

Do not read when:

- the task is unrelated to Windows command execution.

Keywords: powershell, windows, path, quoting, npm, node, shell

Priority: High for terminal work on Windows.

Scope notes: Windows command execution and path handling.

## Documentation errors

File: `documentation-errors.md`

- DOC003 covers stale CLI examples, staging hints and zero-write checks.
- DOC004 covers duplicate issue backlog and fragmented pending acceptance.

Read when:

- an Agent or project Markdown document has a malformed structure, stale contract, or misleading command example;
- a documentation patch changes fenced examples or routed guidance.

Do not read when:

- the issue is only source code or test behavior.

Keywords: documentation, Markdown, fenced code, Agent docs, stale guidance

Priority: Medium for repository guidance changes.

Scope notes: Agent-facing and project-facing documentation structure and truthfulness.

## Frontend and Next.js errors

File: `frontend-errors.md`

- #41 CLI visibility: see the catalog round-trip case for config, date, source, refresh, clipping and Windows QA checks.

Read when:

- a Next.js build, prerender, Suspense, hydration, route, or visible React behavior fails.

Do not read when:

- the task has no frontend or Next.js impact.

Keywords: next, prerender, suspense, params, searchParams, hydration, react, build

Priority: High for frontend changes.

Scope notes: Next.js 16 App Router and rendered UI failures.

## Node and npm errors

File: `node-npm-errors.md`

- NPM009 covers Windows lock publication and PowerShell CLI filter forwarding.

Read when:

- dependency installation, peer resolution, test tooling, or npm scripts fail.

Do not read when:

- the task does not touch Node or npm.

Keywords: npm, install, peer, vitest, node, package

Priority: Medium for tooling changes.

Scope notes: Node package and script failures.

For unresolved engineering checks, see [pending index](../pending/INDEX.md).

## Test assertion errors

File: `test-errors.md`

- TEST014 covers native path fixtures and cross-platform verification.

Read when:

- a unit or integration test assertion fails because the expected value type or semantic representation is wrong;
- adding tests for serialized values such as dates, URLs, or JSON payloads.

Do not read when:

- the failure is a runtime implementation bug rather than an assertion contract issue.

Keywords: test, assertion, Vitest, matcher, serialized value, date

Priority: Medium for test authoring and validation.

Scope notes: Test expectations and type-aware assertions.

## Runtime and visual QA errors

File: `runtime-qa-errors.md`

Read when:

- a browser capture, computed style, route smoke, or Next development log exposes a reusable runtime or visual regression;
- a third-party UI package injects styles or a filesystem-backed route crosses a prerender boundary.

Do not read when:

- the issue is a one-off visual preference with no reusable failure mode.

Keywords: visual QA, toast, CSS injection, viewport, prerender, Cache Components, route smoke

Priority: High for visible runtime regressions.

Scope notes: Reusable browser and Next.js development failures found after implementation.

## Agent delegation, ownership, and scope errors

File: `agent-errors.md`

Read when:

- subagent creation, delegation, review coverage, or thread capacity fails;
- an agent confuses Radar Laboral's responsibility with external ChatGPT CV, personalized matching, or job applications.

Do not read when:

- the task has no delegated review or agent orchestration impact.

Keywords: subagent, delegation, thread limit, review coverage, partial, blocked, scope drift, CV, ChatGPT, responsibility, engineering, scope, implementation, tools

Priority: Medium for mandatory review workflows.

Scope notes: Engineering agent orchestration and honest review status. For search workflow or delivery, use the job-search index.

## External provider API errors

File: `api-errors.md`

Read when:

- a live connector returns HTTP success but payload validation or normalization drops records;
- provider schemas, timestamps, nested relations, attribution, or rate-limit behavior change.

Do not read when:

- the failure is only a local query, persistence, or UI problem.

Keywords: provider API, connector, payload, schema, JSON, normalization, attribution

Priority: High for live collection changes.

Scope notes: Reusable public-provider contract drift and safe adapter handling.

## Supabase persistence and database errors

File: `supabase-errors.md`

Read when:

- a Supabase migration, PostgreSQL constraint, persistence, deduplication, provenance, or concurrent manual write fails;
- `verify:supabase` reports a database error or a read/write mismatch.

Do not read when:

- the issue is only a public provider payload or HTTP contract failure.

Keywords: Supabase, PostgreSQL, persistence, deduplication, unique violation, concurrency, job_sources

Priority: High for database persistence and end-to-end validation.

Scope notes: Local Supabase schema, service-role persistence, idempotency, and database verification.
