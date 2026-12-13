---
name: job-search-operator
description: Search and verify job opportunities, recover or update interview criteria, discover sources, select and save offers through Radar Laboral's local CLI, refresh or close listings, and inspect the catalog. Use for job search (buscar trabajo, empleo, vacantes, ofertas laborales). Not for developing Radar, editing a CV, submitting applications, or building search integrations.
---

# Job Search Operator

Read this full skill for operation. Do not inspect the application's source code just to use its commands or learn its JSON input. The root README.md, AGENTS.md, Agent/README.md and Agent/INDEX.md remain the shared mandatory entry files. For a code/contract problem, stop or checkpoint the operation and switch to Agent/development/INDEX.md and applicable engineering instructions. Do not load both histories by default.

## Route by operation

- Fresh search or revalidation: Agent/job-search/INDEX.md, its error index and pending/INDEX.md, search-profile-questionnaire.md, source-discovery-rules.md, external-job-search-coverage.md, agent-tool-boundary.md, local-agent-workflow.md and Agent/data/sources/INDEX.md with selected pages or CLI results, not the full registry.
- Interview only: job-search index and interview guide, authorized ignored usuario/Entrevista-laboral.md or Pre-entrevista.md and relevant memoria.md. Recover existing confirmed scope first; do not re-interview an unchanged ready profile.
- Local employer research: add Agent/job-search/local-employer-discovery.md and relevant employer pages or `sources --kind employer` queries.
- Public source expansion: source-discovery guide and relevant public registry; no private interview needed.
- Save, refresh, close, list, get, stats: this skill, job-search index and relevant boundary/error notes; no new interview or web research for mere catalog reads.
- Development: use agent-context-foundation and Agent/development/INDEX.md, not this search workflow.

## Before external discovery

The agent, never Radar, uses its authorized internet tools. Recover the user's confirmed target location, country/province/city, work mode and remote hiring eligibility. Verify the public geography/nearby labor markets and relevant local portals on the web first when a search is geographically scoped. Do not infer the person's residence from registry entries, public sources or a previous user's scope. Begin with the confirmed local/regional market and expand to national, remote or international searches only within the agreed scope. If broader work is desired but not authorized by the interview/current request, ask before relaxing hard constraints. Select relevant verified sources and discover additional public sources; do not read unrelated registry entries merely for completeness. Respect terms/access restrictions and do not spend credits, bypass controls or send applications.

## External search execution modes

For each new personalized search run, ask once whether to work individually or with external subagents, unless the current request already explicitly selects the mode. Present both options briefly; recommend parallel work for broad scope when available. This is an execution choice, not a reason to repeat a completed interview. Do not ask again within the same run. If the host cannot actually delegate, state that limitation and use the individual path; never claim simulated workers ran. Use the smallest available model adequate for each assigned task; do not incur new paid charges or transfer data to another service without authorization.

In either mode the lead reads the shared entry, operator skill and routed search instructions; recovers authorized interview/CV facts, checks existing catalog with stats/list, checks local old/closed/expired records, and plans sources by confirmed geography, role and eligibility. Start with city and nearby markets when requested, then province, country and remote/international only within approved scope. No fixed quota or arbitrary broadening. The lead owns coverage, relevance, hard filters, ambiguous evidence and final reconciliation. The CLI owns validation, normalization, deduplication, persistence, local status/filtering and receipts, not web discovery or relevance decisions.

Parallel mode: assign independent source/geography/role work packages and minimally necessary non-identifying criteria, with shared run identifier and distinct worker staging/receipt paths under ignored data/agent-staging/ and data/agent-runs/. Each external worker reads the operator skill and applicable source rules, uses its own permitted tools, verifies and selects within the delegated scope, and may invoke the same local CLI save/refresh/get/list/stats on the same authorized catalog when the concurrency safety gate below passes. No embedded agents, dispatcher, scheduler, model SDK, separate catalog per worker or direct JSON catalog edits. Workers inherit existing permissions, do not request routine approvals, never delete catalog records, send applications, modify code or commit private data, and report actual blockers to the lead. Minimize raw CV and personal data disclosure; share only relevant search criteria.

Concurrency gate: independent CLI processes passed the local Windows tests in TC-CLI-PARALLEL. Use the same current version on one machine, one local filesystem and one PID namespace. Use distinct staging files. The CLI serializes mutations and reads back the disk snapshot under lock. For other environments serialize writes until the subprocess tests pass there. Never share via network mounts or mix old writers. On CATALOG_BUSY or INVALID_CATALOG_LOCK inspect the catalog and writer state before retrying. Never remove an active lock. Reconcile row outcomes, final stats, relevant identities and the frontend.

