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

## API002 - Jobicy cursor capability was declared without being implemented

Category:
External provider API errors

Keywords:
Jobicy, cursor pagination, capability catalog, provider contract

Symptoms:
The provider catalog advertised `Cursor`, but the adapter only requested one page with `count` and ignored the API's `nextCursor`.

Root cause:
The documented provider capability was copied into the catalog before the connector implemented cursor traversal.

Fix:
Describe the adapter honestly as a single-page seven-day feed and keep the opaque cursor API as future work until pagination is implemented and tested.

Avoid:
Do not advertise pagination, retry, or filtering capabilities that the live adapter does not execute. Compare provider documentation with the actual request/response path before closing a connector issue.

Affected modules:
`src/lib/connectors/jobicy.ts`, `src/lib/connectors/catalog.ts`

Last updated:
2026-11-11
