# Collection And Catalog Ingestion

## Purpose

Read this document when changing connectors, collection scripts, batch validation, staging, or Supabase ingestion. Do not read it for a visual-only change or use it to plan CV handling, personal evaluation, or applications.

## Ownership and scope

Owner: Radar Laboral. The product need is to collect, validate, normalize, deduplicate, store, and show job offers under explicit manual demand.

The repository does not read CVs, store private professional profiles, calculate personal scores, send applications, use Gmail or Drive, bridge to ChatGPT, schedule searches, or execute Apify Actors.

| Stage | Owner | Contract |
| --- | --- | --- |
| Provider calls | `src/lib/connectors/` | Public API/feed or explicitly authorized HTML/JSON-LD; validate source data and isolate failures. |
| Multi-provider collection | `src/lib/jobs/collection.ts` | Run providers with bounded requests, normalize, and deduplicate. |
| Batch validation | `src/lib/jobs/batch.ts` | Validate versioned envelopes and catalog fields; never invent personal evaluation. |
| Manual CLI | `scripts/collect.ts` | Run on demand, optionally stage a catalog batch, and emit structured events. |
| Supabase writes | `src/lib/supabase/admin.ts` | Idempotent upserts of offers and all source links when configured. |
| UI projection | `src/lib/jobs/repository.ts` and Next.js | Show catalog metadata, provenance, original URLs, filters, and technical run history. |

## Manual collection

Use an explicit query and limit:

```text
npm run collect -- --query "Backend .NET" --limit 25
```

The command calls enabled public connectors with bounded requests. A source may fail without blocking the others. If no Supabase configuration is available, it reports that persistence was skipped and does not replace the demo snapshot.

With `--output`, the command writes a versioned catalog batch for replay or inspection. It is not a personal review hand-off and must not contain private context.

## Batch compatibility

Current modes are `collected` and `demo`. `agent-input` and `agent-processed` remain readable only for old files. Unknown private fields are discarded at the catalog boundary. The legacy importer validates catalog offers only and is not a prerequisite for direct collection or persistence.

A malformed versioned envelope must not fall back to the old jobs-only shape. A valid offer batch can persist without any AI or personal review.

## Static JobPosting

For a known corporate page whose terms allow automated access, set the exact hostname in private `.env.local` and run:

```text
npm run scrape:jobposting -- --url https://careers.example.com/jobs/example --output data/agent-staging/corporate.json
```

The parser is HTTPS-only, exact-host allowlisted, bounded, and does not follow redirects or bypass login, CAPTCHA, bot controls, robots, or terms. It emits a collected catalog batch. No Puppeteer or Apify is required.

## Demo and retention

`npm run demo:ingest` writes only `data/demo/jobs.json`. It does not claim database persistence. Keep source URLs, provider IDs, observed times, and normalized offer fields. Do not put secrets, CVs, or private data in a batch or in Git.

## Security and diagnostics

- Keep useful per-run counts: fetched, valid, unique, failures, reasons, origins, and timestamps.
- No cron, unattended polling, email sending, application form completion, or application-state tracking.
- Respect provider terms, rate limits, `429`, and `Retry-After`.
- Trace manually: provider -> schema -> normalize -> dedupe -> Supabase -> repository -> API/UI.
- Record reproducible evidence and current limitations in `test_case.md`.

## When not to read

Purely visual/UI changes unrelated to collection contracts should use the routed UI documents instead.
