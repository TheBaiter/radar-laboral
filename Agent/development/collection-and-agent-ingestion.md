# Offline Catalog Ingestion

Read only when changing batch validation, staging, import, or local persistence. External discovery and selection belong to the external agent, not Radar. The [operator skill](../../.agents/skills/job-search-operator/SKILL.md) owns the active CLI and schema.

| Owner | Responsibility |
| --- | --- |
| scripts/radar.ts | help, schema, validate, save, refresh, list, get, stats, close, sources, approved cleanup |
| scripts/import-reviewed-offers.ts | bounded ignored staging reader and existing offline compatibility adapter |
| src/lib/jobs/radar-client.ts | explicit selection batch, duplicate guard, per-row receipt and read-back |
| src/lib/jobs/local-store.ts | existing atomic locked JSON store, identity, provenance and local metadata |
| src/lib/jobs/catalog-lifecycle.ts | publication/verification/save dates and catalog visibility |
| src/lib/jobs/catalog-cleanup.ts | approved preview/apply, protected metadata and suppression |

Keep the catalog schema and old JSON records readable, including source runs, links, saved IDs, selections, external status metadata and removed identities. No external fetch, automatic import, AI, application or SQL storage. Retain public source knowledge under Agent/data/ and the job-search domain. Never store private staging or catalog files in Git. Demo remains explicitly labeled and isolated.

Verify invalid input causes no write, approved save/refresh read-back, duplicate/identity guards, known values, concurrency, cleanup and visible local results. See test_case.md and #41. Prior acquisition architecture is [historical only](https://github.com/TheBaiter/radar-laboral/blob/eb71e988798a6f62f6f819a517c196cdcaa1d972/Agent/development/collection-and-agent-ingestion.md); source knowledge and historical evidence were not erased.
