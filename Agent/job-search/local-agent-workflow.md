# Local Catalog Workflow

## Purpose

This document defines the local ownership boundary for collection and catalog presentation. Read it for source collection, ingestion, provenance, local persistence, and scope decisions. Do not use it to plan ChatGPT CV handling or applications.

## Product boundary

- Radar Laboral is a private local job-offer catalog.
- A specialized agent discovers offers and delegates raw-result processing to a versioned tool/script. Radar imports the resulting batch, validates storage integrity, deduplicates it, persists it, and shows it locally. Technical criteria may be stored as batch provenance; they do not contain private applicant context.
- The UI exposes technical filters, source provenance, original URLs, and technical run history.
- CV, private professional context, personal scoring, Gmail, Drive, application sending, ChatGPT bridging, cron, and Apify live are outside this repository. Minimal statuses reported by an external operator may be stored only as verified catalog metadata.

## Canonical flow

The operator uses `.agents/skills/radar-laboral/SKILL.md` and the `radar` npm CLI. It accepts the selected staging JSON and performs normalization, explicit save/refresh, deduplication and read-back through the existing local store. Preserve all historical data; active views omit closed, expired or needs-review offers. The agent never directly edits catalog JSON or reads source code merely to learn the input format.

1. The specialized agent obtains raw results through permitted source access.
2. The specialized agent invokes the delegated ingestion tool/script; it must not manually process records.
3. The tool emits a versioned catalog batch with source provenance and bounded diagnostics.
4. Radar validates the batch contract, performs only storage-integrity coercion, and deduplicates by source identity and canonical URL. Semantic field processing belongs to the delegated tool.
5. Radar persists the batch result to the ignored local JSON catalog in `data/local/catalog.json`.
6. Next.js reads the repository projection and shows the source and original URL.

## Agent and tool rules

The specialized agent coordinates collection-related work only. It must delegate parsing, formatting, normalization preparation, and batch creation to the designated tool/script. Radar must not start external searches from the UI, HTTP routes, runtime or CLI. It must never schedule collection or enable Apify.

Check provider terms, API availability, limits, and allowed domains. Do not evade access restrictions. Preserve source URL, external ID, observation time, and provenance. One failed provider must not stop the others; respect limits and `429`/`Retry-After`.

## Local-area search memory

- Derive the current locality, nearby areas, region, occupation and work-mode constraints exclusively from the authorized private interview/current request. `Agent/data/local-employer-catalog.json` is reusable public employer coverage; its legacy scope fields describe the directory's coverage, never a person's preferences.
- Perform a local-employer pass only when the confirmed scope warrants it. Respect explicit exclusions; discover new relevant employers through permitted public sources. Save private search plans and evidence in the ignored local workspace/run files, not in shared Agent/.
- Verify the legal or public name before recording a local organization. The Mutual 22 de Septiembre is a confirmed local lead with an official site at `https://mutual22deseptiembre.net/`; check its official vacancies or public contact/application channel when the user requests a fresh search. Do not assume that a directory entry means a vacancy exists.
- Persist only verified public job offers and technical provenance in Radar Laboral. A local employer directory, a walk-in target, or a speculative contact without an open offer is not an `oferta laboral`; report it separately as research context and never fabricate a listing.
- Never contact an employer, submit a CV, send a message, or automate an in-person visit. Local application guidance remains outside the catalog runtime and requires an explicit user request handled outside this repository.

## Boundaries

- Radar runtime never reads CVs or personal profiles. Only the external agent may read the current user's authorized private `usuario/` files or external references for personalized work; never import them into the catalog.
- Never calculate match scores or personal reasons.
- Never submit an application, contact an employer, or send a message.
- Never add a scheduler or execute Apify Actors.
- Never add a new Radar-side provider call, scraper, enrichment step, ranking step, or agent-to-Radar processing shortcut without an explicit scope change.
- Do not claim real persistence until the local catalog file was written and read back successfully.

## Compatibility

Legacy `agent-input`, `agent-processed`, `search_profiles`, evaluation, `match_score`, `saved_jobs`, and applications schema elements may remain for data safety. `search_profiles` is not a personal profile requirement; future configuration must be technical only. Existing saved markers must not be silently relabeled as selected offers. The legacy importer validates catalog fields only and must not reintroduce personal evaluation. Any cleanup or schema change must preserve existing data and be validated.

## Retention and truthfulness

Keep source URL, provider identity, timestamps, and normalized offer fields. Do not put secrets, private data, or raw logs in Git or Agent memory. Demo data is clearly labeled and never evidence of a real run. Do not mistake configured for executed, tests for production proof, or demo fixtures for real jobs.

## When not to read

Purely presentational changes unrelated to collection or product scope may use the UI-specific routed documents instead.
