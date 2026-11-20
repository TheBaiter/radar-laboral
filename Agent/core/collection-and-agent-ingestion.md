# Collection And Catalog Ingestion

## Purpose

Read this document when changing connectors, collection scripts, batch validation, staging, or Supabase ingestion. Do not read it for a visual-only change or use it to plan CV handling, personal evaluation, or applications.

## Current data-acquisition checkpoint (2026-11-19)

Primary work for this phase is the [data-first epic #35](https://github.com/TheBaiter/radar-laboral/issues/35): [#36](https://github.com/TheBaiter/radar-laboral/issues/36) establishes an observed real-source coverage baseline; [#37](https://github.com/TheBaiter/radar-laboral/issues/37) improves verified company-board registry and ATS coverage; [#38](https://github.com/TheBaiter/radar-laboral/issues/38) reuses the authorized static JobPosting parser if a source permits access.

Measure live outcomes before introducing more layers. Distinguish no postings, partial/blocked filters, unavailable provider, duplicate results, demo-only data, and a failed local-file write. Existing Greenhouse/Lever/Ashby connectors require configured real company boards and are not global employer search APIs. Postulation/CV/Gmail workflows are deliberately postponed, not an input to the collection engine.

## Ownership and scope

Owner: Radar Laboral. The product need is to collect, validate, normalize, deduplicate, store, and show job offers under explicit manual demand.

The repository does not read CVs, store private professional profiles, calculate personal scores, send applications, use Gmail or Drive, bridge to ChatGPT, schedule searches, or execute Apify Actors.

| Stage | Owner | Contract |
| --- | --- | --- |
| Provider calls | `src/lib/connectors/` | Public API/feed or explicitly authorized HTML/JSON-LD; validate source data and isolate failures. |
| Public company ATS boards | `src/lib/connectors/ats.ts`, `Agent/core/public-ats-boards.md` | Configured Greenhouse, Lever and Ashby public company boards only; validated slugs, fixed HTTPS hosts, bounded JSON and per-board isolation. |
| Multi-provider collection | `src/lib/jobs/collection.ts` | Run providers with bounded requests, normalize, and deduplicate. |
| Search contract and runner | `src/lib/jobs/search-contract.ts`, `src/lib/jobs/collection-service.ts` | Validate technical criteria, select enabled sources/methods, report blocked choices, and call the same collector for UI/CLI. |
| Batch validation | `src/lib/jobs/batch.ts` | Validate versioned envelopes and catalog fields; never invent personal evaluation. |
| Manual CLI | `scripts/collect.ts` | Run on demand, optionally stage a catalog batch, and emit structured events. |
| Local manual HTTP runner | `src/lib/jobs/manual-runner.ts`, `src/app/api/collections/run/route.ts` | Accept one explicit technical criteria payload, reuse the shared planner, and persist to the ignored local catalog. |
| Local file writes | `src/lib/jobs/local-store.ts` | Idempotent persistence of offers, source links, source-run receipts, saved markers, selections, and minimal external statuses. |
| UI projection | `src/lib/jobs/repository.ts` and Next.js | Show catalog metadata, provenance, original URLs, filters, and technical run history. |

## Manual collection

Use an explicit query and limit:

```text
npm run collect -- --query "Backend .NET" --limit 25
```

The command calls enabled public connectors with bounded requests. A source may fail without blocking the others. It writes the validated catalog and technical history to `data/local/catalog.json`; no Docker or Supabase configuration is needed.

The versioned search contract keeps these concepts separate: `source` is the job site, `method` is API/feed, authorized scraping, or Apify, and `provider` is the executor. Current public connectors implement only `api`. LinkedIn is represented as unavailable until an authorized access path is verified. Apify is never added by the default factory and no Actor is run by this contract.

The same contract is consumable by the CLI and local server handler. `--query` and `--limit` remain compatible; source, method, location, work mode, keyword, and source-mode values are validated before any provider call. Connector metadata now distinguishes `exact` from `partial` filter semantics. A selected source with a missing or partial keyword/location/work-mode implementation is blocked before provider or local-file side effects. `all-enabled` may skip those sources and run only exact-capable connectors, with `state=partial` and the skipped source recorded in diagnostics. Remote-only feeds can satisfy `workModes=[Remoto]` as an exact invariant; Jobicy and Himalayas keyword/location searches remain partial provider semantics and are not presented as exact matches.

The local settings screen stores only technical criteria in browser local storage. `Guardar configuración` does not collect; `Buscar ofertas` sends the last saved criteria to the local route. The route rejects cross-origin requests, validates the raw payload once, and returns an explicit unavailable/duplicate/blocked/completed status. The in-memory duplicate key protects concurrent requests in one server process and canonicalizes list ordering; it is not a distributed lock. The UI reads the local file after a successful collection.

With `--output`, the command writes a versioned catalog batch for replay or inspection. It is not a personal review hand-off and must not contain private context.

## Human-reviewed import boundary (2026-11-19)

For manually reviewed links supplied by a person or a separately authorized operator, use `src/lib/jobs/reviewed-import.ts` and `scripts/import-reviewed-offers.ts`, following `Agent/core/human-reviewed-offer-import.md`. This importer parses only a bounded, strict, git-ignored local JSON batch; it does **not** visit target websites, control a browser, or scrape employment portals. It reuses the same batch validator, canonical-URL dedupe and local persistence owner. Source=`manual-review` is not source-API verification. Keep counts separate from publicly fetched postings and do not claim that a submitted link is a live vacancy.

## Batch compatibility

Current modes are `collected` and `demo`. `agent-input` and `agent-processed` remain readable only for old files. Unknown private fields are discarded at the catalog boundary. The legacy importer validates catalog offers only and is not a prerequisite for direct collection or persistence.

A malformed versioned envelope must not fall back to the old jobs-only shape. A valid offer batch can persist without any AI or personal review.

## Static JobPosting

For a known corporate page whose terms allow automated access, set the exact hostname in private `.env.local` and run:

```text
npm run scrape:jobposting -- --url https://careers.example.com/jobs/example --output data/agent-staging/corporate.json
```

The parser is HTTPS-only, exact-host allowlisted, bounded, and does not follow redirects or bypass login, CAPTCHA, bot controls, robots, or terms. It emits a collected catalog batch. No Puppeteer or Apify is required.

For the explicit local-employer pass, use the curated registry and shared collector documented in `Agent/core/local-employer-discovery.md`. It scans only selected official pages, keeps one source-run per employer, and records a completed zero-result run when a page has no structured `JobPosting`; the Runs UI labels that technical state as `Sin vacantes publicas`. It is not enabled by generic all-source searches.

## Demo and retention

`npm run demo:ingest` writes only `data/demo/jobs.json`. It does not claim database persistence. Keep source URLs, provider IDs, observed times, and normalized offer fields. Do not put secrets, CVs, or private data in a batch or in Git.

## Security and diagnostics

- Keep useful per-run counts: fetched, valid, unique, failures, reasons, origins, and timestamps.
- No cron, unattended polling, email sending, application form completion, or autonomous application workflow. A later external status report may be stored as catalog metadata, but it is not a send action.
- Respect provider terms, rate limits, `429`, and `Retry-After`.
- Trace manually: provider -> schema -> normalize -> dedupe -> local JSON -> repository -> API/UI.
- Record reproducible evidence and current limitations in `test_case.md`.

## When not to read

Purely visual/UI changes unrelated to collection contracts should use the routed UI documents instead.
