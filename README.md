# Radar Laboral

> Read `AGENTS.md` and `Agent/README.md` before changing this repository.

Radar Laboral is a private local catalog of job offers. Its responsibility includes technical search criteria, explicit manual collection, validation, normalization, deduplication, Supabase persistence, offer selection data, and Next.js presentation with source provenance and original URLs.

CVs, private professional profiles, personal scoring, Gmail, Drive, application sending, autonomous application workflows, ChatGPT bridging, accounts, cron, GitHub Actions, and Apify live are outside this repository. `saved`, `selected`, and externally verified `sent` statuses remain distinct; a status is never evidence by itself.

## Implemented

- Next.js 16 App Router, strict TypeScript, React, and Tailwind CSS.
- Dashboard, explorer, offer detail, connector status, technical run history, and collection instructions.
- Demo snapshot in `data/demo/jobs.json`, clearly separated from Supabase data.
- Zod contracts, normalized provider data, source provenance, URL/identity deduplication, and isolated provider failures.
- Manual connectors for Remotive, Jobicy, Remote OK, Himalayas, and Get on Board.
- Static JSON-LD JobPosting parser for an explicitly authorized HTTPS corporate page.
- Local Supabase migrations and a removable integration verifier.
- Apify adapter remains disabled and no Actor is executed.
- The versioned search contract is shared by the manual CLI and the local UI runner; LinkedIn remains unavailable until an authorized access path is verified.

## Local start

```bash
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Without Supabase configuration, the UI uses the labeled demo projection. For real local persistence, configure `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `RADAR_DATA_MODE=supabase` only in `.env.local`.

## Manual collection

The normal flow is explicit and on demand:

```bash
npm run collect -- --query "Backend .NET" --limit 25
```

The command calls the configured public connectors, validates and deduplicates offers, and persists directly to Supabase only when admin credentials and `RADAR_DATA_MODE=supabase` are both configured. It records technical source-run history. A connector failure is isolated and reported.

The `/settings` page stores only technical criteria in this browser. `Guardar configuración` does not collect; `Buscar ofertas` sends the last saved criteria to the local route. The route reuses the same planner, rejects cross-origin requests, and reports unavailable persistence, duplicate runs, blocked filters, and partial execution without claiming demo data is real.

The same technical contract accepts source and method selection without changing the legacy flags:

```bash
npm run collect -- --query "Backend .NET" --limit 25 --sources remotive,jobicy --methods api --source-mode selected-sources
```

`source` means the job site, `method` means API/feed, authorized scraping, or Apify, and `provider` means the executor. Unsupported filters are recorded as not applied; unavailable sources and blocked methods are reported without executing them.

To stage a catalog batch without claiming persistence:

```bash
npm run collect -- --query "Backend" --limit 25 --output data/agent-staging/backend.json
```

The legacy compatibility importer is not part of the normal product flow:

```bash
npm run legacy:ingest -- data/agent-staging/backend.json
```

It validates offer fields only. It does not read a CV, calculate a personal score, or create application data.

## Demo

```bash
npm run demo:validate
npm run demo:ingest -- path/to/catalog-batch.json
```

Demo import writes only `data/demo/jobs.json`. It is not evidence of Supabase persistence and must not be mixed with real data.

## Supabase local verification

```bash
supabase start
supabase db reset
npm run verify:supabase
```

The verifier creates two synthetic observations with one canonical URL, proves one jobs row plus two source links, reads the result through the Next.js repository, and removes only its own records. It does not create evaluations, profiles, applications, or external side effects.

## Static JSON-LD extraction

Use this only after checking that the exact corporate domain permits automated access:

```bash
npm run scrape:jobposting -- --url https://careers.example.com/jobs/backend --output data/agent-staging/company.json
```

Set `RADAR_ALLOWED_JOB_HOSTS` in the private environment. The parser is HTTPS-only, exact-host allowlisted, bounded, and does not follow redirects or bypass login, CAPTCHA, bot restrictions, robots, or terms. It does not use Puppeteer or Apify.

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

Work directly on `main`. Do not create branches, pull requests, or GitHub Actions. Supabase and real provider validation require the local environment described in `test_case.md`. The demo snapshot is not a set of real offers. No applications are sent automatically.

