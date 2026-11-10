# Collection And Catalog Ingestion

## When to read

Read this document when changing connectors, collection scripts, batch validation, staging, or Supabase ingestion. Do not read it for a visual-only change.

## Ownership and scope

Owner: Radar Laboral. The product need is to collect, validate, deduplicate, store, and show job offers under demand.

The repository does not read CVs, store private professional profiles, calculate personal scores, send applications, use Gmail or Drive, bridge to ChatGPT, schedule searches, or execute Apify Actors.

## Data path

| Stage | Owner | Contract |
| --- | --- | --- |
| Provider calls | src/lib/connectors | Public API or authorized HTML/JSON-LD; isolate failures and respect limits. |
| Validation | src/lib/connectors and src/lib/jobs | Zod, normalization, dates, URLs, provenance. |
| Deduplication | src/lib/jobs/normalize and src/lib/supabase/admin | Provider identity plus canonical URL; preserve source links. |
| Persistence | src/lib/supabase/admin | Direct manual collect when Supabase is configured. |
| Presentation | src/lib/jobs/repository and Next.js | Catalog metadata, source, original URL, filters, and technical run history. |

## Manual collection

Use an explicit query and limit:

~~~text
npm run collect -- --query "Backend .NET" --limit 25
~~~

The command never reads a saved profile. If no Supabase credentials are available, it reports that persistence was skipped. It does not replace the demo snapshot.

With --output, the command writes a versioned catalog batch for replay or inspection. It is not a personal review hand-off.

## Batch compatibility

Current modes are collected and demo. agent-input and agent-processed remain readable only for old files. Unknown private fields are discarded at the catalog boundary. The legacy importer is optional compatibility code and validates offers without requiring evaluation.

A malformed versioned envelope must not fall back to the old jobs-only shape. A valid offer batch can persist without any AI or personal review.

## Static JobPosting

For a known corporate page whose terms allow automated access, set the exact hostname in RADAR_ALLOWED_JOB_HOSTS and run:

~~~text
npm run scrape:jobposting -- --url https://careers.example.com/jobs/example --output data/agent-staging/corporate.json
~~~

The parser is HTTPS-only, exact-host allowlisted, bounded, and does not follow redirects or bypass login, CAPTCHA, bot controls, or terms. It emits a collected catalog batch. No Puppeteer or Apify is required.

## Demo and retention

npm run demo:ingest writes only data/demo/jobs.json. It does not claim database persistence. Keep source URLs, provider IDs, observed times, and normalized offer fields. Do not put secrets, CVs, or private data in a batch or in Git.

## Debugging

Trace provider response -> collection counts -> batch -> persistence -> repository origin -> route render. Use structured logging and record reproducible evidence in test_case.md.

