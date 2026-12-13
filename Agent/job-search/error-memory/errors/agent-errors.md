# External Job-Search Error Patterns

Only operational search, intake, selection, import and delivery failures. Software defects belong to development memory. Historical case headings and IDs are preserved.

## AG029 - One-off search had no repeatable freshness/highlight contract

Category:
External operator workflow and catalog triage

Keywords:
recurrent search, freshness, highlights, new observations, run comparison

Symptoms:
The search could import or filter offers without a clear next-run comparison or a visible, objective top slice, making the result feel stale or poorly filtered.

Root cause:
The workflow described broad discovery and app-first delivery but did not explicitly require reading the previous catalog, comparing fresh observations, and exposing a deterministic dashboard triage view.

Fix:
Require every repeatable run to start from the prior catalog, execute the registered source/geography matrix, import and read back the new batch, report deltas, and use `getTechnicalHighlights` for the dashboard's public-signal ordering.

Avoid:
Call a run recurrent only when it can be re-executed through the delegated tool/import boundary. Keep personal fit outside Radar, do not schedule Radar implicitly, and never describe the deterministic top slice as a CV match score.

Affected modules or artifacts:
`Agent/core/external-job-search-coverage.md`, `src/lib/jobs/query.ts`, `src/components/radar-dashboard.tsx`

Last updated:
2026-12-03

## AG028 - Tool and format fallback rules were implicit

#36: Read command help before assuming flags or receipt fields. Use list all without --limit, check exit status before deduplication, and compare receipt written and rows with get job.lifecycle. Check alternate URLs against title, company and description. Aggregators can omit mandatory language or experience requirements. A worker missed a closure banner and a required skill. Read status and requirements together, even when the description is still visible. Check schema and actual observation time with offset before validation.

Category:
External operator tooling and delivery-format errors

Keywords:
authorized tools, installed skills, export format, PDF, fallback, app-first, manual reconstruction

Symptoms:
The project had an app-first delivery rule but did not explicitly state that discovery, profile reading, import, verification, and requested exports must use the authorized applications, installed skills, and repository scripts. It also did not define what to do when a requested exporter or the app is unavailable.

Root cause:
The delivery contract described the preferred destination but not the mandatory tool-selection gate or the fallback decision. That left room for an agent to improvise a chat list or an unverified file instead of checking the permitted tool path.

Fix:
Use the tool-first contract in `Agent/core/agent-tool-boundary.md`: verify the available app/skill/script path, keep Radar as the source of truth, use a matching exporter only after an explicit format request, and report a genuine blocker before proposing any fallback.

Avoid:
Do not hand-reconstruct offer records, claim a tool is unavailable without checking it, invent a PDF or spreadsheet when no format was requested, or silently downgrade app delivery to chat. If an export is needed, preserve provenance and validation evidence.

Affected modules or artifacts:
`AGENTS.md`, `Agent/core/agent-tool-boundary.md`, `Agent/error-memory/errors/INDEX.md`, requested export workflow

Last updated:
2026-12-03

## AG027 - A narrow shortlist was reported as broad market coverage

Category:
External job-search coverage errors

Keywords:
shortlist, coverage matrix, pagination, regional scope, source families, incomplete search

Symptoms:
The operator presented a narrow validated shortlist as if it represented the entire requested regional market, even though only a narrow role and direct-ATS slice had been reviewed.

Root cause:
The search stopped after a small set of attractive results. It did not complete the country, role-family, source-family, synonym, pagination, duplicate, stale, and blocked-source inventory required for a broad search.

Fix:
Read `Agent/core/external-job-search-coverage.md`, build the search matrix before ranking, query all selected registered sources, preserve raw batch counts, separate duplicates and eligibility exclusions, import the versioned batches, and report fresh, persisted, technical-match, and remaining-gap counts independently.

Avoid:
Never use a recommendation count as a market count. Do not say `all`, `complete`, or equivalent until the coverage matrix and pagination checks are complete. If only a shortlist was inspected, label it a shortlist and continue or disclose the missing rows.

Affected modules or artifacts:
`Agent/core/external-job-search-coverage.md`, `Agent/data/job-source-catalog.json`, `scripts/collect.ts`, `data/local/catalog.json`, `test_case.md`

Last updated:
2026-12-03

## AG026 - Search results were duplicated in chat after app delivery