## Public company boards (Greenhouse, Lever, Ashby)

Public GET endpoints are available for **known company boards**, not a worldwide company index. Add board references in `/settings` and click `Guardar configuración`; this action does not fetch anything. `Buscar ofertas` uses the existing local collection endpoint and Supabase persistence boundary.

Accepted board references: `verified:gitlab`, `verified:asana`, `verified:caseware`, `verified:linear`, `greenhouse:board-slug`, `lever:site`, `lever-eu:site`, `ashby:job-board-name` (comma or newline separated in the UI). The `verified:` aliases resolve through the local bounded registry; inactive records are rejected. Use verified real slugs, not placeholders. Select corresponding sources when using explicit source selection; in all-enabled mode, a configured board is included automatically.

CLI example:
```bash
npm run collect -- --sources greenhouse,lever,ashby --source-mode selected-sources --ats-boards greenhouse:company,lever:company,ashby:company --query Backend --limit 25
```
Each board is limited to the specified count; its API calls and failures are isolated. For contract, limitations, privacy, source-specific mapping and mandatory local QA, read `Agent/core/public-ats-boards.md`. No LinkedIn scraping, Apify Actor or employer contact is performed.

## Explicit offer selection and external status reports (local-only)

The review bookmark (`Guardar`) and a persistent selection (`Seleccionar`) are separate catalog actions. The selection button and `/jobs?view=selected` require `RADAR_DATA_MODE=supabase`, configured server-only Supabase credentials, and migration `0006_offer_selection_external_status.sql`. Demo/local saved markers are never selected offers.

An operator outside Radar can query the chosen job IDs and report a *verified external event* with the standalone CLI. The app does not interact with Gmail, CVs, Drive, external application forms or ChatGPT.

```bash
npm run selections:list -- --selection-state selected --limit 50 --json
npm run selections:set -- --id JOB_UUID --selection-state selected --expected-version 0 --idempotency-key unique_operation_1234 --json
npm run external-status:get -- --id JOB_UUID --json
npm run external-status:update -- --id JOB_UUID --external-status sent_by_external_operator --channel email --evidence-source gmail --evidence-ref MSG_OPAQUE_ID --expected-version 0 --idempotency-key unique_status_1234 --json
```

Use real `jobs.id` UUIDs, real verified evidence and fresh expected versions. Never claim delivery/read/acceptance from a sent report. Do not send emails while testing. The commands are intentionally **not** a bridge between the ChatGPT web session and localhost. For npm 11 Windows flag forwarding, use `npx tsx scripts/offer-cli.ts list --json` or `... status ...` directly.

The schema, privacy contract, error codes and QA requirements are documented in `Agent/core/selection-and-external-status-contract.md`. The selection/status slice was validated against an isolated local Supabase stack and the evidence is recorded in `test_case.md`; future changes still require their own checks. External operator procedures for #28-#31 are documented in `Agent/core/external-operator-boundary.md` and never become Radar runtime features.

## Operator-assisted import of manually reviewed offers

A human or separately authorized external operator may supply **short offer references** to Radar without creating a scraper for LinkedIn, Computrabajo, Bumeran or other restricted sources. This is an independent local import pathway, NOT an automated portal search. See `Agent/core/human-reviewed-offer-import.md` for the source and permission rules.

Put a JSON file with `version:1`, `kind:"human-reviewed-offers"`, `reviewedAt` and a nonempty array of `offers` in `data/agent-staging/`. Each offer requires an HTTPS URL, title and company; location, modality, date (if published) and short tags are optional. The importer rejects arbitrary fields, CV/email bodies and credentials, canonicalizes URLs and deduplicates with the existing batch helper.

```bash
# Preview (local only; zero network or DB reads/writes):
npx tsx scripts/import-reviewed-offers.ts --file data/agent-staging/reviewed-offers.json

# Explicit Supabase persistence after user review and real server credentials:
npx tsx scripts/import-reviewed-offers.ts --file data/agent-staging/reviewed-offers.json --persist
```

This path labels records `manual-review` and does **not** claim the system independently verified the vacancy's availability or original website. It does not automatically scrape, operate a browser, postulate or schedule anything. The operator still needs a legitimate access route and must review a site's usage terms. Manual review cannot be used to disguise prohibited automated extraction.
