# Manual Collection And Ingestion

## Purpose

This document defines Radar Laboral's source-to-Supabase ingestion. Read it when changing connector fetches, staging, batch validation, database writes or diagnostic runs. Do not use it for personal AI assessments, CV processing, or job applications.

## Product scope

The catalog **collects, validates, normalizes, deduplicates, stores and displays job advertisements**, on explicit manual invocation. ChatGPT separately handles personalized evaluation and applications using its own authorized tools; this repository must not integrate that role.

## Canonical ownership

| Concern | Owner | Responsibility |
| --- | --- | --- |
| Provider calls | `src/lib/connectors/` | Retrieve permitted source data with Zod validation, URLs and provenance. Apify remains disabled. |
| Multi-provider collection | `src/lib/jobs/collection.ts` | Isolate provider failures, normalize and deduplicate. |
| Batch validation | `src/lib/jobs/batch.ts` | Validate envelopes and job data. Never invent user-specific evaluations. |
| Manual CLI | `scripts/collect.ts` | Run on demand, optionally stage source data, and emit structured events. |
| Supabase writes | `src/lib/supabase/admin.ts` | Idempotent upserts of job ads and all their original sources. |
| UI projection | `src/lib/jobs/repository.ts` | Read real jobs in Supabase mode; demo data must be labeled. |

## Main manual path

```text
npm run collect
npm run collect -- --query "Backend .NET" --limit 25
```

The CLI currently queries enabled public source connectors with bounded requests. A source may fail without blocking other sources. If Supabase is unavailable, report persistence skipped/failed rather than silently claiming real storage. Verify real Postgres writes and readback before marking integration done.

Optional `--output data/agent-staging/<run-id>.json` stages source data for debugging or transport. Staging is not a personal evaluation and must not require the user's CV. Use only project-local ignored paths. Stored job data must retain source, URL, external ID and observation time.

## Legacy compatibility

Existing `npm run agent:ingest`, `agent-input` / `agent-processed`, evaluation fields, and demo ingestion originated in an older product scope. Preserve their behavior only as backward compatibility while safely simplifying the ingestion pipeline. **They are not grounds to add a CV selector, AI matching module, application sender/tracker, or mandatory AI review before persisting validated public source data.** Do not remove any stored information without a migration and tests.

`npm run demo:ingest -- path/to/batch.json` changes only demo fixtures, never verified Supabase data. Never present it as proof of a live collection.

## Static HTML JobPosting

For a previously verified and authorized corporate page, use a strict allowlisted host in private `.env.local` and the explicit `scrape:jobposting` command. Maintain HTTPS-only safeguards, no redirects to unauthorized domains, bounded HTML, SSRF protection and provider attribution. This obtains a **source batch**, not a reviewed candidature. No CAPTCHA bypass, account scraping, unauthorized scraping or Apify usage.

## Security and diagnostics

- Do not put credentials, private CV, contact data or user career history in source batches, fixtures, logs or Git.
- Keep useful per-run counts (fetched, valid, unique, failures), failure reasons, origins and timestamps.
- No cron, unattended polling, email sending, applicant form completion or job-application state tracking.
- Respect provider terms, rate limits, `429` and `Retry-After`.
- Trace manually: connector -> schema -> normalize -> dedupe -> Supabase -> repository -> API/UI.

## When not to read

Purely visual/UI changes that do not alter collection contracts should use routed UI documentation instead.
