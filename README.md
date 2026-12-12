# Radar Laboral

> **Radar Laboral is a tool for agents, not an agent.** It provides knowledge and a small offline CLI to store job offers that an external agent has investigated and explicitly selected. The frontend only presents the catalog.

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
2. The agent reads the mandatory entry documents, [interview guidance](Agent/job-search/search-profile-questionnaire.md), [search guide](Agent/job-search/source-discovery-rules.md), [source registry](Agent/data/job-source-catalog.json) and [tool index](Agent/job-search/tools.md).
3. Recover the authorized prior interview Markdown and CV/confirmed context. Conduct a broad adaptive interview for new or incomplete criteria; a compact interview is allowed if the user prefers. Save and read back the private `usuario/Entrevista-laboral.md` in the ignored local workspace; reuse it on future searches without repeating unchanged questions. Keep incomplete drafts separate.
4. Define roles, country/province/city or remote eligibility, work conditions and flexible versus hard criteria. Choose actual relevant source/search URLs and discover additional sources on the internet. The agent researches independently, verifies fresh offers and decides which to save. Unknown dates, salaries and eligibility stay unknown.
5. Actually execute the supported local offline processing and import tools when running on the workstation. Verify the stored identities by reading the real catalog back.
6. Open Radar's frontend to see the results. Report actual blockers; a prepared JSON file is not proof of persistence. Retain verified reusable public source knowledge, not personal interview answers, in Agent/.

```text
External agent + its own research tools
  -> agent-selected offers / approved JSON input
  -> offline validation and explicit import
  -> data/local/catalog.json
  -> Next.js catalog UI
```

## Source knowledge, not integrations

- [Source registry](Agent/data/job-source-catalog.json): public source URLs, purpose, tags, profiles, access status and candidate leads.
- [Local employers](Agent/data/local-employer-catalog.json): official employer references.
- [Source discovery rules](Agent/job-search/source-discovery-rules.md): fresh research, permitted access, verification and coverage.
- [Agent tools](Agent/job-search/tools.md): actual commands and limitations.

The agent may use relevant official APIs or its own external tools if permitted. Reference examples: [Remotive API](https://remotive.com/remote-jobs/api), [Jobicy API](https://github.com/Jobicy/remote-jobs-api), [Remote OK FAQ](https://remoteok.com/faq), [Himalayas API](https://himalayas.app/docs/remote-jobs-api), [Get on Board API](https://www.getonbrd.com/user-manual/get-on-board-s-api), [Apify Store](https://apify.com/store). These are references, not authorization to automate a site or incur costs. Verify current access terms before use.

## Local startup and current import

```bash
npm ci
npm run dev
```

The current application uses Next.js, TypeScript, React, Tailwind and Zod. Local JSON is the default; no Supabase or Docker service is required. The initial demo projection is labeled and is not real search evidence.

For the existing minimal reviewed-reference format, place a JSON file in the ignored `data/agent-staging/` directory. It must contain `version: 1`, `kind: "human-reviewed-offers"`, `reviewedAt` and an `offers` array with title, company and public HTTPS URL (optional location, work mode, publication date and tags). See the [actual contract](Agent/job-search/human-reviewed-offer-import.md) for its limits.

```bash
npx tsx scripts/import-reviewed-offers.ts --file data/agent-staging/reviewed-offers.json
npx tsx scripts/import-reviewed-offers.ts --file data/agent-staging/reviewed-offers.json --persist
```

The first command previews; the second explicitly imports. The existing tool is offline, bounded to 50 references and 256 KB per file, does not independently verify availability and does not retain richer fields such as salary or description. Do not discard known information merely to fit it. Read `data/local/catalog.json` back after import. The canonical richer offline CLI and verified read-back remain pending #41. Do not invent commands or use demo writes as a fallback.

## Scope cleanup status

The target above is the approved direction, not a claim that all legacy code has already been removed. [Issue #41](https://github.com/TheBaiter/radar-laboral/issues/41) owns the cleanup of legacy collectors, search API/UI triggers, provider SDKs and optional remote storage compatibility. Do not use these obsolete acquisition paths for new investigations. Preserve existing user data, identifiers, provenance, bookmarks, and historical metadata; remove only after dependency audit and regression tests.

## Quality and privacy

Work on `main`, following [AGENTS.md](AGENTS.md) and the [Agent Context Foundation](.agents/skills/agent-context-foundation/SKILL.md). No branches, pull requests or GitHub Actions. Never commit credentials, private CVs, personal profile data or generated staging/catalog files. The existing local data paths remain ignored. No applications are submitted by Radar.

```bash
npm run validate:conventions
npm run lint
npm run typecheck
npm test
npm run test:coverage
npm run build
npm run demo:validate
```

See [test_case.md](test_case.md) for actual verification evidence and the separate [development pending memory](Agent/development/error-memory/PENDING.md) and [job-search pending memory](Agent/job-search/error-memory/PENDING.md) for unresolved failures. Never claim a runtime fix from documentation alone.
