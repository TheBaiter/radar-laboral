# Collection And Catalog Ingestion

Historical implementation reference only. The collect and scrape entry scripts were removed and the old HTTP route returns 410. Examples below describe retired behavior. The permanent mission in root AGENTS.md prohibits internal provider calls, scraping, collection and live Apify. Do not use this document as a job-search procedure or permission to extend the old runtime.

## Purpose

Read this document when changing connectors, collection scripts, batch validation, staging, or Supabase ingestion. Do not read it for a visual-only change or use it to plan CV handling, personal evaluation, or applications.

## Historical data-acquisition checkpoint (2026-11-19)

Historical work for that retired phase was the [data-first epic #35](https://github.com/TheBaiter/radar-laboral/issues/35): [#36](https://github.com/TheBaiter/radar-laboral/issues/36) establishes an observed real-source coverage baseline; [#37](https://github.com/TheBaiter/radar-laboral/issues/37) improves verified company-board registry and ATS coverage; [#38](https://github.com/TheBaiter/radar-laboral/issues/38) reuses the authorized static JobPosting parser if a source permits access.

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
| Retired manual CLI | `scripts/collect.ts` | Removed in 301a163; never restore. |
| Local manual HTTP runner | `src/lib/jobs/manual-runner.ts`, `src/app/api/collections/run/route.ts` | Legacy compatibility only; no new UI or HTTP search trigger. |
| Local file writes | `src/lib/jobs/local-store.ts` | Idempotent persistence of offers, source links, source-run receipts, saved markers, selections, and minimal external statuses. |
| UI projection | `src/lib/jobs/repository.ts` and Next.js | Show catalog metadata, provenance, original URLs, filters, and technical run history. |

## Retired internal collection

The old collect and scrape npm entry points were removed in 301a163; POST /api/collections/run returns 410. No executable discovery command is supported by Radar. Remaining runner, connector and provider code is historical compatibility pending safe retirement in #41. Use the canonical radar CLI for agent-selected inputs. Public source knowledge and actual external discovery belong to #37 and #36 respectively.

## Human-reviewed import boundary (2026-11-19)

For manually reviewed links supplied by a person or a separately authorized operator, use `src/lib/jobs/reviewed-import.ts` and `scripts/import-reviewed-offers.ts`, following `Agent/job-search/human-reviewed-offer-import.md`. This importer parses only a bounded, strict, git-ignored local JSON batch; it does **not** visit target websites, control a browser, or scrape employment portals. It reuses the same batch validator, canonical-URL dedupe and local persistence owner. Source=`manual-review` is not source-API verification. Keep counts separate from publicly fetched postings and do not claim that a submitted link is a live vacancy.

## Batch compatibility

Current modes are `collected` and `demo`. `agent-input` and `agent-processed` remain readable only for old files. Unknown private fields are discarded at the catalog boundary. The legacy importer validates catalog offers only and is not a prerequisite for direct collection or persistence.

A malformed versioned envelope must not fall back to the old jobs-only shape. A valid offer batch can persist without any AI or personal review.

## Retired static JobPosting acquisition

The old scrape:jobposting command no longer exists. A public JobPosting document may be useful to an external agent using authorized tools; Radar must not fetch it. Preserve original URL and actual observed dates, then use the normal offline import. Do not restore old employer scanning or provider routing.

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
