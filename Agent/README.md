# Agent Operational Entry


## Non-negotiable product ownership check

Before routing any work, read the permanent product mission in root AGENTS.md and README.md. Radar is a passive CLI and knowledge toolkit, not an agent or search engine. The external agent owns discovery, verification, relevance decisions and explicit selection for import; local tools only process approved data. Never use or expand legacy acquisition paths. Radar Laboral only receives the resulting catalog batch, validates storage integrity, deduplicates, stores and displays job advertisements. Technical criteria may appear as batch provenance, but Radar must not initiate the external search. Explicit selections and minimal externally reported statuses are compatibility-only under the current catalog-only boundary. The user's CV, personal AI evaluation, Gmail/Drive connectors, and actual applications are handled outside this project. Reject out-of-scope implementation requests until the user explicitly changes the scope; do not infer new features from legacy schema/docs. Read the standing owner gate in `AGENTS.md` and its detailed responsibility table in `development/security-and-agent-roles.md` before implementation and preserve the historical decisions in issues #1 and #15.

This folder contains task-routed operational memory for agents working in Radar Laboral. All applicable rules are mandatory. For a job-search request, follow the read-first workflow in root `AGENTS.md`, the search manual in `job-search/source-discovery-rules.md` and the tool index in `job-search/tools.md`. Finding links is not the end of the task: decide which verified offers to save, process only those through offline tools, import and verify read-back, or preserve permitted evidence and report the actual blocker.

## Minimal reading rule

1. Read the complete repository root README.md and AGENTS.md.
2. Read this entire file.
3. Read the complete INDEX.md and choose exactly one of development/INDEX.md or job-search/INDEX.md for the current action. Read only that domain's error index and pending/INDEX.md once; open only relevant cases. Do not recursively scan either tree.
4. Read the complete documents routed for the concrete task. For a live personalized search, interview, source discovery, coverage, tools and import boundary are mandatory; recover authorized prior interview Markdown before questioning. A catalog-only read or public source audit does not trigger a personal interview. Engineering tasks do not load the search history or private context.
5. For job-search operations read `.agents/skills/job-search-operator/SKILL.md` and use its actual CLI help/schema. Read source code only when editing or diagnosing a concrete defect.
6. Update only the document whose meaning changed. Read matching task/stage rules before the affected action, re-route on scope changes, and report missing required guidance. Reuse existing owners and apply Foundation's growth review when editing instructions.

The Agent entry documents are mandatory on every task, not optional excerpts. Historical and unrelated modules remain task-routed; AGENTS.md is the canonical contract.

## Task checklist

- Classify the task and route matching documents from INDEX.md. For a search, recover the private interview first, interview only when needed, save/read back the Markdown, define geography and scope, choose source URLs, research externally and execute the available offline tools.
- The following engineering checklist items apply only when changing client code, UI, contracts, tests or development documentation; using an existing tool or updating verified public source knowledge does not trigger the engineering checklist (existing Git hooks still apply to any tracked commit). State the owner and user/system intent before adding code or UI.
- Confirm the mandatory agent -> delegated tool -> batch -> Radar import boundary before changing ingestion behavior.
- Check whether the capability already exists; reject repetitive or out-of-scope additions.
- Assign read-only reviewers for code, data-flow, architecture, and UI work.
- Create a review record using review-template.md.
- Run checks that match the change and update test_case.md.
- In either domain, add error memory only for reusable root causes, to the active domain. Keep ordinary search evidence in ignored run/staging files, not the development test inventory.

## Shared versus private memory

Agent/ is tracked, reusable knowledge for all users. Never put a person's name, actual interview, personal search conditions, CV, local user-specific path or results in it. The root AGENTS.md private workspace contract defines ignored `usuario/`, which is created only on the authorized local machine. Personalized searches recover `usuario/Entrevista-laboral.md` first; user-specific corrections go to `usuario/memoria.md` or ignored run evidence. Do not open that directory for development or public-source audits. Keep separate checkouts/catalogs for separate people. No runtime user accounts are implied.

