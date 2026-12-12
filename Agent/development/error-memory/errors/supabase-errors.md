# Supabase Persistence Error Patterns

## SUPABASE001 - Select-then-insert race duplicated a manual persistence attempt

Category:
Supabase persistence and database concurrency errors

Keywords:
Supabase, PostgreSQL, persistJobs, unique violation, concurrent collection, deduplication

Symptoms:
Two manual persistence calls for the same normalized offer raced after both reads saw no row. One call succeeded and the other failed with PostgreSQL error `23505` on `jobs_source_external_id_key`.

Context:
The first real concurrency probe against local Supabase ran two `persistJobs` calls with the same offer at once. The old implementation was sequential within one batch but did not reconcile another manual writer.

Root cause:
The code performed a select-then-insert sequence without handling a unique constraint winner created between those operations. The database correctly kept one row, but the losing request surfaced an avoidable failure.

Fix:
On a `23505` from the catalog insert, reread both source/external identity and canonical URL, select the winning row, apply the same-origin refresh or cross-source last-seen update, and continue provenance reconciliation. Source links now use a checked insert/retry instead of an overwriting upsert; a newly created unlinked job is cleaned up when a later link conflict is detected. `verify:supabase` now exercises concurrent same-source retry, concurrent cross-source URL dedupe, source attribution, and the Next.js projection.

Avoid:
Do not treat a pre-insert read as a concurrency guarantee. Do not swallow every insert error: only reconcile a unique violation and continue rejecting identity conflicts or other database errors. Use a database RPC before introducing high-volume or multi-worker ingestion.

Affected tools or modules:
Supabase admin persistence, local PostgreSQL verification

Related files:
src/lib/supabase/admin.ts, scripts/verify-supabase.ts, test_case.md

Last updated:
2026-11-10

## SUPABASE002 - Module-level environment availability was evaluated before CLI loaded local env

Category:
Supabase CLI configuration lifecycle

Keywords:
Supabase, env, dynamic import, @next/env, service role, module evaluation

Symptoms:
A standalone CLI imports a module that computes a configuration boolean before the local dotenv loader runs. Later loading `.env.local` cannot change the earlier immutable boolean, so valid local credentials are still reported as missing.

Root cause:
ESM static imports execute before the importing module's top-level `loadEnvConfig` call, while `hasSupabaseAdminConfig` was defined at module evaluation.

Fix:
For the new selection/status repository, the runtime check and `getSupabaseAdminClient()` consult the current environment at invocation rather than only the stale module-level flag. Preserve old exports for compatibility, but avoid using frozen config for newly added standalone CLI paths.

Avoid:
Do not treat top-level runtime environment initialization as a guarantee that imported modules see loaded variables; add a local CLI env-loading integration test.

Related files:
`src/lib/supabase/admin.ts`, `src/lib/jobs/offer-repository.ts`, `scripts/offer-cli.ts`.

Last updated: 2026-11-19.

## SUPABASE003 - Database unique violation code was not mapped to the stable conflict exit code

Category:
Supabase repository error handling

Keywords:
PostgREST, PostgreSQL, 23505, SQLSTATE, idempotency, CLI exit code

Symptoms:
A concurrent reuse of an idempotency key can produce PostgreSQL SQLSTATE 23505 without the literal digits in the error message. Message-only classification would report a generic database failure instead of a stable optimistic concurrency conflict.

Root cause:
The error mapper looked only at message text and did not inspect the structured `code` property.

Fix:
Match `code === "23505"` before falling back to curated SQL function messages; add a regression fixture proving the stable CONFLICT mapping.

Avoid:
Classify database errors by documented machine-readable SQLSTATE codes before interpreting human-readable messages; never leak raw SQL detail in public API or JSON CLI.

Related files:
`src/lib/jobs/offer-contract.ts`, `src/lib/jobs/offer-contract.test.ts`.

Last updated: 2026-11-19.
## SB007 - SECURITY DEFINER RPC could not resolve pgcrypto digest

Category:
Supabase and PostgreSQL errors

Keywords:
pgcrypto, extensions schema, SECURITY DEFINER, search_path, digest, RPC

Symptoms:
The first real catalog selection RPC failed with PostgreSQL `42883`: `function digest(text, unknown) does not exist`.

Root cause:
The local Supabase stack installs `pgcrypto` functions in the `extensions` schema. Migration `0006` set the SECURITY DEFINER functions' search path to `public`, so the unqualified `digest` call could not resolve.

Fix:
Migration `0008_offer_selection_digest_search_path.sql` sets both catalog RPCs' search path to `public, extensions` without rewriting the already-applied migrations.

Avoid:
After applying a migration that calls extension functions from SECURITY DEFINER code, inspect the extension schema and execute one real RPC before trusting static SQL checks.

Proof:
The isolated local Supabase reset applied `0001` through `0008`; the selection integration verifier is rerun after this correction.

Affected tools or modules:
Supabase CLI, PostgreSQL, `0006_offer_selection_external_status.sql`, `0008_offer_selection_digest_search_path.sql`.

Last updated:
2026-11-19

## SB013 - Supabase timestamptz formatting caused a false-negative assertion

Category:
Supabase and PostgreSQL integration test errors

Keywords:
timestamptz, REST response, ISO string, publication preservation

