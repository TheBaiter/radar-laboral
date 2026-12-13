# AGENTS.md - Radar Laboral

## Permanent product mission (2026-12-12)

Radar Laboral is a passive, private, local, CLI-first toolkit for external agents. It is not an agent, job-search engine, or provider integration platform.

- The external agent interprets the request, asks necessary questions, uses its own authorized web/API tools, verifies evidence, and decides which offers to save. Radar never decides relevance or fetches offers.
- Radar supplies concise operational knowledge (source URLs, purpose, location, filters, access restrictions and interview guidance), deterministic offline validation/import/read tools, local JSON persistence and a frontend that displays the stored catalog.
- No network acquisition from Radar runtime, HTTP routes or CLI; no provider clients, scrapers, internal search runners, model SDKs, embedded agents, scheduler, workflow engine or automatic import of discovered offers. Local catalog filtering is allowed.
- Keep the smallest functional implementation. Reuse the existing batch, validation, deduplication and local-store owners; do not add a second store or unnecessary abstractions.
- The retired collectors, provider SDKs and SQL storage are outside the product. The only persisted catalog is local JSON. Preserve catalog data, source provenance and existing metadata. Historical issues or docs do not override this mission.
- Before proposing or implementing any feature, ask whether it directly helps an external agent find source knowledge, store explicitly approved offers, or display them. If not, do not build it. Changes to this boundary require explicit user direction.

This is the canonical product scope. README.md and Agent/README.md summarize it; the details in Agent/ are subordinate. Record recurrence of internal collection or automatic persistence in Agent/development/error-memory/pending/ and add a verified regression guard when implementation changes.

## External agent execution and catalog maintenance (standing rule)

The operator skill owns the detailed solo/parallel search and maintenance contract. Before each new search run, ask once for individual vs external subagent execution unless explicitly selected for that run; use suitable lightweight workers where available and authorized. The lead owns intake, scope, source allocation, relevance and final receipts. The CLI owns deterministic local data handling: validation, dedupe, storage, dates, status, lookup, counting, filtering and explicit authorized maintenance. Do not make the agent manually manipulate catalog JSON or add internal agent orchestration to Radar.

External workers can use the shared CLI only within their assigned scope and existing permissions. Use distinct ignored staging files. Same-version local Windows writers passed TC-CLI-PARALLEL. Follow the operator skill's concurrency gate elsewhere. Use list/stats for tag and date queries. No worker deletion, automatic or unapproved purge. Age is not closure. The lead may use cleanup preview and cleanup apply only after explicit approval of the exact preview, local backup, and verified local runtime tests. Keep identity suppression and protect bookmarks, selections, statuses and ambiguous rows. Do not use old writers that drop the suppression metadata. Frontend access is not required to be loopback-only; do not impose a network restriction merely because the storage is local. Keep private files outside UI and preserve existing write safeguards.

## Private local user workspace

`usuario/` at the checkout root is a local, Git-ignored directory for the external agent, not part of the Radar runtime or shared Agent instructions. It is absent from a fresh clone and must not be committed, even as an empty placeholder. The agent may create it when an authorized personalized task needs it. One checkout and its local catalog belong to one user's working context; different people must use isolated checkouts/workspaces and catalogs. Never reuse another person's interview or search results.

- Shared Git: generic instructions, reusable anonymized engineering/search lessons, synthetic fixtures, public source URLs and objective source metadata, code and tests. No named user, personal career facts, actual interview answers, personal role/salary/location defaults, search history, private file paths, or personal results in tracked files, issue text or commit messages.
- Local only: `usuario/Entrevista-laboral.md` (confirmed current interview), `usuario/Pre-entrevista.md` (draft), `usuario/memoria.md` (optional private preferences/corrections), `usuario/historial/` (optional private revisions and search notes). Existing ignored `data/local/`, `data/agent-staging/` and `data/agent-runs/` hold the catalog, staging and run evidence. CVs may remain at an authorized external location or be supplied privately; do not copy CVs without a need. Never store credentials in Markdown.
- Before a personalized search, inspect the authorized current checkout's `usuario/` and read only relevant existing files. Recover confirmed interview criteria before asking questions; if missing, consult authorized context or interview. Create the minimal needed file, read it back, and reuse it next time. Existing authorized external interview files may be used or migrated locally without deleting originals. Do not read personal files for engineering or public-source research.
- Before any private write, confirm the destination is inside the ignored private directory (or an authorized external private directory), is not a symlink escape, and is not tracked. On a local Git checkout use `git check-ignore --no-index -- usuario/Entrevista-laboral.md` and `git ls-files -- usuario/`; the latter must return no paths. Before every commit inspect staged paths and diff, including new files and sensitive content; never force-add ignored data. If the check fails, stop the private write/commit and report the blocker. Git ignore is not encryption, access control, or a retroactive purge of Git history.
- Regional registries and role tags describe objective coverage and examples, never the active user's preferences. Do not infer a person's goals from public source metadata, previous example searches, or the checkout owner's identity. Personal search evidence stays local; only generalized prevention and verified public source facts may be shared.

