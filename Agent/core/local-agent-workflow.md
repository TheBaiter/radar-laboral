# Local Job Catalog Workflow

## Purpose

This is the canonical operating model for collecting and presenting job advertisements. Read it for source collection, ingestion, provenance, local persistence and scope decisions. Do not use it to plan ChatGPT CV handling or applications.

## Product boundary

Radar Laboral is a private single-user LOCAL catalog. Its ONLY functions are to fetch job advertisements using authorized public APIs, feeds and selectively allowed HTML/JSON-LD extraction; normalize and deduplicate source results; persist them in Supabase; and display/filter them in Next.js.

**Outside this repository:** ChatGPT handles any personal CV, Drive/Gmail access, personalized suitability analysis, preparing emails/forms, and applications upon the user's request. No CV or application action is owned by this app. Do not implement Gmail/Drive integration, a CV selector, a personal job-score engine, application submission/tracking, or an agent-to-localhost bridge. A job URL can be shared manually with ChatGPT.

## Manual collection


The **agent running this repository** only performs collection-related work. This is distinct from **ChatGPT conversational assistance**: that service can independently inspect a CV or submit a specifically authorized application using its own connectors, but it is NOT an API or submodule owned by Radar Laboral. Do not create a bridge or attempt to reuse ChatGPT credentials from a local script.


1. Read `AGENTS.md`, `Agent/README.md`, `Agent/INDEX.md` and task-relevant documents.
2. On explicit user instruction or manual CLI invocation, use `npm run collect` with optional query and result limit; never schedule collection or enable Apify.
3. Check provider terms, API availability, limits and allowed domains. Do not evade access restrictions.
4. Fetch and validate via Zod, normalize records and preserve source URL, external ID and observation time.
5. Deduplicate across providers, persist in configured local Supabase and record observed failures/results. Do not claim persistence without SQL/read-back proof.
6. Show real stored offers, their provenance and links in Next.js; label fixtures and fallback accurately.
7. Record tests and any blockers. Repeating a batch must be idempotent.

## Legacy compatibility

Existing `agent:ingest`, evaluation JSON, saved/application tables and demo snapshot were designed under an earlier wider scope. **They do not authorize new features or require personal AI review before accepting a valid source batch.** Any cleanup or schema change must preserve data and be validated, not silently delete tables or user records.

## Restrictions and truthfulness

- No background tasks, cron, job submissions, emails, or ATS form completion in this application.
- Apify remains disabled. No Actors, API calls or credits are to be consumed in the current phase.
- Never put CV, credentials, tokens or personal application information into Git, demo data, logs or Agent memory.
- One failed provider must not stop the others; respect limits and `429/Retry-After`.
- Do not mistake configured for executed, tests for production proof, or demo fixtures for real jobs.

## When not to read

Purely presentational changes unrelated to collection or product scope may use the UI-specific routed documents instead.
