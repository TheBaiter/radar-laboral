# Local Catalog Workflow

## Purpose

This document defines the local ownership boundary for collection and catalog presentation. Read it for source collection, ingestion, provenance, local persistence, and scope decisions. Do not use it to plan ChatGPT CV handling or applications.

## Product boundary

- Radar Laboral is a private local job-offer catalog.
- It collects offers on demand, validates and normalizes public source data, deduplicates it, persists it, and shows it locally.
- The UI exposes technical filters, source provenance, original URLs, and technical run history.
- CV, private professional context, personal scoring, Gmail, Drive, application sending, ChatGPT bridging, cron, and Apify live are outside this repository.

## Canonical flow

1. Invoke `npm run collect` with explicit technical parameters.
2. Call configured public connectors or an explicitly authorized static JobPosting page.
3. Validate external data with Zod, normalize fields, and deduplicate by provider identity and canonical URL.
4. Persist directly to Supabase when configured, or report that persistence was skipped.
5. Read the repository projection in Next.js and show the source and original URL.

## Manual collection rules

The agent running this repository performs collection-related work only. On explicit user instruction or manual CLI invocation, it may use `npm run collect` with an optional query and result limit. It must never schedule collection or enable Apify.

Check provider terms, API availability, limits, and allowed domains. Do not evade access restrictions. Preserve source URL, external ID, observation time, and provenance. One failed provider must not stop the others; respect limits and `429`/`Retry-After`.

## Boundaries

- Never read or store a CV or personal profile in this project.
- Never calculate match scores or personal reasons.
- Never submit an application, contact an employer, or send a message.
- Never add a scheduler or execute Apify Actors.
- Do not claim real persistence without a Supabase command and observed result.

## Compatibility

Legacy `agent-input`, `agent-processed`, `search_profiles`, evaluation, `match_score`, `saved_jobs`, and applications schema elements may remain for data safety. They are not active product requirements. The legacy importer validates catalog fields only and must not reintroduce personal evaluation. Any cleanup or schema change must preserve existing data and be validated.

## Retention and truthfulness

Keep source URL, provider identity, timestamps, and normalized offer fields. Do not put secrets, private data, or raw logs in Git or Agent memory. Demo data is clearly labeled and never evidence of a real run. Do not mistake configured for executed, tests for production proof, or demo fixtures for real jobs.

## When not to read

Purely presentational changes unrelated to collection or product scope may use the UI-specific routed documents instead.