The first Husky pre-commit gate is `npm run validate:privacy` (Node/Git only), followed by `npm run test:privacy`. The guard inspects all indexed paths and staged contents, rejects forced private files, recognized personal fields, selected credential assignments and private run metadata in Agent/data/, and fails closed if Git inspection fails. Do not disable hooks, use HUSKY=0 or --no-verify, or force-add personal files. No private values are printed. Content detection is heuristic, not a complete DLP system: review staged diffs for free-form personal details and renamed binary documents. Local hooks do not run on direct GitHub API/web commits or retroactively purge history. Remote writers must enforce the same privacy policy independently.

## Mandatory context selection - read before acting

For any job-search, interview, catalog read/write or public source operation, read `.agents/skills/job-search-operator/SKILL.md` as the operator manual after the shared entry files. Its commands, schema and routing are authoritative for routine use. Do not read application source or package internals merely to run the CLI; consult `help` and `schema`. For development, use the existing foundation skill and `Agent/development/INDEX.md`; consult the operator skill only when changing its contract. No recursive project scan.

Choose the domain from the user's requested action, not from the agent's name or the fact that a repository is open. Do not recursively read Agent/ or both domain trees.

Always read these four complete shared entry files, in order: root README.md, AGENTS.md, Agent/README.md, Agent/INDEX.md. Then use this exclusive routing table:

| Requested task | Mandatory domain | Do not load for this task |
| --- | --- | --- |
| Add/fix/remove a feature, edit code, CLI, UI, storage, tests, dependencies, or project instructions | Agent/development/INDEX.md and its error index and pending/INDEX.md; relevant development documents and actual affected code | Agent/job-search/ history, interview files, broad source registries unless a specific contract or fixture is necessary |
| Find new jobs or reverify previous offers for a user | Agent/job-search/INDEX.md and its error index and pending/INDEX.md; interview, source-discovery, coverage, tool and import instructions; relevant source registry | Agent/development/ history, UI/design rules, engineering review or build/test inventory |
| Interview or update search preferences only | Agent/job-search/INDEX.md and its error index and pending/INDEX.md; interview guide and authorized private Markdown/CV context | Development tree, source research and imports unless requested |
| Discover or update public source URLs/knowledge (no code changes) | Agent/job-search/INDEX.md and its error index and pending/INDEX.md; source-discovery guide and relevant JSON registry | Development history, private interview, unrelated local-employer registry |
| List/read already stored catalog or filter historical offers without rechecking availability | Agent/job-search/INDEX.md and its error index and pending/INDEX.md; tools and applicable read/import contract | New interview, live source research, development history |
| Mixed work or an actual defect found during a search | Finish or checkpoint the current action; explicitly switch domain for the required action | Unrelated history from either domain |

The active domain's error index is `error-memory/errors/INDEX.md`; its pending index is `error-memory/pending/INDEX.md`. Read the index once and open only relevant pending files; every file and index row must link a real owning issue. Read the applicable routed documents in full, not every file in the selected folder. A direct cross-domain contract reference is allowed only if required by the current action; it does not authorize reading the other domain's entire index/history or accessing private user data. Ordinary search, interview, catalog reads and public source knowledge maintenance are operational work, not client development. They do not trigger engineering subagent review, Husky, lint, typecheck, unit/coverage/build tests, visual-design skills, or changes to test_case.md merely because they use an existing CLI or update public source knowledge. If actual code/contract changes are required, switch to development and apply its checks. If committing a tracked public registry update, the repository's existing Git hooks still apply; never bypass them. This does not require reading unrelated engineering context. Record only anonymized reusable operational errors in shared job-search memory and engineering errors in development memory. User-specific corrections and actual searches belong in ignored usuario/ or data/agent-runs/.

