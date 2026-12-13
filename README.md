# Radar Laboral

> **Radar Laboral is a tool for agents, not an agent.** It provides knowledge and a small offline CLI to store job offers that an external agent has investigated and explicitly selected. The frontend only presents the catalog.

**CLI quick start** (repository root, after `npm ci`). Run `npm run --silent radar` for the workflow and a synthetic JSON example to validate only. Use `npm run --silent radar -- help save` for one command or `npm run --silent radar -- schema` for all fields. No frontend server is required for the CLI.

## Permanent objective

Keep the project as small as possible: reusable job-search knowledge, deterministic local data tools, JSON storage and a simple catalog interface. The external agent (Codex, ChatGPT or any other authorized agent) owns the entire investigation and all decisions about relevance and what to save. Radar must work without a model provider, agent runtime or job-provider connection.

| External agent | Radar Laboral |
| --- | --- |
| Understand the user, reuse confirmed criteria, ask necessary questions | Provide concise instructions and interview guidance |
| Search the web, APIs or permitted tools, verify current offers and eligibility | Document useful portals, company careers sites, URLs, regions and access methods |
| Select what deserves to be saved | Validate, normalize technically, deduplicate and explicitly import selected data |
| Check research coverage and report limitations | Store local JSON, allow read-back and display results |

**Never add:** an internal job-search engine, provider API clients or scrapers, frontend search triggers, automatic collection/import, AI SDKs, embedded agents, orchestration engines, schedulers, applicant profiles, CV storage, Gmail/Drive integrations or application sending. Apify is a reference for external research only; no Actor execution or spending is authorized by this project. Local filtering of saved offers is allowed.

Read the complete README and [AGENTS.md](AGENTS.md) first, then the complete [Agent/README.md](Agent/README.md) and [Agent/INDEX.md](Agent/INDEX.md), which routes to separate [development](Agent/development/INDEX.md) and [job-search](Agent/job-search/INDEX.md) memory; AGENTS.md is the canonical scope and takes precedence over historical issues and examples. Before adding a feature, check whether it directly supports knowledge, explicit local import/read or catalog presentation. If not, leave it outside Radar.

## Required agent reading by task

In Codex, open this repository and invoke `$job-search-operator` for job-search operations or `$agent-context-foundation` for engineering. Check `/skills` and start a fresh session if necessary. The operational manual is the [Job Search Operator skill](.agents/skills/job-search-operator/SKILL.md). An agent operating the client reads that skill and the routed job-search documents, not the entire codebase. A development request instead uses the foundation skill and the development index.

Always read the complete README.md, AGENTS.md, Agent/README.md and Agent/INDEX.md. Then enter exactly one domain for the current action:

| Action | Read next | Skip |
| --- | --- | --- |
| Develop or fix the client, CLI, UI, storage or tests | [Development index](Agent/development/INDEX.md) and its relevant memory/docs | Job-search history, interviews and unrelated source knowledge |
| Search, verify, interview, list stored offers or research public sources | [Job-search index](Agent/job-search/INDEX.md) and its relevant memory/docs | Development history, implementation/design procedures and engineering checks |

The domain index specifies mandatory and conditional documents. Do not recursively read either tree. If the action changes (for example, a search uncovers a real CLI defect that needs a code fix), explicitly switch domains, reading only what that action needs. A specific shared contract may be consulted without opening the other memory. Do not create a second root instruction file. See the binding context selection rule in [AGENTS.md](AGENTS.md).

| Folder | Purpose |
| --- | --- |
| Agent/development/ | Engineering rules, architecture, QA, maintenance and engineering mistakes |
| Agent/job-search/ | Interview procedure, source discovery, search coverage, offline tools and operational mistakes |
| Agent/data/ | Public reusable source registries; read the relevant one for research |
| Agent/tools/ | Existing support scripts and pointers to the domain tool instructions |
| Agent/core/, Agent/error-memory/ | Compatibility pointers only; do not load or write as active memory |
| .agents/skills/ | Installed agent skills; use only applicable skills |
| scripts/, src/ | Executable tools and application code; read only affected files/contracts |
| usuario/ | Private user memory and interviews; created locally, ignored by Git; never read for development |
| data/local/, data/agent-staging/, data/agent-runs/ | Ignored private local catalog and operational artifacts; never commit |