## Catalog maintenance target

Use list or stats with --tag "Exact label", --from YYYY-MM-DD and/or --to YYYY-MM-DD. Bounds include both UTC days. The default is actual first save. Add --date verified for the last verification. Unknown dates do not match a range. Tag matching is case-sensitive. Stats counts matching rows across statuses and groups active offers by source, tag and location. Stats also reports removedTotal, the total number of retained suppression records regardless of current filters.

Old means a local age criterion, not remote closure. Keep publication date, first-save date and last verification distinct; never guess missing legacy dates. Already archived expired/closed offers do not need routine review. The default 30-day verification threshold hides old unverified offers without deleting them. Use cleanup preview YYYY-MM-DD for older, non-active offers with a known first-save date; the cutoff is exclusive midnight UTC. It returns IDs, URLs, dates, statuses, protected count and an exact confirmation token without writing. Bookmarks, any selection/status metadata and ambiguous identities are excluded. The lead must show the preview, obtain explicit user approval for those rows, and make a local backup before cleanup apply YYYY-MM-DD TOKEN. Apply rechecks eligibility and identity under lock; CLEANUP_CHANGED means preview again and obtain approval again. Removed records disappear from the catalog and archive; minimal IDs, aliases, source identities and removal/save dates stay in ignored local storage. Save/refresh returns removed for a suppressed identity. Full content recovery requires a prior backup; there is no automatic restore or purge. Never delete from a worker or to evade deduplication. Do not use the new apply command until the current local integration suite has passed. Do not mix old clients with the current catalog.

## Source lookup (before external research)

Read `Agent/data/sources/INDEX.md`. Pick only relevant small pages, or use the CLI below. Source tags are distinct from saved-offer tags. Each returned record has a namespaced key, name, URL, tags, purpose, country metadata, status and access; request the full record by key only when needed. Default 25, max 100, nextOffset indicates more. Multiple tags are exact AND; use separate queries for OR. Directory country is not hiring eligibility. No network or personal catalog access. If no matching references, broaden the source queries and research the web; do not conclude there are no jobs.

| Command | Meaning |
| --- | --- |
| npm run --silent radar -- sources tags | Available tags and counts |
| npm run --silent radar -- sources --tag argentina --tag job-board | Exact AND |
| npm run --silent radar -- sources --kind employer --tag cordoba | Local employers |
| npm run --silent radar -- sources --kind ats | Historical company boards |
| npm run --silent radar -- sources --category portal --country Argentina --limit 10 --offset 0 | Bounded source lookup |
| npm run --silent radar -- sources --id source:remotive | Full original source metadata |

For verified source changes update canonical data, regenerate `npm run sources:index` and verify `npm run sources:index -- --check`. No manual edits of generated views. Never change a candidate into a verified opening based only on its directory entry.

## CLI reference

Use shared .env.local or .env catalog settings in the same checkout. DEMO_MODE blocks catalog commands. CATALOG_ENV_CONFLICT indicates mode-specific settings. INVALID_CATALOG_PATH indicates a path outside data/local/. Stats includes newActive (first saved in the last seven days) and activeBySource. The archive explorer is /jobs?view=archive.

Run from the repository root after npm ci. The silent npm form emits a single JSON result on stdout; errors are JSON on stderr. These commands never visit a URL or use a database/provider API.

| Command | Meaning |
| --- | --- |
| npm run --silent radar | Quick start, commands, bounds, exit codes and a current synthetic example |
| npm run --silent radar -- help save | Syntax and guidance for one command (replace save as needed) |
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
| npm run --silent radar -- stats | Counts by status and active groups |
| npm run --silent radar "--" list all --tag "Example" --date verified --from 2026-01-01 | Matching verified dates, including archive |
| npm run --silent radar "--" stats --from 2026-01-01 --to 2026-01-31 | Offers first saved in January UTC |
| npm run --silent radar -- close ID_OR_URL | Mark closed after actual source evidence; no delete |
| npm run --silent radar -- cleanup preview YYYY-MM-DD | Read-only cleanup candidates and confirmation token |
| npm run --silent radar -- cleanup apply YYYY-MM-DD TOKEN | Explicit lead-only removal after local validation, backup and user approval |

No global radar binary or extra SDK is required. The FILE must be JSON in ignored data/agent-staging/; 1-500 offers and at most 4,000,000 bytes per file. Break larger permitted source captures into bounded batches; do not write data/local/catalog.json directly. No source code read is needed for routine operation; use help, schema and this skill.