Use Agent/data/ only for relevant public source knowledge; Agent/tools/ contains existing scripts and compatibility routing, not a second instruction tree. Agent/core/ and Agent/error-memory/ are legacy pointers, not a third context. The .agents/skills/ directory contains host-discoverable skills, not user interview or project error history. Load only the skills applicable to the action. Do not create a competing CODEX.md or AGENT.md; AGENTS.md is the canonical entry.

## Read first - non-optional operating rules

These are mandatory instructions, not suggestions. Apply every rule relevant to the task, including routed documents and delegated work. A rule that is not applicable must not become an unnecessary step. Never silently skip a required step because a tool is inconvenient, because results were found, or because time/context is limited. Respect higher-priority instructions, explicit user scope, permissions, privacy and source access restrictions. If a required step is genuinely blocked, state the exact blocker, preserve all permitted work already completed, continue with safe independent steps, and mark the affected outcome PARTIAL or BLOCKED. Do not claim compliance without evidence.

For every live search or revalidation, follow the mandatory ordered search procedure in `Agent/job-search/source-discovery-rules.md` and the operator skill before discovery. Historical reads are distinct. Save/read back explicitly selected offers unless the user opts out; do not claim completion without evidence.

## Agent Context Foundation - standing bridge

For every task, apply the shared entry and domain selection above. For repository engineering, review, testing, documentation maintenance, delegation, resumed work or handoff, also apply this foundation bridge:

1. Read the complete root `README.md` and this `AGENTS.md`, then the complete `Agent/README.md` and `Agent/INDEX.md`. Read all applicable routed documents in full before the relevant stage or side effect; re-route if scope changes. Missing mandatory guidance blocks the affected action; do not substitute a previous chat summary.
2. Select `Agent/development/INDEX.md` for engineering or `Agent/job-search/INDEX.md` for job-search operations. Read that domain's error index and pending/INDEX.md; open only matching details. Do not load or write the other domain's memory unless the actual task switches. Cross-reference distinct failures instead of duplicating them.
3. Use the installed `agent-context-foundation` skill at `.agents/skills/agent-context-foundation/SKILL.md`, even when the user does not name it. The sole installed package is the root .agents/skills copy.
4. Route detailed context through `Agent/`; do not create a competing project instruction tree.
5. Classify first: planned implementation stays only in its owning issue. Record meaningful agent mistakes, user corrections and concrete missing required verification in the active domain's pending/ folder; reuse matching files and group related checks without losing criteria, with a verified real issue URL and one index row per file; reconcile current and relevant inherited entries against the permanent product mission before closeout, following `Agent/README.md` (Instruction and memory lifecycle). Verify the actual change; remove resolved/superseded notes with evidence, and retain genuine blockers only. Explicit memory audits may reconcile both domain queues separately. Re-read affected instructions before closeout.

This bridge is mandatory for this repository. If the skill cannot be loaded, follow this bridge as the minimum baseline and report the limitation; do not claim the skill was loaded.

## Responsibility gate

Before any implementation or issue, name the owner, purpose and out-of-scope check. Radar must not acquire, enrich, rank or interpret external offers; a dedicated tool prepares versioned batches. No CV/application/email/Drive integration, personal scoring, remote persistence, agent-to-localhost bridge, paid Actors, or autonomous tracking. Explicit selections/statuses remain compatibility-only. Work stays in #41/#36/#37; historical issues cannot authorize scope. Read the full responsibility table and preflight/closeout contract in `Agent/development/security-and-agent-roles.md` before implementation, or consult that specific cross-domain contract when an operational scope decision requires it. No destructive migration or user-data loss. Before closeout check affected diff, routes, JSON schema, UI text and tests for scope drift; legacy evaluation/application fields remain inert compatibility only. Do not claim a listing is a submitted application.

