# Radar Laboral

> Read `AGENTS.md` and `Agent/README.md` before changing this repository.

Radar Laboral is a private local catalog of job offers. A specialized agent discovers offers and delegates raw-result processing to a dedicated tool/script. Radar receives the resulting versioned batch, validates storage integrity, deduplicates, persists local JSON, and presents the catalog with source provenance and original URLs. Radar does not perform external search in its normal flow.

CVs, private professional profiles, personal scoring, Gmail, Drive, application sending, autonomous application workflows, embedded OpenAI/LLM SDKs, prompt pipelines, ChatGPT bridging, accounts, cron, GitHub Actions, and Apify live are outside this repository. ChatGPT/Codex may operate externally with authorized project/tool access; Radar only stores and displays the resulting catalog. `saved`, `selected`, and externally verified `sent` statuses remain distinct; a status is never evidence by itself.

## Agent-operated job search

Open the repository with an external agent such as Codex and ask, in your own words, for the kind of job you want to find. For example: "Find me remote software development jobs in Latin America using my CV." The agent reads `AGENTS.md` and follows the [job-search operating manual](Agent/core/source-discovery-rules.md). You do not need to specify individual websites, search commands or collection methods.

Each new search request triggers a fresh external investigation, not a replay of the existing catalog. The agent reuses authorized confirmed criteria, known source URLs and available tools, searches outside the registry when useful, expands queries and source coverage, and verifies current vacancies. It separates newly discovered offers from previous offers that have actually been reverified, and reports inaccessible or unverified results separately. The previous catalog is a comparison baseline, not evidence of current availability. An explicit request to list historical offers is a different operation.