The first Husky pre-commit checks are validate:privacy and test:privacy. Every tracked commit must pass the staged privacy gate; it never reads unstaged private user files. See root AGENTS.md and development/env-scripts-quality.md for scope and limitations. Do not confuse an ignored file with a file that cannot be force-added.

## Documentation rules

- Agent-facing documentation must be English and ASCII-only.
- Keep documents short and task-routed.
- Never store secrets, tokens, credentials, private resumes, or raw logs.

## Project snapshot

Radar Laboral is a private local CLI-first toolkit and Next.js catalog for explicitly agent-selected job offers. Its knowledge documents describe sources, URLs and workflows. Its offline tools validate, deduplicate and store JSON; the UI displays it. No internal search, provider APIs, scrapers, AI runtime or remote service is part of the target. Legacy acquisition and remote database code are retired; #41 tracks final local acceptance.

## Main routes

- /: catalog dashboard.
- /jobs: searchable offer explorer.
- /jobs/[id]: offer detail with source and original URL.
- /providers: active catalog counts by source.
- /runs: imported-batch and persistence history.
- /settings: local import guidance only. POST /api/collections/run returns 410.

## Data flow

external agent using its own authorized tools -> verify and select offers -> offline processing tool / approved versioned batch -> Radar import boundary -> storage-integrity validation -> deduplication -> ignored local JSON catalog -> read-back -> repository/API -> local catalog UI

Demo data is clearly labeled and is never evidence of real persistence. A saved review marker is not a selected offer, and a selected offer is not a sent application.

## Test contract

For development changes, Husky runs convention validation, lint, typecheck, unit tests, coverage, build, and demo validation at the configured hooks. Read test_case.md for current engineering evidence and gaps. Operational search uses actual command output, source evidence and catalog read-back instead of engineering checks.

## Error memory

Development and job-search errors have separate canonical folders. Use the selected domain's error index and pending/INDEX.md; do not mix memories. Record root cause and prevention, not raw logs.

## Instruction and memory lifecycle

- The root `AGENTS.md` is the canonical standing instruction for this repository. Do not create a competing `CODEX.md`; route detailed guidance through `Agent/README.md`, `Agent/INDEX.md`, and the owning domain document.
- Each domain's `error-memory/pending/` contains one concise Markdown file per unresolved cause/check and a short `INDEX.md` with file link, real owning issue URL and status. Open only relevant files. Legacy PENDING.md files are compatibility pointers, never write targets. Before work, compare relevant inherited entries against the current product mission, issue owner and evidence. At closeout review new entries and up to five relevant/oldest inherited entries if backlog exists; an explicit memory audit may reconcile both queues separately. Keep one concise entry per actionable check, with a verified issue link, owner, evidence, status, review date and next executable check. Reuse the owning issue; never invent one. If issue access or privacy-safe publication is blocked, preserve an authorized private note outside the formal queue and disclose the blocker. Do not append repeated blockers or harmless retries.
- After verification, promote reusable prevention to the relevant domain `error-memory/errors/<category>.md` case and keep a routing pointer in that domain's error index. Remove resolved files and matching index rows after preserving useful evidence; check file/index parity before delivery. Superseded product work is not pending: record the reason and historical anchor, without claiming a runtime fix. Planned implementation and ordinary backlog belong only in their existing issue (#41 client, #36 external search, #37 public sources), not in pending/. Keep only a concrete unresolved error or evidence gap. Merge related acceptance checks when they share one owner and execution context; retain distinct checklist items so none is silently marked verified. Keep genuine blocked verification pending with the exact blocker and owner. Put durable rules in `AGENTS.md` or the owning domain document.
- Use `test_case.md` for evidence, commands, reviewer disposition, and remaining gaps; do not use it as a substitute for the canonical rule owner.

## External operator boundary

Application workflows #28-#31 are historical and not active Radar instructions. Use the local catalog contract only; external actions require separate user authorization and tools. Never infer access to another host's local catalog.