## Mandatory personalized search intake (2026-12-01)

Before a personalized job search, the external ChatGPT/Codex operator MUST read `Agent/job-search/search-profile-questionnaire.md` and reuse accessible confirmed criteria first. A short explicit search request confirms unchanged ready criteria; do not repeat the interview or regenerate its file. Resolve only material gaps and contradictions with the targeted adaptive interview and authorized question-design helper when supported. Always persist and read back the private interview Markdown after a new or materially updated interview (or when sufficient confirmed criteria exist but the file is missing). Recover its authorized location first on later sessions. Do not repeat unchanged ready interviews. Keep incomplete drafts distinct. Do not invent preferences or proceed with unresolved material scope conflicts. This is an external-agent procedure only; Radar runtime, catalog and Git never store private interview data.

## Delivery and operational scope

Before a fresh search, follow the operator skill and `Agent/job-search/agent-tool-boundary.md` (including its mandatory delivery/search-run gate). The default result is the verified app view with a concise chat receipt; list offers or generate PDF only on explicit request. Never infer shared host access. No new acquisition, scheduler or application workflow.

## First-read contract

- Read this file and `Agent/README.md` before any important task.
- Treat this file as the canonical repository contract.
- Use `Agent/INDEX.md` to route task-specific context; do not bulk-load `Agent/`.
- Read `Agent/ui-plan.md` for UI, UX, accessibility, responsive, copy, or visual QA work.
- Read `Agent/job-search/local-agent-workflow.md` only for a job-search workflow or when changing the specific local catalog hand-off/retention contract; do not load search context for unrelated engineering.
- Read the active domain's error index first when known errors or command failures are relevant.
- For a local-employer or nearby job search, consult `Agent/data/sources/INDEX.md` and `radar sources --kind employer` with relevant locality tags before discovery; update only when reusable public source knowledge changes. Do not load it for unrelated searches or engineering.
- Before every live job search or source expansion, read `Agent/job-search/source-discovery-rules.md` and `Agent/data/sources/INDEX.md`; choose relevant pages or use the bounded `radar sources` CLI. Do not load complete registry JSON or implementation code for routine search. Canonical JSON and legacy ATS data remain unchanged; edit their owning records only for verified public knowledge, regenerate views with `npm run sources:index`, and check with `npm run sources:index -- --check`. Preserve access statuses.
- Record only reusable errors at the end of meaningful work. Store root cause and fix, never raw logs or secrets.

## Agent context foundation

- The repository uses `$agent-context-foundation`, maintained by TheBaiter.
- The canonical install source is `TheBaiter/agent-context-foundation`.
- The repo-discoverable skill is `.agents/skills/agent-context-foundation/SKILL.md`; read it for repository maintenance and agent-context tasks.
- If the repo-discoverable copy is missing or stale, reinstall it from `TheBaiter/agent-context-foundation` before continuing and report the limitation if installation is blocked. Do not install redundant copies.
- Keep agent docs short, task-routed, English, and ASCII-only. Before editing instructions, apply Foundation's bounded growth review: reuse the owner, replace duplicates, compare affected default-read bytes and file count, justify necessary growth and safely review the host budget. Never drop mandatory rules for size.

## Required skills

Use Foundation for engineering, the operator skill for job-search operations, and the task-specific skills named in `Agent/development/architecture-and-intent.md` before relevant engineering actions. Required skills are not optional; if unavailable, report PARTIAL/BLOCKED and do not reconstruct their instructions. Subagents use existing session permissions and return concrete evidence.

## Project rules