## Private local user workspace

`usuario/` at the checkout root is a local, Git-ignored directory for the external agent, not part of the Radar runtime or shared Agent instructions. It is absent from a fresh clone and must not be committed, even as an empty placeholder. The agent may create it when an authorized personalized task needs it. One checkout and its local catalog belong to one user's working context; different people must use isolated checkouts/workspaces and catalogs. Never reuse another person's interview or search results.

- Shared Git: generic instructions, reusable anonymized engineering/search lessons, synthetic fixtures, public source URLs and objective source metadata, code and tests. No named user, personal career facts, actual interview answers, personal role/salary/location defaults, search history, private file paths, or personal results in tracked files, issue text or commit messages.
- Local only: `usuario/Entrevista-laboral.md` (confirmed current interview), `usuario/Pre-entrevista.md` (draft), `usuario/memoria.md` (optional private preferences/corrections), `usuario/historial/` (optional private revisions and search notes). Existing ignored `data/local/`, `data/agent-staging/` and `data/agent-runs/` hold the catalog, staging and run evidence. CVs may remain at an authorized external location or be supplied privately; do not copy CVs without a need. Never store credentials in Markdown.
- Before a personalized search, inspect the authorized current checkout's `usuario/` and read only relevant existing files. Recover confirmed interview criteria before asking questions; if missing, consult authorized context or interview. Create the minimal needed file, read it back, and reuse it next time. Existing authorized external interview files may be used or migrated locally without deleting originals. Do not read personal files for engineering or public-source research.
- Before any private write, confirm the destination is inside the ignored private directory (or an authorized external private directory), is not a symlink escape, and is not tracked. On a local Git checkout use `git check-ignore --no-index -- usuario/Entrevista-laboral.md` and `git ls-files -- usuario/`; the latter must return no paths. Before every commit inspect staged paths and diff, including new files and sensitive content; never force-add ignored data. If the check fails, stop the private write/commit and report the blocker. Git ignore is not encryption, access control, or a retroactive purge of Git history.
- Regional registries and role tags describe objective coverage and examples, never the active user's preferences. Do not infer a person's goals from public source metadata, previous example searches, or the checkout owner's identity. Personal search evidence stays local; only generalized prevention and verified public source facts may be shared.

### Commit privacy gate

The first Husky pre-commit gate is `npm run validate:privacy` (Node/Git only), followed by `npm run test:privacy`. The guard inspects all indexed paths and staged contents, rejects forced private files, recognized personal fields, selected credential assignments and private run metadata in Agent/data/, and fails closed if Git inspection fails. Do not disable hooks, use HUSKY=0 or --no-verify, or force-add personal files. No private values are printed. Content detection is heuristic, not a complete DLP system: review staged diffs for free-form personal details and renamed binary documents. Local hooks do not run on direct GitHub API/web commits or retroactively purge history. Remote writers must enforce the same privacy policy independently.

Run manually with `npm run validate:privacy` after staging and `npm run test:privacy` for synthetic Git integration tests. On a new checkout `npm ci` installs dependencies and runs the existing Husky prepare script; `npm run prepare` reinitializes hooks if needed. Public salary/location in job metadata is not personal preference data.

## How to use it with an external agent

1. Ask the agent in natural language for the jobs you want.
2. The agent reads the mandatory entry documents and [operator skill](.agents/skills/job-search-operator/SKILL.md), [interview guidance](Agent/job-search/search-profile-questionnaire.md), [search guide](Agent/job-search/source-discovery-rules.md), [source index](Agent/data/sources/INDEX.md) and [tool index](Agent/job-search/tools.md).
3. Recover the authorized prior interview Markdown and CV/confirmed context. Conduct a broad adaptive interview for new or incomplete criteria; a compact interview is allowed if the user prefers. Save and read back the private `usuario/Entrevista-laboral.md` in the ignored local workspace; reuse it on future searches without repeating unchanged questions. Keep incomplete drafts separate.
4. Define roles, country/province/city or remote eligibility, work conditions and flexible versus hard criteria. Choose actual relevant source/search URLs and discover additional sources on the internet. The agent researches independently, verifies fresh offers and decides which to save. Unknown dates, salaries and eligibility stay unknown.
5. Stage the selected JSON and execute `npm run --silent radar -- validate FILE` then `npm run --silent radar -- save FILE`. Read the per-row receipt; use `refresh` only for genuinely newer observations, and `get`/`list`/`stats` to inspect stored results.
6. Open Radar's frontend to see the results. Report actual blockers; a prepared JSON file is not proof of persistence. Retain verified reusable public source knowledge, not personal interview answers, in Agent/.

