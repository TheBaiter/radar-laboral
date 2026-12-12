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

Read [AGENTS.md](AGENTS.md) first; it is the canonical scope and takes precedence over historical issues and examples. Before adding a feature, check whether it directly supports knowledge, explicit local import/read or catalog presentation. If not, leave it outside Radar.

## How to use it with an external agent

1. Ask the agent in natural language for the jobs you want.
2. The agent reads [Agent/README.md](Agent/README.md), the [search guide](Agent/core/source-discovery-rules.md) and [source registry](Agent/data/job-source-catalog.json). Reuse [interview guidance](Agent/core/search-profile-questionnaire.md) if needed.
3. The agent researches independently using its own authorized tools, verifies fresh offers and decides which to save. Unselected or unverified leads do not become confirmed catalog entries. Unknown dates, salaries and eligibility stay unknown.
4. Use the existing supported offline import tool (see [tool index](Agent/tools/README.md)). Verify the stored identities by reading the real catalog back.
5. Open Radar's frontend to see the results. Report actual blockers; a prepared JSON file is not proof of persistence.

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
- [Source discovery rules](Agent/core/source-discovery-rules.md): fresh research, permitted access, verification and coverage.
- [Agent tools](Agent/tools/README.md): actual commands and limitations.

The agent may use relevant official APIs or its own external tools if permitted. Reference examples: [Remotive API](https://remotive.com/remote-jobs/api), [Jobicy API](https://github.com/Jobicy/remote-jobs-api), [Remote OK FAQ](https://remoteok.com/faq), [Himalayas API](https://himalayas.app/docs/remote-jobs-api), [Get on Board API](https://www.getonbrd.com/user-manual/get-on-board-s-api), [Apify Store](https://apify.com/store). These are references, not authorization to automate a site or incur costs. Verify current access terms before use.

## Local startup and current import

```bash
npm ci
npm run dev
```

The current application uses Next.js, TypeScript, React, Tailwind and Zod. Local JSON is the default; no Supabase or Docker service is required. The initial demo projection is labeled and is not real search evidence.

For the existing minimal reviewed-reference format, place a JSON file in the ignored `data/agent-staging/` directory. It must contain `version: 1`, `kind: "human-reviewed-offers"`, `reviewedAt` and an `offers` array with title, company and public HTTPS URL (optional location, work mode, publication date and tags). See the [actual contract](Agent/core/human-reviewed-offer-import.md) for its limits.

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

See [test_case.md](test_case.md) for actual verification evidence and [Agent/error-memory/PENDING.md](Agent/error-memory/PENDING.md) for unresolved failures. Never claim a runtime fix from documentation alone.
