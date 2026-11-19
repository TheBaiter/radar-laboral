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