```text
External agent + its own research tools
  -> agent-selected offers / approved JSON input
  -> offline validation and explicit import
  -> data/local/catalog.json
  -> Next.js catalog UI
```

## Two ways to search

Before a new search, the lead asks once about individual or external subagent execution unless already selected. It reads the operator skill, authorized CV/interview, local stats and relevant offers, then public source knowledge. It starts with the confirmed local market and expands within authorized scope. In parallel mode, assign distinct source/region/role packages and separate staging files. Same-version local Windows writers passed the concurrency gate. See the operator skill for other environments.

Radar manages local data. The agent manages search and relevance. Use list and stats with exact tags and inclusive UTC dates. Date filters use actual first save by default or last verification with --date verified. Archived records are retained. No automatic deletion. See the [operator skill](.agents/skills/job-search-operator/SKILL.md) for examples.

## Source knowledge, not integrations

- [Source index](Agent/data/sources/INDEX.md): small generated pages, at most 25 records each, grouped by category. Read only relevant pages or query the CLI.
- [Canonical source registry](Agent/data/job-source-catalog.json): full original data, for maintenance only; no need to load it into an agent's context.
- [Local employers](Agent/data/local-employer-catalog.json): official employer references.
- [Source discovery rules](Agent/job-search/source-discovery-rules.md): fresh research, permitted access, verification and coverage.
- [Agent tools](Agent/job-search/tools.md): actual commands and limitations.

Query the public directory without a job catalog or server:

```bash
npm run --silent radar -- sources tags
npm run --silent radar -- sources --tag argentina --tag job-board
npm run --silent radar -- sources --kind employer --tag cordoba
npm run --silent radar -- sources --category portal --country Argentina --limit 15
npm run --silent radar -- sources --id source:remotive
```

Tags are exact and multiple tags use AND. Default 25, maximum 100 records, `--offset` and nextOffset for pagination. Source/candidate/employer/ats keys identify records; details preserve original access and verification metadata. Country describes the directory's coverage, not hiring eligibility. Update canonical data only with evidence, run `npm run sources:index` and `npm run sources:index -- --check`. Generated pages are not independently edited. The synchronization test detects missing, stale and orphaned pages.

