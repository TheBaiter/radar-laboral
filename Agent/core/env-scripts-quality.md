# Environment Scripts And Quality

## Purpose

Route commands and verification evidence for scripts, environment behavior, tests, builds, and runtime validation.

## Standard checks

```text
npm run validate:conventions
npm run lint
npm run typecheck
npm test
npm run test:coverage
npm run build
npm run demo:validate
```

## Collection commands

The collector is manual and supports technical query and limit parameters.

```text
npm run collect -- --query "Backend .NET" --limit 25
npm run collect -- --output data/agent-staging/run.json
```

The extended contract accepts comma-separated technical values before any provider call, for example:

```text
npm run collect -- --query "Backend .NET" --limit 25 --sources remotive,jobicy --methods api --source-mode selected-sources
```

The runner records the normalized criteria snapshot. It does not claim that keyword, location, or work-mode filters were applied when the selected connector does not support them.

```text
npm run legacy:ingest -- data/agent-staging/run.json
npm run demo:ingest -- data/agent-staging/run.json
```

The legacy importer is not the normal path and does not require or create evaluation, profile, CV, application, Gmail, or Drive data.

## Supabase

Set NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and RADAR_DATA_MODE=supabase only in the local environment. Run supabase db reset and npm run verify:supabase. The verification creates removable synthetic catalog records and proves cross-source deduplication plus the Next.js repository read.

The manual HTTP runner and CLI require both the admin credentials and `RADAR_DATA_MODE=supabase` before writing offers or source-run receipts. Demo mode must not write real catalog data even when stale credentials exist in the environment.

## Static JobPosting

Use npm run scrape:jobposting only for an HTTPS corporate page whose terms explicitly allow the request. Configure the exact hostname in RADAR_ALLOWED_JOB_HOSTS. The parser is static, allowlisted, bounded, and produces a catalog batch. It does not bypass access controls or call Apify.

## Debugging path

Trace connector result -> CollectionResult counts -> batch envelope -> persistence -> repository origin -> route render. Use structured events from src/lib/logging.ts.

