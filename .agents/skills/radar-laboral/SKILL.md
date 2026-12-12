---
name: radar-laboral
description: Use Radar Laboral as an offline catalog client for externally researched job offers. Use for job search, interview recovery, source discovery, saving, refreshing, closing, listing or inspecting offers. Not for ordinary client development.
---

# Radar Laboral operator skill

Read this full skill for operation. Do not inspect the application's source code just to use its commands or learn its JSON input. The root README.md, AGENTS.md, Agent/README.md and Agent/INDEX.md remain the shared mandatory entry files. For a code/contract problem, stop or checkpoint the operation and switch to Agent/development/INDEX.md and applicable engineering instructions. Do not load both histories by default.

## Route by operation

- Fresh search or revalidation: Agent/job-search/INDEX.md, its error index/PENDING, search-profile-questionnaire.md, source-discovery-rules.md, external-job-search-coverage.md, agent-tool-boundary.md, local-agent-workflow.md and relevant public registry Agent/data/job-source-catalog.json.
- Interview only: job-search index and interview guide, authorized ignored usuario/Entrevista-laboral.md or Pre-entrevista.md and relevant memoria.md. Recover existing confirmed scope first; do not re-interview an unchanged ready profile.
- Local employer research: add Agent/job-search/local-employer-discovery.md and Agent/data/local-employer-catalog.json.
- Public source expansion: source-discovery guide and relevant public registry; no private interview needed.
- Save, refresh, close, list, get, stats: this skill, job-search index and relevant boundary/error notes; no new interview or web research for mere catalog reads.
- Development: use agent-context-foundation and Agent/development/INDEX.md, not this search workflow.

## Before external discovery

The agent, never Radar, uses its authorized internet tools. Recover the user's confirmed target location, country/province/city, work mode and remote hiring eligibility. Verify the public geography/nearby labor markets and relevant local portals on the web first when a search is geographically scoped. Do not infer the person's residence from registry entries, public sources or a previous user's scope. Begin with the confirmed local/regional market and expand to national, remote or international searches only within the agreed scope. If broader work is desired but not authorized by the interview/current request, ask before relaxing hard constraints. Select relevant verified sources and discover additional public sources; do not read unrelated registry entries merely for completeness. Respect terms/access restrictions and do not spend credits, bypass controls or send applications.

## CLI reference

Run from the repository root after npm ci. The silent npm form emits a single JSON result on stdout; errors are JSON on stderr. These commands never visit a URL or use a database/provider API.

| Command | Meaning |
| --- | --- |
| npm run --silent radar -- help | Commands, bounds, exit codes |
| npm run --silent radar -- schema | JSON Schema for the current input envelope |
| npm run --silent radar -- validate FILE | Strict schema/date validation, zero writes; not catalog duplicate checking |
| npm run --silent radar -- save FILE | Explicit insert of new canonical URLs; rejects duplicates, conflicts and expired records |
| npm run --silent radar -- refresh FILE | Explicit newer review of existing URLs only; preserves identity/history and known omitted facts |
| npm run --silent radar -- list | List active local offers (not demo) |
| npm run --silent radar -- list all | List including needs-review, expired and closed |
| npm run --silent radar -- list needs-review | Offers to investigate again |
| npm run --silent radar -- list expired | Offers past an explicitly known expiry |
| npm run --silent radar -- list closed | Externally reported closed offers |
| npm run --silent radar -- get ID_OR_URL | Lookup by ID or canonical/known alias URL, including archive |
| npm run --silent radar -- stats | Counts by local status |
| npm run --silent radar -- close ID_OR_URL | Mark closed after actual source evidence; no delete |

No global radar binary or extra SDK is required. The FILE must be JSON in ignored data/agent-staging/; 1-500 offers and at most 4,000,000 bytes per file. Break larger permitted source captures into bounded batches; do not write data/local/catalog.json directly. No source code read is needed for routine operation; use help, schema and this skill.

## Input envelope (synthetic example only)