The agent may use relevant official APIs or its own external tools if permitted. Reference examples: [Remotive API](https://remotive.com/remote-jobs/api), [Jobicy API](https://github.com/Jobicy/remote-jobs-api), [Remote OK FAQ](https://remoteok.com/faq), [Himalayas API](https://himalayas.app/docs/remote-jobs-api), [Get on Board API](https://www.getonbrd.com/user-manual/get-on-board-s-api), [Apify Store](https://apify.com/store). These are references, not authorization to automate a site or incur costs. Verify current access terms before use.

## Local startup and current import

```bash
npm ci
npm run dev
```

The current application uses Next.js, TypeScript, React, Tailwind and Zod. JSON is the only catalog storage; no database SDK, SQL migrations or Docker service is required. Missing catalogs open empty. A read error is visible and never replaced by examples. Only RADAR_DATA_MODE=demo activates fixtures and disables CLI catalog operations. Set RADAR_DATA_MODE=local (or omit it); demo is the only alternate mode. Remove obsolete remote configuration from your local environment when convenient; the application never contacts a remote database.

Use the same checkout and environment for the CLI and Next. Keep RADAR_DATA_MODE and RADAR_LOCAL_DATA_FILE in .env.local or .env across both processes, never in mode-specific files. Restart Next after changes. The optional path must be inside data/local/. The default is data/local/catalog.json.

The dashboard and /jobs show active offers by first save (first observation for older imports without a save date). New means active and first saved less than seven days ago. Verification never resets that date. /jobs?view=archive contains closed, expired and overdue offers. Bookmarks retain access. Manual imports are grouped by hostname. Open pages refresh from local file events, known lifecycle time boundaries and manual refresh without losing filters. No web lookup is involved.

The canonical local agent CLI accepts up to 500 selected offers and 4 MB of JSON per staged file:

```bash
npm run --silent radar -- help
npm run --silent radar -- schema
npm run --silent radar -- validate data/agent-staging/offers.json
npm run --silent radar -- save data/agent-staging/offers.json
npm run --silent radar -- list
npm run --silent radar -- stats
npm run --silent radar "--" list all --tag "Example" --date verified --from 2026-01-01
npm run --silent radar "--" stats --from 2026-01-01 --to 2026-01-31
```

Use the [operator skill](.agents/skills/job-search-operator/SKILL.md) for the exact schema, receipt, refresh, close and archive commands. Save rejects existing canonical URLs; a newer explicit refresh preserves IDs and known omitted fields. Actual first-save and supplied observation times remain distinct from publication time. Known expired/closed offers and offers needing revalidation after 30 days are omitted from ordinary active views, but retained locally. No automatic deletion or external verification. See test_case.md for local verification. Legacy importers are compatibility paths, not the normal workflow.

## Explicit old-offer cleanup

Preview before any deletion, with a strict UTC first-save cutoff (older than the supplied day):

```bash
npm run --silent radar -- cleanup preview 2026-12-01
npm run --silent radar -- cleanup apply 2026-12-01 TOKEN_FROM_PREVIEW
```

The date is illustrative. Preview never writes. Only non-active offers with a known first-save date qualify. Bookmarks, selection/status metadata and ambiguous identities are protected. Apply requires explicit user approval of the exact preview and its token, with a local backup made beforehand. It rechecks under lock, removes the offer and its source links, and keeps only local identity/date suppression records so the same URL or known alias cannot be accidentally imported again. No automatic purge, no subagent deletion. Recovery of full deleted content requires a pre-cleanup backup. Use only the same current CLI version on the same local catalog. The new cleanup and timed refresh require the local integration suite before operational use; see test_case.md.

Frontend access does not have to be restricted to loopback. The host/network choice is left to the user; this does not authorize publication of private files, remote catalog editing, deployment, or removal of existing mutation safeguards. The UI presents job advertisements; ignored interview/CV files remain outside the application.

## Active backlog

[ #41 - Client and technical QA ](https://github.com/TheBaiter/radar-laboral/issues/41), [ #36 - External live-search validation ](https://github.com/TheBaiter/radar-laboral/issues/36), and [ #37 - Public source knowledge ](https://github.com/TheBaiter/radar-laboral/issues/37) are the only active workstreams after the December 12 scope review. Closed internal acquisition and application tasks are historical. Do not reopen or duplicate them without an explicit scope change.

## Scope cleanup status

The old provider runners, Apify/Supabase SDKs, SQL migrations and obsolete execution scripts are retired from the tracked code under [#41](https://github.com/TheBaiter/radar-laboral/issues/41). Public source knowledge is unchanged. Existing local catalog schema, identifiers, provenance, bookmarks, selections, historical statuses and run records remain readable. No remote data was accessed or deleted. Final local runtime acceptance remains required; historical tests are not evidence for the new dependency graph.

## Quality and privacy

Work on `main`, following [AGENTS.md](AGENTS.md) and the [Agent Context Foundation](.agents/skills/agent-context-foundation/SKILL.md). No secondary branches or pull requests. GitHub Actions is not part of Radar or its normal test policy; a user-authorized bounded synthetic QA run on main is permitted, not scheduled collection or a replacement for local/real-host checks. Never commit credentials, private CVs, personal profile data or generated staging/catalog files. The existing local data paths remain ignored. No applications are submitted by Radar.

```bash
npm run validate:conventions
npm run lint
npm run typecheck
npm test
npm run test:coverage
npm run build
npm run demo:validate
npm run qa:visual # after build, requires Chrome, uses an isolated synthetic catalog
```

See [test_case.md](test_case.md) for actual verification evidence and the separate [development pending memory](Agent/development/error-memory/pending/INDEX.md) and [job-search pending memory](Agent/job-search/error-memory/pending/INDEX.md) for unresolved failures. Never claim a runtime fix from documentation alone.
