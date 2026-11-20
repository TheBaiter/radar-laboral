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

## Local catalog and optional Supabase compatibility

The normal flow needs no database environment: `npm run collect -- --query "Backend" --limit 25` writes `data/local/catalog.json`, which is ignored by Git. The local store test and the repository read prove the file-backed path. Supabase variables and `RADAR_DATA_MODE=supabase` remain only for the optional legacy verifier and must stay in the local environment.

The manual HTTP runner and catalog CLI write the ignored local JSON catalog without database credentials. `RADAR_DATA_MODE=supabase` is only for the optional legacy compatibility path; explicit `RADAR_DATA_MODE=demo` keeps the UI on the labeled snapshot.

## Static JobPosting

Use npm run scrape:jobposting only for an HTTPS corporate page whose terms explicitly allow the request. Configure the exact hostname in RADAR_ALLOWED_JOB_HOSTS. The parser is static, allowlisted, bounded, and produces a catalog batch. It does not bypass access controls or call Apify.

## Debugging path

Trace connector result -> CollectionResult counts -> local JSON persistence -> repository origin -> route render. Use structured events from src/lib/logging.ts.