Category:
External operator delivery-channel errors

Keywords:
app-first, chat output, PDF, catalog UI, delivery receipt, job results

Symptoms:
The operator successfully updated the Radar catalog but still presented the offer results as a chat list, making the conversation appear to be the primary product surface.

Root cause:
The run had no final delivery-channel gate separating execution evidence from the user-facing catalog. The operator treated a useful summary as permission to duplicate the result set in chat even though the user had requested the application as the delivery surface.

Fix:
Use Radar Laboral as the default delivery channel. After import and readback, point the user to the relevant app view and report only completion, bounded counts, source coverage, and gaps. Produce a PDF only when the user explicitly requests one.

Avoid:
Never paste the offer list into chat by default. Never call a PDF or a chat response the catalog. If the app view is not verified, keep the run `PARTIAL` or `BLOCKED` instead of presenting an unpersisted result.

Affected modules or artifacts:
`Agent/core/agent-tool-boundary.md`, `Agent/core/external-job-search-coverage.md`, `data/local/catalog.json`, Radar catalog routes

Last updated:
2026-12-03

## AG025 - Local filter was presented as a completed fresh search

Category:
External discovery and catalog-delivery sequencing errors

Keywords:
fresh search, local filter, CV profile, new offers, catalog import, false completion

Symptoms:
The operator changed the dashboard and explorer to show a technical projection of the existing local catalog, then described the result as if new public offers had already been discovered and reviewed.

Root cause:
The presentation layer was implemented before executing the required discovery -> delegated batch -> import -> readback sequence. The local filter was treated as the task outcome instead of as a later catalog view. The operator also failed to state that the local snapshot was from 2026-11-20.

Fix:
Run fresh permitted source queries through the delegated collection tool, retain each versioned batch, import the batches with the project importer, read `data/local/catalog.json` back, and report raw, unique, persisted, and technical-match counts separately. Keep the dashboard filter as a projection over the imported catalog, not as evidence of discovery.

Avoid:
Never call a catalog projection a fresh search. Before presenting completion, verify the catalog `updatedAt`, the discovery source count, the imported batch diagnostics, and the fresh-record count. If the source matrix or pagination is incomplete, label the run partial and disclose the gaps.

Affected modules or artifacts:
`src/lib/jobs/query.ts`, `src/components/radar-dashboard.tsx`, `scripts/collect.ts`, `scripts/agent-ingest.ts`, `data/local/catalog.json`, `test_case.md`

Last updated:
2026-12-03

## AG024 - Search results were delivered in chat instead of the catalog UI

Category:
External operator handoff and catalog delivery errors

Keywords:
job search, catalog UI, batch import, data/local/catalog.json, chat handoff, delivery contract

Symptoms:
The external operator produced a filtered job list in the conversation, but the Radar Laboral project did not show that result as the primary catalog view.

Root cause:
The handoff stopped after external discovery and chat reporting instead of completing the delegated batch, explicit Radar import, local readback, and rendered UI verification.

Fix:
Treat the task as incomplete until the versioned batch is imported, `data/local/catalog.json` is read back successfully, the technical filter is visible in `/`, and `/jobs?view=technical` can reopen the same catalog projection. Keep personal CV fit assessment outside Radar and expose only explicit technical and published-location criteria in the UI.

Avoid:
Never present chat output as the delivery artifact. The chat may summarize counts and validation; the project UI is the delivery surface. Do not store the CV, private profile, personal score, or application state in Radar.

Affected modules or artifacts:
`src/lib/jobs/query.ts`, `src/components/radar-dashboard.tsx`, `src/components/job-explorer.tsx`, `src/app/jobs/page.tsx`, `data/local/catalog.json`

Last updated:
2026-12-03

## Adaptive intake - Reference bank mistaken for interview length

Symptoms: user clarified that 53 general questions would be excessive and requested occupation-specific depth with a question-design helper.

Root cause: the previous protocol provided a broad reference bank but did not explicitly prioritize adaptive question selection or define the helper's question-design responsibility before follow-ups.

Fix/prevention: use the reference bank only to resolve missing material criteria; invoke an authorized lightweight read-only helper after occupation context is known, use targeted multiple choice, avoid repeats, and use lead fallback if delegation is unavailable. Do not equate question count with completeness. See `Agent/core/search-profile-questionnaire.md`.

Last updated: 2026-12-02