Symptoms:
The live verifier reported that a known publication date had been erased even though the database value represented the same instant with a `+00:00` offset instead of the fixture's `.000Z` spelling.

Root cause:
The assertion compared serialized timestamp strings rather than instants.

Fix:
Parse both values and compare their normalized ISO representations. Keep the database null assertion for genuinely unknown publication dates separate.

Avoid:
Do not use literal string equality for PostgreSQL `timestamptz` values across REST and JavaScript boundaries.

Affected tools or modules:
`scripts/verify-supabase.ts`, Supabase REST reads of `jobs.published_at`.

Last updated:
2026-11-19

## SB009 - Direct status projection could diverge from its event

Category:
Supabase and PostgreSQL integrity errors

Keywords:
external status, projection, event history, direct insert, trigger, constraints

Symptoms:
The event row and the current external-status projection could agree on job identity while disagreeing on status, evidence, observed time, or version if a trusted table writer bypassed the RPC.

Root cause:
The initial defense-in-depth migration added a composite foreign key and field-format checks, but PostgreSQL foreign keys do not compare the rest of the projection payload with the referenced event.

Fix:
Migration `0010_offer_external_status_projection_consistency.sql` adds explicit direct-table checks for required reasons and the `reply_received` email channel, plus a trigger that requires the projection fields and version to match its same-job event.

Avoid:
Do not treat a same-job foreign key as proof that a denormalized projection is semantically consistent with its event. Test both a valid direct projection and mismatched status/evidence/version writes against the live database.

Affected tools or modules:
`supabase/migrations/0007_offer_external_status_defense_in_depth.sql`, `supabase/migrations/0010_offer_external_status_projection_consistency.sql`, `scripts/verify-offer-selections-supabase.ts`.

Last updated:
2026-11-19
## SB008 - Integration replay fixture omitted fields from the public receipt

Category:
Supabase and PostgreSQL test errors

Keywords:
status replay, idempotency, receipt contract, attemptId, integration verifier

Symptoms:
The real status integration verifier reported a `CONFLICT` while replaying the same idempotency key.

Root cause:
The test reconstructed the original write from the public receipt, which intentionally omits `attemptId`; the retry payload hash therefore differed from the original request.

Fix:
The verifier now retains the original synthetic attempt and evidence references and reuses them verbatim for the replay assertion.

Avoid:
When testing idempotent retries, retain the complete original request separately from the public receipt and assert that the receipt contract remains intentionally minimal.

Proof:
The verifier will rerun against the isolated local Supabase stack after this correction.

Affected tools or modules:
`scripts/verify-offer-selections-supabase.ts`, `offer-repository.ts`, `offer-contract.ts`.

Last updated:
2026-11-19

## SB011 - Missing job publication date was stored or shown as an invented date

Category:
Supabase catalog data quality and provenance

Keywords:
published_at, discovered_at, unknown publication, 1970 sentinel, manual review

Symptoms:
The shared job model uses `1970-01-01T00:00:00.000Z` as an unknown publication sentinel. The persistence path previously wrote that sentinel into `published_at`, while the repository display fallback used `discovered_at` when publication was null. Either path could present a fabricated publication date for manually supplied links.

Root cause:
The input contract's unknown-date sentinel and the database's nullable `published_at` column were not distinguished, and the display projection treated collection time as publication time.

Fix:
Persist unknown publication as SQL null; do not overwrite a previously known publication date with an unknown date on re-import. Map null back to the existing job model's unknown sentinel, and show `No informada` on the detail page. Keep discovery/review timestamps separate.

Avoid:
Never infer a job's publication date from when the source was scanned or manually reviewed. Include the null-plus-known-discovery fixture in the repository tests and verify the visible detail state at 1366x768.

Affected modules:
`src/lib/supabase/admin.ts`, `src/lib/jobs/repository.ts`, `src/app/jobs/[id]/page.tsx`, `src/lib/jobs/repository.test.ts`.

Status: Code correction published and revalidated against the project-local Supabase stack and rendered detail page on 2026-11-19. Exact 1366x768 measurement remains partial for this checkpoint.

Last updated: 2026-11-19.

## SB012 - Local collection used the wrong Supabase environment variable or key

Category:
Supabase and PostgreSQL integration setup

Keywords:
local Supabase, service role key, NEXT_PUBLIC_SUPABASE_URL, persistence skipped

Symptoms:
A real connector run can finish with valid offers but report `persistence_skipped`, or a verification command can fail before reading the local database, even while the project-local Supabase stack is running.

Root cause:
The repository reads `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Setting a similarly named `SUPABASE_URL`, copying a truncated local service key, or using a placeholder creates a false impression that the database is configured.

Fix:
Read the current project-local values from `npx supabase status -o json` in the same process, assign `API_URL` to `NEXT_PUBLIC_SUPABASE_URL` and `SERVICE_ROLE_KEY` to `SUPABASE_SERVICE_ROLE_KEY`, then rerun the command. Never persist those values in Agent docs, Git, or test fixtures.

Avoid:
Treat a successful provider fetch as persisted evidence until the command reports a positive persisted count and a direct Supabase read confirms jobs, source links, and source runs.

Affected tools or modules:
`scripts/collect.ts`, `scripts/verify-supabase.ts`, `src/lib/supabase/admin.ts`, local Supabase CLI status.

Last updated:
2026-11-19