```json
{
  "version": 1,
  "kind": "radar-offers",
  "reviewedAt": "2026-01-01T12:00:00Z",
  "offers": [
    {
      "url": "https://example.com/jobs/123",
      "title": "Example position",
      "company": "Example Company",
      "location": "Example City",
      "workMode": "Presencial",
      "postedAt": "2025-12-29T10:00:00Z",
      "salary": "1000 USD/month",
      "summary": "Short permitted public summary",
      "tags": ["Example"],
      "expiresAt": "2026-01-20T12:00:00Z"
    }
  ]
}
```

The dates and URL above are fictional. Never import the example as a real offer. In actual work use the real source observation timestamp with offset or UTC, not today's date substituted for publication. Use the envelope reviewedAt as the default actual observation time. Set optional per-offer reviewedAt when observations differ so one file can carry an entire batch without falsifying dates. Required: version, kind, reviewedAt, offers; per offer: public HTTPS original offer URL (no credentials/tracking secrets), title, company. Optional: location, workMode (JSON values Remoto, H\u00edbrido, Presencial, No informado), reviewedAt per offer when different from the envelope, postedAt, salary as published, a short authorized summary (2000 chars), tags (max 10), expiresAt if explicitly provided. Omit unknown facts. A nullable expiresAt is only for explicit clearing of a previously recorded deadline when the new source evidence supports that correction. Never paste full restricted posting text, CV, personal identity, salary expectation, match score, credentials or application state.

## Save and revalidation protocol

1. Research and verify source, opening, eligibility and current public facts using the agent's own tools. Deduplicate obvious leads before import. Save selected JSON to ignored staging; keep actual searched URLs/time and evidence in ignored run files.
2. Run validate, then save. Capture JSON receipt. The CLI uses canonical URL (removes known marketing trackers, retains functional parameters), known source aliases, stable identity and one locked local transaction. Each row reports URL, outcome, ID, firstSavedAt, firstObservedAt and lastVerifiedAt. An existing legacy row without recorded first-save date returns null rather than an invented date. Exact duplicate is rejected, not treated as a new offer and not rewritten. Different URLs for the same posting may require agent review; no heuristic title/company deletion.
3. Exit 0 means no rejected rows. Exit 3 means one or more rows rejected or an ID not found; valid independent rows can already be saved, so read receipt before retrying. Exit 2 means validation/IO/read-back or usage failure; check actual catalog state before any retry. A successful save/refresh receipt requires actual persisted record and provenance read-back, not just a count. Invalid schema rejects the full batch before any write.
4. For duplicate, call get with the returned ID/URL. If new source evidence exists, use refresh with a newer reviewedAt. If nothing changed and no new review occurred, leave it alone. Never delete the prior offer to bypass duplicate handling. Rejected rows and dates belong in the run receipt.
5. For confirmed closed vacancies use close. Unavailable pages, access restrictions or missing evidence are not proof of closure. Known expiresAt past or 30 days since last verification (legacy fallback: first observation) remove the offer from ordinary active views. Age means needs-review, not confirmed closed. No automatic deletion, no invented expiry. A newer explicit refresh may reactivate closed/old offers when supported by current evidence; an expired deadline must be corrected or explicitly cleared based on evidence, not silently reset.
6. Show the catalog in the app, with original URL and actual save/review dates for each new record. Use list/get/stats for agent readback. Report saved/updated/duplicate/rejected counts and blockers, and provide new URLs with the dates if the user requests the links in chat. Do not claim a save or web verification that was not performed.

## Boundaries and validation status

The client reuses the existing local JSON catalog and lock, with no external network calls or additional dependencies. The canonical CLI implementation exists, but full repository dependency installation, runtime integration tests, visual QA and fresh-agent activation must be verified locally before claiming production readiness. Do not use legacy collect, scrape, provider SDK, UI search routes or historical import scripts for live searches. Legacy manual importer remains a compatibility adapter. Issue #41 still owns removal of obsolete runtime code and full workflow validation.

Shared Agent/ documentation and registries are generic; personal interviews, searches, catalog and receipts stay ignored locally. If unavailable on the current host, report the actual blocker; never substitute demo data or pretend the remote GitHub repository is the user's local catalog.