- Keep Next.js App Router, strict TypeScript, React, and Tailwind.
- This project uses Next.js 16. Read the relevant guide in `node_modules/next/dist/docs/` before changing Next.js behavior.
- This is a private local tool, not a public production service. Do not add public deployment, marketing, analytics, billing, or hosted-service assumptions.
- Do not add accounts, login, sign-up, password recovery, user sessions, role management, authentication UI, CV storage, or identity/personal career profiles. Technical search criteria are allowed when they contain only catalog filters and source/method choices.
- Apify is reference-only. Never execute Actors or consume credits through Radar. Keep all credentials out of Git.
- Never commit `.env.local`, secrets, private resumes, personal data, API keys, service-role keys, or credentials.
- An explicit job-search request is the demand to execute the full authorized search, delegated ingestion and local persistence workflow, unless the user explicitly excludes saving. The agent must not wait for a redundant request to store the results. Radar Laboral imports the resulting batch, validates storage integrity, deduplicates, stores, and shows offers; it does not embed an external collector, a UI search trigger, an AI reviewer, CV workflow, application flow, cron, periodic polling, scheduled tasks, or GitHub Actions-based acquisition.
- Validate the delegated batch with Zod and deduplicate it before persistence. Field mapping, formatting, enrichment, and semantic normalization belong to the delegated tool.
- The delegated ingestion tool must isolate provider failures and respect rate limits and 429 responses; Radar records only bounded diagnostics from its imported batch.
- Use `apply_patch` for source and documentation edits. Keep changes small and traceable.

## Engineering design

Before designing or editing, read the applicable architecture and UI contracts. Reuse existing owners; no redundant abstractions, AI slop or regression. Preserve the established Tooltip, toast and structured logging contracts.

## Review gate

One or two read-only reviewers are required for code, behavior, architecture, data-flow and UI development; missing reviewer evidence is PARTIAL. Follow the review procedure in `Agent/development/architecture-and-intent.md`.

## Git and test gate

Work directly on main only; no secondary branches, PRs or force pushes. GitHub Actions is not normal testing policy; only explicit user authorization permits a bounded synthetic QA run on main, never collection or a substitute for local checks. Husky is required; never bypass hooks without explicit user authorization and a recorded reason. Privacy gates first. Read `Agent/development/env-scripts-quality.md` before engineering changes and verification. Preserve 100% configured coverage, test new behavior, and record actual evidence and unrun checks. Ordinary operational work does not require unrelated engineering tests; tracked changes still require existing hooks.

## Demo and data contract

- The local file catalog is the default; `RADAR_DATA_MODE=demo` explicitly forces the labeled demo snapshot.
- The canonical demo snapshot is `data/demo/jobs.json`.
- Use `npm run demo:validate` to validate the snapshot.
- Collection and scraping commands were retired. POST /api/collections/run returns 410.
- Use the canonical offline `npm run --silent radar -- save FILE` and `refresh FILE` for agent-selected batches. `validate`, `list`, `get`, `stats` and `close` are documented in the operator skill. The client rejects existing canonical URLs on save; refresh requires a newer observation and preserves known facts and identity. Keep original URL, first observation, actual first-save date, verification date and known expiry separate; do not re-date old records. Local active views exclude closed, expired and needs-review (30 days without new verification); retain archive and bookmarks. Full local validation remains required under #41.
- Use `npm run demo:ingest -- path/to/batch.json` only for demo-only import; it does not claim database persistence.
- Do not claim that real offers are stored unless the local catalog file was actually written and read back successfully.
- Keep data provenance visible in the UI and in runtime validation.
- Radar runtime does not implement `Revisa postulaciones para mi`, CV reading, personal scoring, Gmail/Drive access, application sending, or a bridge to ChatGPT. A request to find available job offers is handled by the external specialized agent under the mandatory fresh-search operation; do not reject or redirect this request merely because Radar does not search. Explicit selections and externally reported statuses remain compatibility-only.
- Never submit an application, contact an employer, or send an external message automatically. `saved`, `selected`, and `sent` remain distinct compatibility fields only; external application procedures are retired from active Radar documentation and belong outside this project.


## Verification

Run required tests by change type and record evidence in `test_case.md`; review actual diff and use `Agent/review-template.md`. No false PASS. Desktop QA is mandatory for visible changes at 1366x768; mobile remains blocked unless explicitly reopened. Read `Agent/development/env-scripts-quality.md` for exact gates before verification. The generated Next.js block below remains mandatory; detailed instructions are stage-required, not optional.


## Honest status

The interface starts empty without `data/local/catalog.json`. Demo requires explicit opt-in. Read failures must remain visible. Local persistence is active only after the file is written and read back successfully. Remote SQL storage and scheduled collection are retired, not optional product features. The demo snapshot is not a set of real offers. There is no public production deployment or account system in scope.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