The agent first inspects the [available tools](Agent/tools/README.md), uses permitted filtered result lists or APIs before opening individual details, checkpoints each source pass, delegates processing and imports the eligible results into the local catalog. A normal search request includes saving; no separate instruction is needed unless the user opts out. The agent verifies the actual stored identities by read-back and reports coverage, links, novelty, saved artifacts and pending records. An unsaved or unverified import is not a completed end-to-end search. If live discovery, staging or import is unavailable, preserve the permitted evidence and report the exact limitation. The manual is mandatory; the automated checkpoint/freshness/coverage safeguards and canonical import command remain follow-up work in [#41](https://github.com/TheBaiter/radar-laboral/issues/41).

## Implemented

- Next.js 16 App Router, strict TypeScript, React, and Tailwind CSS.
- Dashboard, explorer, offer detail, compatibility source metadata, imported-batch history, and catalog instructions.
- Demo snapshot in `data/demo/jobs.json`, clearly separated from the ignored local catalog in `data/local/catalog.json`.
- Zod batch contracts, storage-integrity validation, source provenance, URL/identity deduplication, and local persistence.
- Legacy connectors and parsers remain only for migration and regression compatibility; new source behavior belongs to the delegated ingestion tool.
- Explicit local-employer source memory and batch provenance; Radar does not initiate the source pass.
- Optional legacy Supabase migrations and a removable integration verifier; Docker and Supabase are not needed for the normal local flow.
- Apify adapter remains disabled and no Actor is executed.
- Agent Context Foundation is installed for repository discovery in `.agents/skills/agent-context-foundation/` and is mandatory for repository work. The older `Agent/skills/agent-context-foundation/` copy is retained as a compatibility mirror.

## Local start

```bash
npm ci
Copy-Item .env.example .env.local
npm run dev
```

The first start uses the labeled demo projection. After an explicit delegated-ingestion batch is imported, the real catalog is written to `data/local/catalog.json`; the whole `data/local/` directory is ignored by Git and stays on this workstation. No Docker, Supabase project, or `.env.local` credentials are required.

## External ingestion hand-off

The mandatory product flow is:

```text
specialized agent -> delegated ingestion tool/script -> versioned batch
  -> explicit Radar import -> local catalog -> catalog UI
```

The specialized agent owns source discovery and invokes the tool. The tool owns raw-data parsing, formatting, field mapping, and batch creation. The agent must not manually normalize or merge records. Radar only validates the batch contract and storage integrity, deduplicates, persists, and displays.

The repository still contains legacy collection and import commands for migration and regression coverage. They are not the current product flow, and no new provider behavior should be added to them. A bounded reviewed-reference importer is available for its specific compatible inputs; see below and the [tool index](Agent/tools/README.md). The single canonical import command for delegated batches, including verified read-back, remains a follow-up implementation item. Do not invent its command or use demo storage as a fallback.

## Demo

```bash
npm run demo:validate
npm run demo:ingest -- path/to/catalog-batch.json
```

Demo import writes only `data/demo/jobs.json`. It is not evidence of a live collection and must not be mixed with real data.

## Supabase local verification

```bash
supabase start
supabase db reset
npm run verify:supabase
```

The verifier creates two synthetic observations with one canonical URL, proves one jobs row plus two source links, reads the result through the Next.js repository, and removes only its own records. It does not create evaluations, profiles, applications, or external side effects.

## Static JSON-LD extraction

This parser is retained as legacy/tooling compatibility. Under the current boundary, the specialized agent invokes the approved ingestion tool and Radar only imports its batch. Do not expose this as a Radar UI or normal HTTP search capability.

For migration-only checks, use this only after checking that the exact corporate domain permits automated access:

```bash
npm run scrape:jobposting -- --url https://careers.example.com/jobs/backend --output data/agent-staging/company.json
```

Set `RADAR_ALLOWED_JOB_HOSTS` in the private environment. The parser is HTTPS-only, exact-host allowlisted, bounded, and does not follow redirects or bypass login, CAPTCHA, bot restrictions, robots, or terms. It does not use Puppeteer or Apify.

## Local employer websites

Aggregator results are not the only path. For an explicit Cruz del Eje pass, the specialized agent delegates inspection of the curated official pages in `src/lib/jobs/local-employer-sources.ts` to the approved tool. Radar receives and imports the resulting batch; it does not initiate this pass.

Legacy command for migration and regression checks only:

```bash
npx tsx scripts/collect.ts --sources local-web --methods authorized-scraping --source-mode selected-sources --locations "Cruz del Eje" --limit 25
```

To scan specific verified employers, add `--local-employers` with their comma-separated registry IDs, for example `mutual-22-de-septiembre,municipalidad-cruz-del-eje,ugo-delivery-cruz-del-eje,fincas-de-cruz-del-eje,roberto-alvarez-y-hijos`. The pass is manual, HTTPS-only, exact-host allowlisted, bounded, and uses no browser automation. A page without a structured posting produces a technical zero-result run, shown in Historial as `Sin vacantes publicas`; it is not turned into a fake offer. The full flow, source-verification rules, research-lead boundary and acceptance criteria are documented in `Agent/core/local-employer-discovery.md`.

## Quality checks

```bash
npm run validate:conventions
npm run lint
npm run typecheck
npm test
npm run test:coverage
npm run build
npm run demo:validate
```

See `test_case.md` for current evidence and limitations. Never commit `.env.local`, service-role keys, credentials, resumes, private data, or generated staging files.

## Sources

- [Remotive API](https://remotive.com/remote-jobs/api)
- [Jobicy API](https://github.com/Jobicy/remote-jobs-api)
- [Remote OK FAQ](https://remoteok.com/faq)
- [Himalayas API](https://himalayas.app/docs/remote-jobs-api)
- [Get on Board API](https://www.getonbrd.com/user-manual/get-on-board-s-api)

## Git and limitations

Work directly on `main`. Do not create branches, pull requests, or GitHub Actions. Real provider validation requires the local environment described in `test_case.md`; Supabase remains an optional compatibility path. The demo snapshot is not a set of real offers. No applications are sent automatically.

## Public company boards (Greenhouse, Lever, Ashby)

The existing Greenhouse, Lever, and Ashby support is legacy compatibility. Public GET endpoints are available for **known company boards**, not a worldwide company index, but Radar must not initiate these calls from `/settings`, the UI, or a normal HTTP route. The specialized agent must use the delegated ingestion tool and pass the resulting batch to Radar.

Accepted board references: `verified:gitlab`, `verified:asana`, `verified:caseware`, `verified:linear`, `verified:vercel`, `verified:notion`, `verified:ramp`, `verified:teamsnap`, `verified:anchorage`, `verified:binance`, `verified:includedhealth`, `greenhouse:board-slug`, `lever:site`, `lever-eu:site`, `ashby:job-board-name` (comma or newline separated in the UI). The `verified:` aliases resolve through the local bounded registry; inactive records are rejected. Use verified real slugs, not placeholders. Select corresponding sources when using explicit source selection; in all-enabled mode, a configured board is included automatically.

Legacy CLI example (migration/regression only):
```bash
npm run collect -- --sources greenhouse,lever,ashby --source-mode selected-sources --ats-boards greenhouse:company,lever:company,ashby:company --query Backend --limit 25
```
Each board is limited to the specified count; its API calls and failures are isolated. Results are stored in the same ignored local catalog file. For contract, limitations, privacy, source-specific mapping and mandatory local QA, read `Agent/core/public-ats-boards.md`. No LinkedIn scraping, Apify Actor or employer contact is performed.

## Legacy offer selection and external status reports (local-only)

The review bookmark (`Guardar`) and a persistent selection (`Seleccionar`) are retained as compatibility data only. They are not part of the current catalog-only product requirement and must not be expanded into an application workflow. Both are stored in `data/local/catalog.json`; demo markers are never selected offers.

An operator outside Radar can query the chosen job IDs and report a *verified external event* with the standalone CLI. The app does not interact with Gmail, CVs, Drive, external application forms or ChatGPT.

```bash
npm run selections:list -- --selection-state selected --limit 50 --json
npm run selections:set -- --id JOB_ID --selection-state selected --expected-version 0 --idempotency-key unique_operation_1234 --json
npm run external-status:get -- --id JOB_ID --json
npm run external-status:update -- --id JOB_ID --external-status sent_by_external_operator --channel email --evidence-source gmail --evidence-ref MSG_OPAQUE_ID --expected-version 0 --idempotency-key unique_status_1234 --json
```

Use real catalog IDs, verified evidence and fresh expected versions. Never claim delivery/read/acceptance from a sent report. Do not send emails while testing. The commands are intentionally **not** a bridge between the ChatGPT web session and localhost. For npm 11 Windows flag forwarding, use `npx tsx scripts/offer-cli.ts list --json` or `... status ...` directly.

The schema, privacy contract, error codes and QA requirements are documented in `Agent/core/selection-and-external-status-contract.md`. The selection/status slice is compatibility-only under the current boundary; the older Supabase verifier remains compatibility coverage. External operator procedures for #28-#31 are documented in `Agent/core/external-operator-boundary.md` and never become Radar runtime features.

## Operator-assisted import of manually reviewed offers

A human or separately authorized external operator may supply **short offer references** to Radar without creating a scraper for LinkedIn, Computrabajo, Bumeran or other restricted sources. This is an independent local import pathway, NOT an automated portal search. See `Agent/core/human-reviewed-offer-import.md` for the source and permission rules.

Put a JSON file with `version:1`, `kind:"human-reviewed-offers"`, `reviewedAt` and a nonempty array of `offers` in `data/agent-staging/`. Each offer requires an HTTPS URL, title and company; location, modality, date (if published) and short tags are optional. The importer rejects arbitrary fields, CV/email bodies and credentials, canonicalizes URLs and deduplicates with the existing batch helper.

```bash
# Preview (local only; zero network or DB reads/writes):
npx tsx scripts/import-reviewed-offers.ts --file data/agent-staging/reviewed-offers.json

# Persist the reviewed offers in the ignored local catalog file:
npx tsx scripts/import-reviewed-offers.ts --file data/agent-staging/reviewed-offers.json --persist
```

This path labels records `manual-review` and does **not** claim the system independently verified the vacancy's availability or original website. It does not automatically scrape, operate a browser, postulate or schedule anything. The operator still needs a legitimate access route and must review a site's usage terms. Manual review cannot be used to disguise prohibited automated extraction.

## General source URL memory

The reusable public source registry is [`Agent/data/job-source-catalog.json`](Agent/data/job-source-catalog.json), with its operating rules in [`Agent/core/source-discovery-rules.md`](Agent/core/source-discovery-rules.md). It stores public URLs, source status and technical access rules only. CVs, applications, messages, credentials and personal career data remain outside Radar Laboral and Git.
