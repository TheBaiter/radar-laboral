# Collection And Catalog Ingestion

Historical implementation reference only. The collect and scrape entry scripts were removed and the old HTTP route returns 410. Examples below describe retired behavior. The permanent mission in root AGENTS.md prohibits internal provider calls, scraping, collection and live Apify. Do not use this document as a job-search procedure or permission to extend the old runtime.

## Purpose

Read this document when changing connectors, collection scripts, batch validation, staging, or Supabase ingestion. Do not read it for a visual-only change or use it to plan CV handling, personal evaluation, or applications.

## Historical data-acquisition checkpoint (2026-11-19)

Primary work for this phase is the [data-first epic #35](https://github.com/TheBaiter/radar-laboral/issues/35): [#36](https://github.com/TheBaiter/radar-laboral/issues/36) establishes an observed real-source coverage baseline; [#37](https://github.com/TheBaiter/radar-laboral/issues/37) improves verified company-board registry and ATS coverage; [#38](https://github.com/TheBaiter/radar-laboral/issues/38) reuses the authorized static JobPosting parser if a source permits access.

This checkpoint records the previous Radar-side collection phase. It remains useful as migration context and test history, but it does not override the current mandatory agent-to-tool boundary. Postulation/CV/Gmail workflows remain deliberately postponed.

## Ownership and scope

Owner: Radar Laboral for import, storage-integrity validation, deduplication, persistence, provenance, and display. The specialized agent owns external discovery and must delegate raw-result processing to a versioned ingestion tool/script. The product need is to receive a trustworthy catalog batch and show it under explicit user demand; Radar is not the external collector.

The repository does not read CVs, store private professional profiles, calculate personal scores, send applications, use Gmail or Drive, bridge to ChatGPT, schedule searches, or execute Apify Actors. The agent must not manually transform or fabricate catalog rows; it must use the delegated tool.

### Mandatory current flow

```text
specialized agent -> delegated ingestion tool/script -> versioned batch
  -> Radar import -> storage-integrity validation -> deduplication
  -> data/local/catalog.json -> repository/UI
```

The Radar UI and normal HTTP routes must not call external job providers. Existing collection code below is compatibility-only until a reviewed migration retires it.

| Stage | Owner | Contract |
| --- | --- | --- |
| External discovery | Specialized agent and permitted external tool | Obtain raw results only through permitted sources and report bounded technical provenance. |
| Ingestion processing | Dedicated versioned tool/script | Parse, format, map fields, create the catalog batch, and emit diagnostics. The agent must not do this manually. |
| Provider calls | `src/lib/connectors/` | Legacy compatibility only; do not add new Radar-side source behavior under the current boundary. |
| Public company ATS boards | `src/lib/connectors/ats.ts`, `Agent/development/public-ats-boards.md` | Legacy compatibility only; no UI-triggered calls. |
| Multi-provider collection | `src/lib/jobs/collection.ts` | Legacy compatibility only; not the normal Radar flow. |
| Search contract and runner | `src/lib/jobs/search-contract.ts`, `src/lib/jobs/collection-service.ts` | Legacy compatibility only; Radar must not select sources or start an external search. |
| Batch validation | `src/lib/jobs/batch.ts` | Validate versioned envelopes and catalog fields; never invent personal evaluation. |
| Manual CLI | `scripts/collect.ts` | Legacy compatibility only; do not extend as a Radar-side collector. |
| Local manual HTTP runner | `src/lib/jobs/manual-runner.ts`, `src/app/api/collections/run/route.ts` | Legacy compatibility only; no new UI or HTTP search trigger. |
| Local file writes | `src/lib/jobs/local-store.ts` | Idempotent persistence of offers, source links, source-run receipts, saved markers, selections, and minimal external statuses. |
| UI projection | `src/lib/jobs/repository.ts` and Next.js | Show catalog metadata, provenance, original URLs, filters, and technical run history. |

## Legacy internal collection (compatibility only)

Use an explicit query and limit:

```text
npm run collect -- --query "Backend .NET" --limit 25
```

This command is retained for migration and regression coverage. It is not the current product flow and must not be presented as the way Radar performs ingestion. The current flow is a specialized agent calling the delegated ingestion tool, followed by an explicit Radar batch import.

The versioned search contract keeps these concepts separate: `source` is the job site, `method` is API/feed, authorized scraping, or Apify, and `provider` is the executor. Current public connectors implement only `api`. LinkedIn is represented as unavailable until an authorized access path is verified. Apify is never added by the default factory and no Actor is run by this contract.

The old search contract remains readable only for compatibility and tests. Do not extend it with new providers, UI triggers, or agent processing shortcuts. Any future replacement must preserve an explicit batch contract and a tested import boundary.

The old settings screen and collection route are compatibility surfaces. They must not be expanded to start external searches under the current boundary. The catalog UI may filter already imported records locally.

With `--output`, the command writes a versioned catalog batch for replay or inspection. It is not a personal review hand-off and must not contain private context.

## Human-reviewed import boundary (2026-11-19)

For manually reviewed links supplied by a person or a separately authorized operator, use `src/lib/jobs/reviewed-import.ts` and `scripts/import-reviewed-offers.ts`, following `Agent/job-search/human-reviewed-offer-import.md`. This importer parses only a bounded, strict, git-ignored local JSON batch; it does **not** visit target websites, control a browser, or scrape employment portals. It reuses the same batch validator, canonical-URL dedupe and local persistence owner. Source=`manual-review` is not source-API verification. Keep counts separate from publicly fetched postings and do not claim that a submitted link is a live vacancy.

## Batch compatibility

Current modes are `collected` and `demo`. `agent-input` and `agent-processed` remain readable only for old files. Unknown private fields are discarded at the catalog boundary. The legacy importer validates catalog offers only and is not a prerequisite for direct collection or persistence.

A malformed versioned envelope must not fall back to the old jobs-only shape. A valid offer batch can persist without any AI or personal review.

## Static JobPosting

For a known corporate page whose terms allow automated access, set the exact hostname in private `.env.local` and run:

```text
npm run scrape:jobposting -- --url https://careers.example.com/jobs/example --output data/agent-staging/corporate.json
```

The parser is HTTPS-only, exact-host allowlisted, bounded, and does not follow redirects or bypass login, CAPTCHA, bot controls, robots, or terms. It emits a collected catalog batch. No Puppeteer or Apify is required.

For the explicit local-employer pass, use the curated registry and shared collector documented in `Agent/job-search/local-employer-discovery.md`. It scans only selected official pages, keeps one source-run per employer, and records a completed zero-result run when a page has no structured `JobPosting`; the Runs UI labels that technical state as `Sin vacantes publicas`. It is not enabled by generic all-source searches.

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
