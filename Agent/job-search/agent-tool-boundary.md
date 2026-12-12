# Agent-to-Tool Ingestion Boundary

## Purpose

Read this document when changing agent orchestration, external ingestion, batch creation, import commands, or the boundary between source discovery and Radar Laboral. It is the canonical owner of the current agent/tool hand-off.

## Mandatory ownership

- The specialized agent owns the request, source discovery using its own authorized tools, verification, relevance and explicit selection of offers for storage. No Radar provider client or scraper is permitted.
- The specialized agent may prepare the selected JSON input and must use the offline versioned tool for technical normalization, deduplication and import. It must never invent missing facts or edit the catalog directly.
- The ingestion tool owns parsing, formatting, field mapping, batch creation, and technical diagnostics. Its output is a versioned catalog batch with provenance.
- Radar Laboral owns only the import boundary, storage-integrity validation, catalog deduplication, local persistence, and catalog presentation.

## Canonical flow

```text
specialized agent
  -> permitted external source access, verification and agent selection
  -> offline processing tool/script
  -> versioned catalog batch
  -> explicit Radar import
  -> validation and deduplication
  -> data/local/catalog.json
  -> catalog UI
```

## Individual and delegated operation

Follow the operator skill's mandatory per-run execution-mode question and concurrency gate. The external lead may distribute source research, verification and explicit in-scope selection to lightweight external workers. Workers use separate ignored staging/receipt paths and existing authorized tools; after verified cross-process safety they may write through the same CLI, never directly to the catalog. Until then the lead serializes imports. This is external delegation, not Radar-side orchestration. Workers never delete records. The lead reconciles actual receipts, coverage and final catalog status. See the operator skill for maintenance boundaries and pending commands.

## App-first delivery contract

- A job-search request is delivered in Radar Laboral by default. The operator must run the registered source search, import and read back the catalog, then leave the filtered result available in the relevant Radar view before closing the task.
- The chat response is an execution receipt only: it may state that the run completed, give bounded counts, identify coverage gaps, and link to the app or project evidence. It must not reproduce the offer list unless the user explicitly asks to see the results in chat.
- A PDF is an optional export and must be created only after the user explicitly requests a PDF. Never treat a PDF or a chat list as a substitute for the catalog UI.
- When import, readback, or rendered UI verification fails, report `PARTIAL` or `BLOCKED` and keep the result out of the completion claim; do not paste an unpersisted shortlist into chat.
- Every broad run consults relevant registered sources and additional permitted sources; distinguish verified sources, manual-review candidates and leads. Compare raw, unique, new, discarded, duplicate, and technical-match counts before presenting the app view.

## Tool-first and format fallback

- Use the authorized connected applications, installed skills, and repository scripts for discovery, profile reading, batch processing, import, verification, and export. Do not manually reconstruct catalog rows or claim that a tool is unavailable before checking the permitted tool path.
- Radar's persisted catalog and UI remain the source of truth. An export format is an adapter over that verified catalog, never a second source of truth.
- When the user explicitly requests a format, use the corresponding available skill or tool (for example a PDF/document or structured data export) and preserve offer URLs, source provenance, observation time, and bounded diagnostics.
- When no format is specified, keep delivery in the application. Do not invent a PDF, spreadsheet, attachment, or chat list.
- If the application or requested exporter is genuinely unavailable, report the exact blocker and offer a clearly labeled fallback only after explicit user direction. Never silently downgrade an app delivery into chat output.

Radar must not fetch source pages, call job APIs, scrape, enrich, rank, interpret, or start a search from any UI, HTTP route, runtime or CLI. A local filter over already stored offers is presentation behavior, not external search.

Before external discovery, the specialized agent reads `Agent/job-search/source-discovery-rules.md` and `Agent/data/job-source-catalog.json`. That Agent-owned registry stores public search URLs, API/feed templates, location profiles, source status, and access rules only. It does not authorize Radar to fetch sources, and it never stores CVs, identity, credentials, messages, or application state.

This boundary does not authorize an embedded model provider. Do not add an OpenAI SDK, another LLM SDK, a prompt pipeline, or an autonomous agent runtime to Radar. ChatGPT/Codex remains an external operator with separately authorized project and tool access.

## Batch boundary

The batch must contain only catalog data and technical provenance. It must not contain CVs, personal career history, applicant identity, credentials, message bodies, private files, or application state. Unknown private annotations are rejected or discarded at the import boundary according to the batch contract.

The import path must be explicit, reproducible, idempotent, and testable. Keep source URLs, external identifiers, observation times, origin, and bounded diagnostics. Report collection, batch creation, import and persistence separately. Live collection requires current source evidence; persistence requires a successful import and local read-back. A batch generation or import timestamp is not a source observation. Follow the freshness and coverage evidence rules in `source-discovery-rules.md`; do not present historical reimports as new discoveries. The external search evidence/coverage validation belongs to #36. Use existing ignored artifacts; no new internal workflow engine.

The canonical operator manual is `.agents/skills/radar-laboral/SKILL.md`. Use its documented CLI help/schema and `validate`, `save`, `refresh`, `list`, `get`, `stats`, `close` commands; do not inspect implementation for ordinary operation. Save rejects already known URLs, even tracking variants and stored aliases. Refresh needs a newer observation and preserves identity and known facts. Local active status is an evidence-age/expiry policy, not a web availability claim. Preserve the archive. The client reads persisted records and source links back and reports per-row original URL, dates and disposition. Full local runtime validation and legacy removal remain pending #41.

A search request authorizes ordinary in-scope local import unless the user opts out. Capture and checkpoint permitted observations during discovery; keep rejected records and reasons in ignored run files. No direct catalog edits or demo fallback. Completion still requires actual discovery coverage and successful read-back of agent-approved results (or explicit no-save request). If a tool is blocked, report PARTIAL and preserve permitted evidence.

## Compatibility rule

Existing internal collectors, connectors, scraping helpers, manual collection routes and provider SDKs are confirmed scope drift and pending safe retirement in #41. Do not invoke or extend them. Preserve existing data and offline readers only as needed. The permanent product mission in AGENTS.md overrides historical examples. Do not build an orchestration engine or new provider integration.

## Foundation rule

Every task touching this boundary must follow the repo-discoverable `agent-context-foundation` skill at `.agents/skills/agent-context-foundation/SKILL.md`, route context through `Agent/README.md` and `Agent/INDEX.md`, record meaningful errors, and validate actual behavior before closeout.
