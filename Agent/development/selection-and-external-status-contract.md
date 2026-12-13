# Local Selection And Status Metadata

Read only when maintaining existing local markers or catalog metadata. These are not an application workflow. The current catalog format retains all previous JSON records and stable IDs, including historical UUIDs and source IDs.

- Bookmark/review marker: savedJobIds. Existing selection: selections (selected/cleared, version, idempotency key, timestamps). External status projection: externalStatuses (bounded opaque evidence, version and status). These fields are distinct. Never infer that a bookmark or selection is a submitted application.
- src/lib/jobs/offer-contract.ts validates bounded inputs, cursor and safe errors. src/lib/jobs/offer-repository.ts uses readLocalCatalog/updateLocalCatalog only. Local write versions and idempotency checks run inside the existing catalog lock. No external service or SQL path.
- The existing /api/offer-selections and /api/saved-jobs routes retain their safeguards. Demo is not a real catalog. Existing offline scripts/offer-cli.ts reads/writes explicit local metadata; do not expand it into external application tracking. Use the actual command help/source for maintenance only; normal job search uses radar CLI.
- Preserve IDs, source links, marker states, historical metadata, and cleanup protection. Never erase them just because a former persistence backend is removed.
- Verify selection/readback, stale version conflicts, idempotency, opaque status evidence, pagination, and protected cleanup with synthetic JSON. The existing offer-contract and offer-repository tests remain active; SQL-only tests are retired. Local execution is required under #41.

[Previous SQL and operator implementation](https://github.com/TheBaiter/radar-laboral/blob/eb71e988798a6f62f6f819a517c196cdcaa1d972/Agent/development/selection-and-external-status-contract.md) is historical evidence only. No remote data was accessed or migrated.