## Input envelope

Use the top-level example from help for a validation smoke test only. Never save it. For USAGE read error.usage. For staging failures read error.reason and error.hint before retrying.

In actual work use the real source observation timestamp with offset or UTC, not today's date substituted for publication. Use the envelope reviewedAt as the default actual observation time. Set optional per-offer reviewedAt when observations differ so one file can carry an entire batch without falsifying dates. Required: version, kind, reviewedAt, offers; per offer: public HTTPS original offer URL (no credentials/tracking secrets), title, company. Optional: location, workMode (JSON values Remoto, H\u00edbrido, Presencial, No informado), reviewedAt per offer when different from the envelope, postedAt, salary as published, a short authorized summary (2000 chars), tags (max 10), expiresAt if explicitly provided. Omit unknown facts. A nullable expiresAt is only for explicit clearing of a previously recorded deadline when the new source evidence supports that correction. Never paste full restricted posting text, CV, personal identity, salary expectation, match score, credentials or application state.

## Save and revalidation protocol

1. Research and verify source, opening, eligibility and current public facts using the agent's own tools. Deduplicate obvious leads before import. Save selected JSON to ignored staging; keep actual searched URLs/time and evidence in ignored run files.
2. Run validate, then save. Capture JSON receipt. The CLI uses canonical URL (removes known marketing trackers, retains functional parameters), known source aliases, stable identity and one locked local transaction. Each row reports URL, outcome, ID, firstSavedAt, firstObservedAt and lastVerifiedAt. An existing legacy row without recorded first-save date returns null rather than an invented date. Exact duplicate is rejected, not treated as a new offer and not rewritten. Different URLs for the same posting may require agent review; no heuristic title/company deletion.
3. Exit 0 means no rejected rows. Exit 3 means one or more rows rejected or an ID not found; valid independent rows can already be saved, so read receipt before retrying. Exit 2 means validation/IO/read-back or usage failure; check actual catalog state before any retry. A successful save/refresh receipt requires actual persisted record and provenance read-back, not just a count. Invalid schema rejects the full batch before any write.
4. For duplicate, call get with the returned ID/URL. If new source evidence exists, use refresh with a newer reviewedAt. If nothing changed and no new review occurred, leave it alone. Never delete the prior offer to bypass duplicate handling. Rejected rows and dates belong in the run receipt.
5. For confirmed closed vacancies use close. Unavailable pages, access restrictions or missing evidence are not proof of closure. Known expiresAt past or 30 days since last verification (legacy fallback: first observation) remove the offer from ordinary active views. Age means needs-review, not confirmed closed. No automatic deletion, no invented expiry. A newer explicit refresh may reactivate closed/old offers when supported by current evidence; an expired deadline must be corrected or explicitly cleared based on evidence, not silently reset.
6. Show the catalog in the app, with original URL and actual save/review dates for each new record. Use list/get/stats for agent readback. Report saved/updated/duplicate/rejected counts and blockers, and provide new URLs with the dates if the user requests the links in chat. Do not claim a save or web verification that was not performed.

## Error-memory closeout

Follow the canonical lifecycle in Agent/README.md. Reconcile only the active job-search queue with the current passive-client mission; do not carry retired collector tasks forward. Keep ordinary planned work in its issue, not pending memory. Open only relevant pending files; reuse matching records and group related acceptance checks without dropping criteria. Every pending and its index row must link its real owning issue. Consolidate verified reusable operational lessons, remove resolved files and index rows after preserving evidence, and keep blocked checks with their actual owner (#36 live search, #37 public source knowledge). Link technical defects to #41 and switch to development when needed. No private run data in shared memory. A passing synthetic client test does not prove a real search or interview.

## Boundaries and validation status

The client reuses the existing local JSON catalog and lock, with no external network calls or additional dependencies. The canonical CLI implementation exists, but full repository dependency installation, runtime integration tests, visual QA and fresh-agent activation must be verified locally before claiming production readiness. Internal collection, provider SDKs and remote persistence are retired; never restore them. The offline manual importer remains a compatibility adapter. Issue #41 owns final local-only technical QA; #36 owns actual external-agent workflow validation; #37 owns public source knowledge. No historical closed issue authorizes new runtime integrations.

Shared Agent/ documentation and registries are generic; personal interviews, searches, catalog and receipts stay ignored locally. If unavailable on the current host, report the actual blocker; never substitute demo data or pretend the remote GitHub repository is the user's local catalog.
