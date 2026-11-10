# External API Error Patterns

## API001 - Get on Board JSON shape drift silently drops records

Category:
External provider API errors

Keywords:
Get on Board, JSON:API, published_at, nested company, numeric timestamp, schema

Symptoms:
The public category endpoint returns HTTP 200 but the normalized connector emits zero jobs because every record fails the local schema boundary.

Root cause:
The live response uses numeric Unix timestamps and `attributes.company.data.attributes.name`, while the adapter expected a string publication date and a flat company field.

Fix:
Accept string or numeric publication fields, unwrap the nested company relation, preserve unknown salary currency and period explicitly, and add a fixture shaped like the observed public response.

Avoid:
Do not treat a successful HTTP response as a valid collection. Report normalized counts and validate the provider payload before persistence.

Affected tools or modules:
Get on Board connector, Zod boundary, collection pipeline

Related files:
src/lib/connectors/getonbrd.ts, src/lib/connectors/public-providers.test.ts

Last updated:
2026-11-10
