# Security And Ownership

## Purpose

Route security, connector, persistence, and ownership rules.

## Rules

- Owner: Radar Laboral for batch import, storage-integrity validation, persistence, and display. The specialized agent/tool owns external discovery and raw-result processing. Every change must explain which side of this boundary it serves.
- Do not commit secrets, tokens, passwords, private resumes, personal data, or service-role keys.
- Use public APIs and explicitly authorized sources. Apify remains disabled and must not be executed.
- Validate the delegated batch with Zod, preserve the original URL, and deduplicate before persistence. Raw-result processing belongs to the delegated tool, not to model output or a Radar UI route.
- Keep provider failures, rate limits, and Retry-After handling in the delegated tool; Radar records bounded diagnostics from the imported batch.
- Keep the app local; do not add account, login, billing, analytics, or public deployment flows.
- Do not add CV, Gmail, Drive, personal scoring, application sending, autonomous application tracking, bridge, cron, or scheduled collection. Technical search criteria, explicit selections, and minimal verified external statuses remain catalog concerns when implemented without private applicant data.
- Do not add Radar-side provider calls, scrapers, enrichment, ranking, or UI-triggered external searches without an explicit scope change.
- Keep source, method, and provider separate. LinkedIn is a target source with no verified authorized collector; Apify is an execution provider with Actor-specific cost and permission gates, not a source.
- Legacy data must be inspected before removal. Compatibility code cannot make personal evaluation active again.
- Subagents stay in assigned scope and use existing session permissions.
- Do not claim real persistence or external tool usage without observed evidence.

## Responsibility details (subordinate to permanent product mission)

**Radar Laboral ONLY validates, deduplicates, stores in an ignored local catalog file, and displays job advertisements on demand in Next.js.** A specialized agent owns source discovery and ingestion coordination. The agent MUST delegate data processing to a dedicated tool or script instead of manually transforming records. Radar is a private local job listing catalog, NOT a job application manager or AI career assistant.

- App responsibilities: accept a versioned batch produced by the delegated ingestion tool, validate catalog fields, preserve job/source provenance, deduplicate, persist ignored local JSON in `data/local/`, and display the catalog.
- Specialized agent/tool responsibilities: discover public offers through permitted external tools, select offers, transform the approved input into the versioned catalog batch, and report technical ingestion diagnostics. The agent coordinates this work; it does not manually process the records.
- Outside the app, ChatGPT handles the user's CV, private career history, personal job-fit assessment, interview/application messaging, and submitting applications when explicitly requested and tools allow. These are NOT requirements for this repository.
- Never build CV upload/selection, Google Drive/Gmail connectors, application sending or autonomous application workflows, personal scoring, agent-to-localhost bridges, or autonomous application tracking. Never store private resumes/contact data or job application credentials in the app or Git. A verified external status is catalog metadata, not a submitted application.
- Do not embed an OpenAI SDK, another model-provider SDK, an LLM prompt pipeline, or an autonomous agent runtime in Radar. ChatGPT/Codex is an external operator that may use the project and its authorized tools; Radar only stores and displays the resulting catalog data.
- Existing legacy evaluation/application fields or scripts are NOT new product requirements. Simplify/remove only with safe migrations, tests, and no user-data loss.
- No periodic collector, cron, scheduled GitHub Actions collection, or Apify charges. GitHub Actions is not part of the product or normal testing policy; an explicit user authorization may allow a bounded synthetic technical QA run on main only. It cannot replace required local/real-host evidence. Apify is public reference knowledge only; no SDK or Actor execution in Radar.
- Source of truth is the permanent mission in root AGENTS.md. Active work is #41 (client and technical QA), #36 (external live-search validation) and #37 (public source knowledge). Historical closed epics and issues are not implementation authority. Scope changes require explicit user direction; never infer them from old issues or docs.

### Mandatory agent-to-tool ingestion boundary (2026-11-30)

- All offer content and external ingestion are initiated by the specialized agent, not by the Radar UI or normal Radar runtime.
- The specialized agent MUST route raw source results through a dedicated, versioned tool/script for parsing, formatting, validation preparation, and batch creation. It MUST NOT hand-edit normalized rows or perform ad hoc record processing in model output.
- Radar MUST receive only the resulting catalog batch through an explicit import boundary. It may perform storage-integrity validation and deduplication before persistence, but it must not fetch, scrape, enrich, rank, or interpret external offers.
- The canonical flow is `specialized agent -> delegated ingestion tool -> versioned batch -> Radar import -> local catalog -> catalog UI`.
- Provider connectors and internal collection were removed; POST /api/collections/run is a disabled compatibility response (410).


### Mandatory responsibility gate - every task, issue and subagent

Before writing code or accepting an implementation request, explicitly name the **owner** and verify the requested work is within the catalog. A user request to find jobs is an external-agent operation under the fresh-search manual, not a request to add a Radar feature:

| Work | Owner | Repository action |
| --- | --- | --- |
| Fetch public job offers using allowed APIs, feeds, or permitted site extraction | Specialized agent through a delegated tool | Radar does not fetch; it accepts the resulting batch |
| Process raw results into the versioned catalog batch | Delegated ingestion tool/script | REQUIRED; the agent must not manually transform records |
| Validate the delegated batch, deduplicate, record sources, persist the local catalog | Radar Laboral | ALLOWED as storage-integrity work; field processing belongs to the tool |
| Render accurate job postings, technical filters, original links, run errors | Radar Laboral | ALLOWED |
| Save technical search criteria and start an external search | Specialized agent/tool | Radar may store provenance only; no UI or HTTP search trigger |
| Persist an explicit offer selection or external status | Compatibility only | Do not extend the active catalog-only flow |
| Read/select/attach CV, access Gmail/Drive, store applicant identity | ChatGPT outside this repository | FORBIDDEN |
| Personalized job-fit evaluation, ranking against career history, AI percentages | ChatGPT outside this repository | FORBIDDEN |
| Apply to jobs, send messages/forms, or run application workflows | ChatGPT outside this repository | FORBIDDEN |
| Connect ChatGPT to localhost or transfer applicant data for applications | Out of catalog scope | FORBIDDEN |

**Required preflight in every issue and implementation report:** `Owner: Radar Laboral`; `Reason: <which collecting/storing/displaying need this serves>`; `Out-of-scope check: no CV, Gmail/Drive, personal scoring, application sending, recurring scheduler, or live Apify/credits`. If an implementation request would embed external-agent responsibilities in Radar, do **not** build it here. When the user asks the specialized agent to find jobs, perform the external-agent operation with authorized tools instead of redirecting the user or treating it as out of scope. This applies to subagents and overrides older instructions or examples.

**Required before closing any affected implementation or scope-changing task:** inspect diff, routes, JSON schema, UI text, and tests for accidental scope drift. Document whether old evaluation/application fields are inert compatibility only and avoid destructive cleanup. Use precise labels: an **oferta laboral** is a listing; a **postulación** is a submitted action and is not a Radar Laboral record. Add/maintain executable regression checks where appropriate. See [scope guard #15](https://github.com/TheBaiter/radar-laboral/issues/15).
