# Local Catalog Workflow

## Purpose

This document defines the local ownership boundary for collection and catalog presentation. Read it for source collection, ingestion, provenance, local persistence, and scope decisions. Do not use it to plan ChatGPT CV handling or applications.

## Product boundary

- Radar Laboral is a private local job-offer catalog.
- It collects offers on demand, validates and normalizes public source data, deduplicates it, persists it, and shows it locally. Technical search criteria and explicit offer selections are catalog data; they do not contain private applicant context.
- The UI exposes technical filters, source provenance, original URLs, and technical run history.
- CV, private professional context, personal scoring, Gmail, Drive, application sending, ChatGPT bridging, cron, and Apify live are outside this repository. Minimal statuses reported by an external operator may be stored only as verified catalog metadata.

## Canonical flow

1. Build a versioned technical search input from the shared contract.
2. Invoke the shared collection engine from `npm run collect`; a future local UI action must reuse the same runner.
3. Call configured public connectors or an explicitly authorized static JobPosting page.
4. Validate external data with Zod, normalize fields, and deduplicate by provider identity and canonical URL.
5. Persist directly to the ignored local JSON catalog in `data/local/catalog.json`.
6. Read the repository projection in Next.js and show the source and original URL.

## Manual collection rules

The agent running this repository performs collection-related work only. On explicit user instruction, it may use `npm run collect` with the same versioned criteria used by the local UI. It must never schedule collection or enable Apify.

Check provider terms, API availability, limits, and allowed domains. Do not evade access restrictions. Preserve source URL, external ID, observation time, and provenance. One failed provider must not stop the others; respect limits and `429`/`Retry-After`.

## Local-area search memory

- The user confirmed Cruz del Eje, Cordoba, Argentina as the locality to include in future job-search passes. Do not infer or store the user's exact home address, coordinates, commute history, or other private residence data.
- Every future explicit search should include a separate local-employer discovery pass for Cruz del Eje, in addition to remote and broader technical searches. Check public employers, cooperatives, mutuals, commerce, health, education, public organizations, and nearby-area options through official websites and other permitted public sources.
- Verify the legal or public name before recording a local organization. The Mutual 22 de Septiembre is a confirmed local lead with an official site at `https://mutual22deseptiembre.net/`; check its official vacancies or public contact/application channel when the user requests a fresh search. Do not assume that a directory entry means a vacancy exists.
- Persist only verified public job offers and technical provenance in Radar Laboral. A local employer directory, a walk-in target, or a speculative contact without an open offer is not an `oferta laboral`; report it separately as research context and never fabricate a listing.
- Never contact an employer, submit a CV, send a message, or automate an in-person visit. Local application guidance remains outside the catalog runtime and requires an explicit user request handled outside this repository.

## Boundaries

- Never read or store a CV or personal profile in this project.
- Never calculate match scores or personal reasons.
- Never submit an application, contact an employer, or send a message.
- Never add a scheduler or execute Apify Actors.
- Do not claim real persistence until the local catalog file was written and read back successfully.

## Compatibility

Legacy `agent-input`, `agent-processed`, `search_profiles`, evaluation, `match_score`, `saved_jobs`, and applications schema elements may remain for data safety. `search_profiles` is not a personal profile requirement; future configuration must be technical only. Existing saved markers must not be silently relabeled as selected offers. The legacy importer validates catalog fields only and must not reintroduce personal evaluation. Any cleanup or schema change must preserve existing data and be validated.

## Retention and truthfulness

Keep source URL, provider identity, timestamps, and normalized offer fields. Do not put secrets, private data, or raw logs in Git or Agent memory. Demo data is clearly labeled and never evidence of a real run. Do not mistake configured for executed, tests for production proof, or demo fixtures for real jobs.

## When not to read

Purely presentational changes unrelated to collection or product scope may use the UI-specific routed documents instead.
