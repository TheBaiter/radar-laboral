# Environment Scripts And Quality

## Purpose

Route commands and verification evidence for scripts, environment behavior, tests, builds, and runtime validation.

## Standard checks

```text
npm run validate:privacy
npm run test:privacy
npm run validate:conventions
npm run lint
npm run typecheck
npm test
npm run test:coverage
npm run build
npm run demo:validate
```

## Staged privacy gate

The existing Husky pre-commit runs the dependency-free Node script `scripts/validate-privacy.mjs` before all other checks. It inspects indexed paths and staged changed blobs, not the current working tree, rejects recognizable private files and labeled personal fields, and exits nonzero on detection or Git inspection failure. It never prints private content. `scripts/validate-privacy.test.mjs` uses synthetic repositories inside ignored .privacy-test-* directories, removes them in finally blocks and verifies forced adds, tracked-path removal, staged-versus-unstaged content, public metadata/placeholders, local registry audit metadata, private filenames, the actual pre-commit command order, and fail-closed behavior. Run `npm run test:privacy` separately. Binary/free-text content classification is incomplete; manual staged-diff review remains required. Remote API/web commits do not execute local hooks. No additional dependency or runtime feature.

## Legacy collection commands

The collector commands below are retained for migration and regression coverage only. They are not the current Radar ingestion flow. The specialized agent must use the delegated ingestion tool and then import its versioned batch into Radar.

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

The current normal flow needs no database environment: an imported delegated-ingestion batch writes `data/local/catalog.json`, which is ignored by Git. The local store test and repository read prove the file-backed path. Supabase variables and `RADAR_DATA_MODE=supabase` remain only for the optional legacy verifier and must stay in the local environment.

The manual HTTP runner and catalog CLI are legacy compatibility paths. `RADAR_DATA_MODE=supabase` is only for the optional legacy compatibility path; explicit `RADAR_DATA_MODE=demo` keeps the UI on the labeled snapshot.

## Static JobPosting

Use npm run scrape:jobposting only for an HTTPS corporate page whose terms explicitly allow the request. Configure the exact hostname in RADAR_ALLOWED_JOB_HOSTS. The parser is static, allowlisted, bounded, and produces a catalog batch. It does not bypass access controls or call Apify.

## Debugging path

Trace delegated tool output -> Radar batch import -> storage-integrity counts -> local JSON persistence -> repository origin -> route render. Use structured events from src/lib/logging.ts.

