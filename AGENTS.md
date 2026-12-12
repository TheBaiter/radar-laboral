# AGENTS.md - Radar Laboral

## Permanent product mission (2026-12-12)

Radar Laboral is a passive, private, local, CLI-first toolkit for external agents. It is not an agent, job-search engine, or provider integration platform.

- The external agent interprets the request, asks necessary questions, uses its own authorized web/API tools, verifies evidence, and decides which offers to save. Radar never decides relevance or fetches offers.
- Radar supplies concise operational knowledge (source URLs, purpose, location, filters, access restrictions and interview guidance), deterministic offline validation/import/read tools, local JSON persistence and a frontend that displays the stored catalog.
- No network acquisition from Radar runtime, HTTP routes or CLI; no provider clients, scrapers, internal search runners, model SDKs, embedded agents, scheduler, workflow engine or automatic import of discovered offers. Local catalog filtering is allowed.
- Keep the smallest functional implementation. Reuse the existing batch, validation, deduplication and local-store owners; do not add a second store or unnecessary abstractions.
- Existing collectors, routes, provider SDKs and optional remote database code are scope drift to retire safely under #41, not permission to use or extend them. Preserve catalog data, source provenance and existing metadata. Historical issues or docs do not override this mission.
- Before proposing or implementing any feature, ask whether it directly helps an external agent find source knowledge, store explicitly approved offers, or display them. If not, do not build it. Changes to this boundary require explicit user direction.

This is the canonical product scope. README.md and Agent/README.md summarize it; the details in Agent/ are subordinate. Record recurrence of internal collection or automatic persistence in Agent/development/error-memory/pending/ and add a verified regression guard when implementation changes.

## External agent execution and catalog maintenance (standing rule)

The operator skill owns the detailed solo/parallel search and maintenance contract. Before each new search run, ask once for individual vs external subagent execution unless explicitly selected for that run; use suitable lightweight workers where available and authorized. The lead owns intake, scope, source allocation, relevance and final receipts. The CLI owns deterministic local data handling: validation, dedupe, storage, dates, status, lookup, counting, filtering and explicit authorized maintenance. Do not make the agent manually manipulate catalog JSON or add internal agent orchestration to Radar.

External workers can use the shared CLI only within their assigned scope and existing permissions. Use distinct ignored staging files. Same-version local Windows writers passed TC-CLI-PARALLEL. Follow the operator skill's concurrency gate elsewhere. Use list/stats for tag and date queries. No worker deletion, automatic or unapproved purge. Age is not closure. The lead may use cleanup preview and cleanup apply only after explicit approval of the exact preview, local backup, and verified local runtime tests. Keep identity suppression and protect bookmarks, selections, statuses and ambiguous rows. Do not use old writers that drop the suppression metadata. Frontend access is not required to be loopback-only; do not impose a network restriction merely because the storage is local. Keep private files outside UI and preserve existing write safeguards.

## Private local user workspace

`usuario/` at the checkout root is a local, Git-ignored directory for the external agent, not part of the Radar runtime or shared Agent instructions. It is absent from a fresh clone and must not be committed, even as an empty placeholder. The agent may create it when an authorized personalized task needs it. One checkout and its local catalog belong to one user's working context; different people must use isolated checkouts/workspaces and catalogs. Never reuse another person's interview or search results.

- Shared Git: generic instructions, reusable anonymized engineering/search lessons, synthetic fixtures, public source URLs and objective source metadata, code and tests. No named user, personal career facts, actual interview answers, personal role/salary/location defaults, search history, private file paths, or personal results in tracked files, issue text or commit messages.
- Local only: `usuario/Entrevista-laboral.md` (confirmed current interview), `usuario/Pre-entrevista.md` (draft), `usuario/memoria.md` (optional private preferences/corrections), `usuario/historial/` (optional private revisions and search notes). Existing ignored `data/local/`, `data/agent-staging/` and `data/agent-runs/` hold the catalog, staging and run evidence. CVs may remain at an authorized external location or be supplied privately; do not copy CVs without a need. Never store credentials in Markdown.
- Before a personalized search, inspect the authorized current checkout's `usuario/` and read only relevant existing files. Recover confirmed interview criteria before asking questions; if missing, consult authorized context or interview. Create the minimal needed file, read it back, and reuse it next time. Existing authorized external interview files may be used or migrated locally without deleting originals. Do not read personal files for engineering or public-source research.
- Before any private write, confirm the destination is inside the ignored private directory (or an authorized external private directory), is not a symlink escape, and is not tracked. On a local Git checkout use `git check-ignore --no-index -- usuario/Entrevista-laboral.md` and `git ls-files -- usuario/`; the latter must return no paths. Before every commit inspect staged paths and diff, including new files and sensitive content; never force-add ignored data. If the check fails, stop the private write/commit and report the blocker. Git ignore is not encryption, access control, or a retroactive purge of Git history.
- Regional registries and role tags describe objective coverage and examples, never the active user's preferences. Do not infer a person's goals from public source metadata, previous example searches, or the checkout owner's identity. Personal search evidence stays local; only generalized prevention and verified public source facts may be shared.

The first Husky pre-commit gate is `npm run validate:privacy` (Node/Git only), followed by `npm run test:privacy`. The guard inspects all indexed paths and staged contents, rejects forced private files, recognized personal fields, selected credential assignments and private run metadata in Agent/data/, and fails closed if Git inspection fails. Do not disable hooks, use HUSKY=0 or --no-verify, or force-add personal files. No private values are printed. Content detection is heuristic, not a complete DLP system: review staged diffs for free-form personal details and renamed binary documents. Local hooks do not run on direct GitHub API/web commits or retroactively purge history. Remote writers must enforce the same privacy policy independently.

## Mandatory context selection - read before acting

For any job-search, interview, catalog read/write or public source operation, read `.agents/skills/radar-laboral/SKILL.md` as the operator manual after the shared entry files. Its commands, schema and routing are authoritative for routine use. Do not read application source or package internals merely to run the CLI; consult `help` and `schema`. For development, use the existing foundation skill and `Agent/development/INDEX.md`; consult the operator skill only when changing its contract. No recursive project scan.

Choose the domain from the user's requested action, not from the agent's name or the fact that a repository is open. Do not recursively read Agent/ or both domain trees.

Always read these four complete shared entry files, in order: root README.md, AGENTS.md, Agent/README.md, Agent/INDEX.md. Then use this exclusive routing table:

| Requested task | Mandatory domain | Do not load for this task |
| --- | --- | --- |
| Add/fix/remove a feature, edit code, CLI, UI, storage, tests, dependencies, or project instructions | Agent/development/INDEX.md and its error index and pending/INDEX.md; relevant development documents and actual affected code | Agent/job-search/ history, interview files, broad source registries unless a specific contract or fixture is necessary |
| Find new jobs or reverify previous offers for a user | Agent/job-search/INDEX.md and its error index and pending/INDEX.md; interview, source-discovery, coverage, tool and import instructions; relevant source registry | Agent/development/ history, UI/design rules, engineering review or build/test inventory |
| Interview or update search preferences only | Agent/job-search/INDEX.md and its error index and pending/INDEX.md; interview guide and authorized private Markdown/CV context | Development tree, source research and imports unless requested |
| Discover or update public source URLs/knowledge (no code changes) | Agent/job-search/INDEX.md and its error index and pending/INDEX.md; source-discovery guide and relevant JSON registry | Development history, private interview, unrelated local-employer registry |
| List/read already stored catalog or filter historical offers without rechecking availability | Agent/job-search/INDEX.md and its error index and pending/INDEX.md; tools and applicable read/import contract | New interview, live source research, development history |
| Mixed work or an actual defect found during a search | Finish or checkpoint the current action; explicitly switch domain for the required action | Unrelated history from either domain |

The active domain's error index is `error-memory/errors/INDEX.md`; its pending index is `error-memory/pending/INDEX.md`. Read the index once and open only relevant pending files; every file and index row must link a real owning issue. Read the applicable routed documents in full, not every file in the selected folder. A direct cross-domain contract reference is allowed only if required by the current action; it does not authorize reading the other domain's entire index/history or accessing private user data. Ordinary search, interview, catalog reads and public source knowledge maintenance are operational work, not client development. They do not trigger engineering subagent review, Husky, lint, typecheck, unit/coverage/build tests, visual-design skills, or changes to test_case.md merely because they use an existing CLI or update public source knowledge. If actual code/contract changes are required, switch to development and apply its checks. If committing a tracked public registry update, the repository's existing Git hooks still apply; never bypass them. This does not require reading unrelated engineering context. Record only anonymized reusable operational errors in shared job-search memory and engineering errors in development memory. User-specific corrections and actual searches belong in ignored usuario/ or data/agent-runs/.

Use Agent/data/ only for relevant public source knowledge; Agent/tools/ contains existing scripts and compatibility routing, not a second instruction tree. Agent/core/ and Agent/error-memory/ are legacy pointers, not a third context. The .agents/skills/ directory contains host-discoverable skills, not user interview or project error history. Load only the skills applicable to the action. Do not create a competing CODEX.md or AGENT.md; AGENTS.md is the canonical entry.

## Read first - non-optional operating rules

These are mandatory instructions, not suggestions. Apply every rule relevant to the task, including routed documents and delegated work. A rule that is not applicable must not become an unnecessary step. Never silently skip a required step because a tool is inconvenient, because results were found, or because time/context is limited. Respect higher-priority instructions, explicit user scope, permissions, privacy and source access restrictions. If a required step is genuinely blocked, state the exact blocker, preserve all permitted work already completed, continue with safe independent steps, and mark the affected outcome PARTIAL or BLOCKED. Do not claim compliance without evidence.

For a user request to find job offers, the following order is mandatory:

1. Follow the mandatory context selection above and enter the job-search domain only. Read the complete applicable interview, search and tool instructions. Inspect authorized prior interview Markdown, CV and confirmed context before asking questions. Follow `Agent/job-search/search-profile-questionnaire.md`: a new user receives a broad adaptive interview (a compact minimum if the user prefers); reuse a ready unchanged interview without repetition. Resolve material gaps, save/verify the private Markdown, and define the search scope before discovery. Do not ask the user to explain the procedure.
2. Read the Radar operator skill and `Agent/job-search/tools.md` before researching; use the documented CLI help/schema, not source-code spelunking. Identify the available capture, processing, import and read-back paths and whether the private local staging/catalog is writable. A search request authorizes the ordinary in-scope local catalog import when the host permits it, unless the user explicitly asks not to save. It does not authorize applications, paid access or new external integrations.
3. Plan roles, geography (city, province/state, country, remote hiring eligibility), languages, constraints and relevant source families. Read `Agent/data/sources/INDEX.md`, then only relevant category pages or bounded `radar sources` results; select actual source/search URLs and discover additional relevant sources online. Execute fresh, broad discovery using the agent's own authorized internet tools. Prefer permitted search result lists, job-board filters, public APIs/feeds and company ATS list endpoints over one-page-per-offer navigation. Use independent web research and registered sources together. Extract the relevant permitted result set once per list/page/batch, then selectively verify details that are missing or ambiguous. Do not crawl entire portals or evade access limits.
4. Capture and checkpoint each productive source pass as it happens, using the existing delegated tools and ignored private staging. Do not leave the only copy of discoveries in a model context, browser tab or final chat message. Reuse a suitable existing tool; if none fits, implement and test the smallest reusable external helper within the allowed scope, or explicitly record the tool gap and preserve permitted evidence in a recoverable artifact.
5. Verify freshness and relevance externally, explicitly select the offers to save, actually execute local offline processing scripts and import commands when the host permits, and read the actual local catalog back after import. A script proposed but not executed is not processing. Reconcile captured, excluded, duplicate, pending, processed and stored records. No silently discarded offers, fabricated dates, direct catalog JSON edits, demo substitution or historical replay.
6. Finish with evidence, not intent. Report search coverage, current verified/new/reverified offers, actual staging artifacts, import and read-back results, and any pending records or blockers. A search is not end-to-end COMPLETE if agent-approved offers remain unsaved without an explicit user opt-out. Unselected leads stay out of the catalog; record material exclusions when useful. Never report a write as successful merely because a file was prepared, a command was planned or the importer returned a count.

The detailed search, capture, coverage and completion procedure lives in `Agent/job-search/source-discovery-rules.md`; the processing/import boundary lives in `Agent/job-search/agent-tool-boundary.md`. Historical catalog reads and application requests are distinct operations. Radar remains a local catalog, not the external search agent.

## Agent Context Foundation - standing bridge

For every task, apply the shared entry and domain selection above. For repository engineering, review, testing, documentation maintenance, delegation, resumed work or handoff, also apply this foundation bridge:

1. Read the complete root `README.md` and this `AGENTS.md`, then the complete `Agent/README.md` and `Agent/INDEX.md`. Read all applicable routed documents in full; do not substitute a previous chat summary.
2. Select `Agent/development/INDEX.md` for engineering or `Agent/job-search/INDEX.md` for job-search operations. Read that domain's error index and pending/INDEX.md; open only matching details. Do not load or write the other domain's memory unless the actual task switches. Cross-reference distinct failures instead of duplicating them.
3. Use the installed `agent-context-foundation` skill at `.agents/skills/agent-context-foundation/SKILL.md`, even when the user does not name it. The older `Agent/skills/agent-context-foundation/` copy is retained only as a vendored compatibility mirror.
4. Route detailed context through `Agent/`; do not create a competing project instruction tree.
5. Classify first: planned implementation stays only in its owning issue. Record meaningful agent mistakes, user corrections and concrete missing required verification in the active domain's pending/ folder; reuse matching files and group related checks without losing criteria, with a verified real issue URL and one index row per file; reconcile current and relevant inherited entries against the permanent product mission before closeout, following `Agent/README.md` (Instruction and memory lifecycle). Verify the actual change; remove resolved/superseded notes with evidence, and retain genuine blockers only. Explicit memory audits may reconcile both domain queues separately. Re-read affected instructions before closeout.

This bridge is mandatory for this repository. If the skill cannot be loaded, follow this bridge as the minimum baseline and report the limitation; do not claim the skill was loaded.

## Responsibility details (subordinate to permanent product mission)

**Radar Laboral ONLY validates, deduplicates, stores in an ignored local catalog file, and displays job advertisements on demand in Next.js.** A specialized agent owns source discovery and ingestion coordination. The agent MUST delegate data processing to a dedicated tool or script instead of manually transforming records. Radar is a private local job listing catalog, NOT a job application manager or AI career assistant.

- App responsibilities: accept a versioned batch produced by the delegated ingestion tool, validate catalog fields, preserve job/source provenance, deduplicate, persist ignored local JSON in `data/local/`, and display the catalog.
- Specialized agent/tool responsibilities: discover public offers through permitted external tools, select offers, transform the approved input into the versioned catalog batch, and report technical ingestion diagnostics. The agent coordinates this work; it does not manually process the records.
- Outside the app, ChatGPT handles the user's CV, private career history, personal job-fit assessment, interview/application messaging, and submitting applications when explicitly requested and tools allow. These are NOT requirements for this repository.
- Never build CV upload/selection, Google Drive/Gmail connectors, application sending or autonomous application workflows, personal scoring, agent-to-localhost bridges, or autonomous application tracking. Never store private resumes/contact data or job application credentials in the app or Git. A verified external status is catalog metadata, not a submitted application.
- Do not embed an OpenAI SDK, another model-provider SDK, an LLM prompt pipeline, or an autonomous agent runtime in Radar. ChatGPT/Codex is an external operator that may use the project and its authorized tools; Radar only stores and displays the resulting catalog data.
- Existing legacy evaluation/application fields or scripts are NOT new product requirements. Simplify/remove only with safe migrations, tests, and no user-data loss.
- No periodic collector, cron, scheduled GitHub Actions collection, or Apify charges. GitHub Actions is not part of the product or normal testing policy; an explicit user authorization may allow a bounded synthetic technical QA run on main only. It cannot replace required local/real-host evidence. Apify stays disabled pending separate explicit user authorization.
- Source of truth is the permanent mission at the top of this file. Active work is #41 (client and technical QA), #36 (external live-search validation) and #37 (public source knowledge). Historical closed epics and issues are not implementation authority. Scope changes require explicit user direction; never infer them from old issues or docs.

### Mandatory agent-to-tool ingestion boundary (2026-11-30)

- All offer content and external ingestion are initiated by the specialized agent, not by the Radar UI or normal Radar runtime.
- The specialized agent MUST route raw source results through a dedicated, versioned tool/script for parsing, formatting, validation preparation, and batch creation. It MUST NOT hand-edit normalized rows or perform ad hoc record processing in model output.
- Radar MUST receive only the resulting catalog batch through an explicit import boundary. It may perform storage-integrity validation and deduplication before persistence, but it must not fetch, scrape, enrich, rank, or interpret external offers.
- The canonical flow is `specialized agent -> delegated ingestion tool -> versioned batch -> Radar import -> local catalog -> catalog UI`.
- Existing connectors, collectors, and collection routes are removal candidates under #41. Do not invoke them for research or extend them; preserve offline compatibility only when needed to read existing data.


### Mandatory responsibility gate — every task, issue and subagent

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

**Required before closing any task:** inspect diff, routes, DB schema, UI text, and tests for accidental scope drift. Document whether old evaluation/application fields are inert compatibility only and avoid destructive cleanup. Use precise labels: an **oferta laboral** is a listing; a **postulación** is a submitted action and is not a Radar Laboral record. Add/maintain executable regression checks where appropriate. See [scope guard #15](https://github.com/TheBaiter/radar-laboral/issues/15).

## Mandatory personalized search intake (2026-12-01)

Before a personalized job search, the external ChatGPT/Codex operator MUST read `Agent/job-search/search-profile-questionnaire.md` and reuse accessible confirmed criteria first. A short explicit search request confirms unchanged ready criteria; do not repeat the interview or regenerate its file. Resolve only material gaps and contradictions with the targeted adaptive interview and authorized question-design helper when supported. Always persist and read back the private interview Markdown after a new or materially updated interview (or when sufficient confirmed criteria exist but the file is missing). Recover its authorized location first on later sessions. Do not repeat unchanged ready interviews. Keep incomplete drafts distinct. Do not invent preferences or proceed with unresolved material scope conflicts. This is an external-agent procedure only; Radar runtime, catalog and Git never store private interview data.

## Current delivery priority — delegated ingestion phase (2026-11-30)

**Current user decision:** the specialized agent owns external discovery and must delegate ingestion processing to a dedicated tool/script. Radar Laboral receives the resulting batch, preserves provenance, validates storage integrity, deduplicates, persists the local catalog, and displays it. Do not make Radar a second collector.

**Default delivery channel:** after a fresh search is imported and read back, present the filtered result in Radar Laboral (`/` or the relevant `/jobs` view). The chat is an execution receipt only; do not paste the offer list there unless the user explicitly asks for chat output. Create a PDF only on an explicit PDF request.

**Mandatory search-run gate:** for every new job-search request, follow the installed `agent-context-foundation` skill and `Agent/job-search/agent-tool-boundary.md`: use the authorized applications, skills, and repository scripts; read the profile/search contract; consult relevant registered sources and discover additional permitted sources with the agent's own tools; isolate external access failures; explicitly select offers and use offline versioned batches; import and read back `data/local/catalog.json`; compare fresh versus existing records; and verify the app view before reporting completion. A local filter alone is never evidence of a new search.

- Prior internal data-acquisition plans are superseded. #36 owns fresh external search, coverage and operational verification; #37 owns public source knowledge; #41 owns the offline client and its technical QA. Do not create a new issue for an already covered task. Close obsolete or superseded tasks with a reason and a pointer to the active owner.
- Use one explicit, versioned batch contract and one tested Radar import boundary. Keep counts for received, valid, discarded, duplicate, persisted, and failed records.
- Retire internal acquisition entry points and their dependencies after dependency/data audit and regression testing. Until removed they are prohibited in normal operation.
- Operator/application issues #20 and #29 are closed as outside the active Radar backlog, not completed. Preserve historical guidance; resume only as an external task when explicitly requested. ChatGPT and Codex do not automatically inherit each other's app/localhost access.
- No cron, background monitoring, paid Actors, embedded AI/SDK integration, outbound emails, application submissions, or UI-triggered external searches under this phase.

## First-read contract

- Read this file and `Agent/README.md` before any important task.
- Treat this file as the canonical repository contract.
- Use `Agent/INDEX.md` to route task-specific context; do not bulk-load `Agent/`.
- Read `Agent/ui-plan.md` for UI, UX, accessibility, responsive, copy, or visual QA work.
- Read `Agent/job-search/local-agent-workflow.md` only for a job-search workflow or when changing the specific local catalog hand-off/retention contract; do not load search context for unrelated engineering.
- Read the active domain's error index first when known errors or command failures are relevant.
- For a local-employer or nearby job search, consult `Agent/data/sources/INDEX.md` and `radar sources --kind employer` with relevant locality tags before discovery; update only when reusable public source knowledge changes. Do not load it for unrelated searches or engineering.
- Before every live job search or source expansion, read `Agent/job-search/source-discovery-rules.md` and `Agent/data/sources/INDEX.md`; choose relevant pages or use the bounded `radar sources` CLI. Do not load complete registry JSON or implementation code for routine search. Canonical JSON and legacy ATS data remain unchanged; edit their owning records only for verified public knowledge, regenerate views with `npm run sources:index`, and check with `npm run sources:index -- --check`. Preserve access statuses.
- Record only reusable errors at the end of meaningful work. Store root cause and fix, never raw logs or secrets.

## Agent context foundation

- The repository uses `$agent-context-foundation`, maintained by TheBaiter.
- The canonical install source is `TheBaiter/agent-context-foundation`.
- The repo-discoverable skill is `.agents/skills/agent-context-foundation/SKILL.md`; read it for repository maintenance and agent-context tasks.
- If the repo-discoverable copy is missing or stale, reinstall it from `TheBaiter/agent-context-foundation` before continuing and report the limitation if installation is blocked. Keep the vendored compatibility mirror under `Agent/skills/` synchronized when it is intentionally retained.
- Keep agent docs short, task-routed, English, and ASCII-only. Add new guidance only when it prevents repeated context loading or errors.

## Permanent skills

- `$agent-context-foundation` is required for agent documentation, routing, error memory, reusable tools, and Codex customization.
- `$intensive-ui-questioning` is required for visible frontend changes or reviews. Read `the installed intensive-ui-questioning SKILL.md in the current host's skill directory` and run its preflight/router.
- `$frontend-design` is required when creating or redesigning a visual surface. Read `the installed frontend-design SKILL.md in the current host's skill directory` before choosing visual direction.
- `$vercel:verification` is required for end-to-end validation of server, API, data, environment, and rendered output.
- `$vercel:react-best-practices` is required when creating or reviewing multiple TSX/React files.
- If a required skill cannot be read, report `PARTIAL` or `BLOCKED`; do not recreate its rules from memory.
- Subagents must use the session permissions already granted, work within their assigned scope, and return concrete evidence.

## Project rules

- Keep Next.js App Router, strict TypeScript, React, and Tailwind.
- This project uses Next.js 16. Read the relevant guide in `node_modules/next/dist/docs/` before changing Next.js behavior.
- This is a private local tool, not a public production service. Do not add public deployment, marketing, analytics, billing, or hosted-service assumptions.
- Do not add accounts, login, sign-up, password recovery, user sessions, role management, authentication UI, CV storage, or identity/personal career profiles. Technical search criteria are allowed when they contain only catalog filters and source/method choices.
- Apify is frozen for this delivery: never execute Actors or consume credits. Keep the adapter disabled until a separate, explicit user request authorizes live usage. Keep all credentials out of Git.
- Never commit `.env.local`, secrets, private resumes, personal data, API keys, service-role keys, or credentials.
- An explicit job-search request is the demand to execute the full authorized search, delegated ingestion and local persistence workflow, unless the user explicitly excludes saving. The agent must not wait for a redundant request to store the results. Radar Laboral imports the resulting batch, validates storage integrity, deduplicates, stores, and shows offers; it does not embed an external collector, a UI search trigger, an AI reviewer, CV workflow, application flow, cron, periodic polling, scheduled tasks, or GitHub Actions-based acquisition.
- Validate the delegated batch with Zod and deduplicate it before persistence. Field mapping, formatting, enrichment, and semantic normalization belong to the delegated tool.
- The delegated ingestion tool must isolate provider failures and respect rate limits and 429 responses; Radar records only bounded diagnostics from its imported batch.
- Use `apply_patch` for source and documentation edits. Keep changes small and traceable.

## Modular, scalable, and intent-first design

- Design every feature as modular, testable, and scalable from the first change. Prefer small cohesive functions, explicit contracts, clear ownership, and composition over duplicated logic or premature abstractions.
- Before adding a function, component, route, state, label, or visual pattern, verify that the capability does not already exist and that the addition is not repetitive, redundant, ambiguous, or owned by another module.
- Every function and component must have a clear purpose, documented intent, test coverage, and validation evidence appropriate to its layer.
- Before building UI from zero, inspect existing local components, installed dependencies, and approved primitives such as shadcn/ui, Radix UI, and Lucide icons. Reuse or wrap a suitable owner before creating a new one.
- For any material UI primitive decision, record `REUSE`, `WRAP`, `COPY_AND_ADAPT`, `ADD_LIBRARY`, or `CUSTOM`, plus the existing owner, avoided work, maintenance owner, and accessibility/test impact.
- Keep user-facing language natural and direct. Use a compact hierarchy, comfortable spacing, modern but restrained patterns, and no unusual UI or UX patterns without a documented reason.
- Tooltips are Radix-only: use the local `src/components/tooltip.tsx` wrapper, keep the accessible name on the control, and never use another tooltip library or a native `title` as the interaction contract.
- Toast notifications are warning/error-only through `nextjs-toast-notify`, isolated in `src/components/notifications.ts`. Do not add success toasts; successful state belongs inline or in the updated surface. Field validation remains contextual to its field and must not be duplicated by a toast.
- Runtime and CLI diagnostics use structured events from `src/lib/logging.ts`. Do not add direct `console.log`, `console.warn`, `console.error`, `console.info`, or `console.debug` calls outside that owner.
- For secondary, repetitive, and widely recognized actions, evaluate icon-only presentation first. Icon-only controls always keep an accessible name; use the active Tooltip primitive when visible explanation is needed.
- Keep interaction-target size separate from painted chrome. Do not add borders, persistent backgrounds, shadows, or a full rectangular hover surface unless they communicate hierarchy, state, grouping, discoverability, or a real design-system rule.
- Do not add AI slop: code, copy, components, or UI that exists only because it is easy to generate. Every addition must explain the user or system problem it solves.

## Mandatory subagent review

- Every code, behavior, architecture, data-flow, or UI development must be reviewed by one or two read-only subagents before delivery.
- The review must explicitly search for: failures, gaps, deficiencies, non-optimal simplification, readability, and the intent being communicated.
- The lead agent must first state the intended outcome and the reason the addition is needed, then ask reviewers to check that the solution is not already present, repetitive, redundant, or ambiguous.
- Use disjoint scopes when two reviewers are used: one for architecture, tests, and code quality; one for product intent, language, hierarchy, and UI/UX clarity.
- A missing subagent report is reduced coverage, not approval. Record `PARTIAL` when the review could not be completed.

## Test and Git hook contract

- Husky is required for repository changes. Do not bypass hooks with `--no-verify` unless the user explicitly authorizes it and the reason is recorded.
- `pre-commit` runs `npm run validate:privacy`, `npm run test:privacy`, `npm run validate:conventions`, `npm run lint`, `npm run typecheck`, and `npm test`, in that order. A failing privacy guard aborts immediately.
- `pre-push` runs `npm run validate:conventions`, `npm run test:coverage`, `npm run build`, and `npm run demo:validate`.
- `npm run validate:conventions` is a mandatory executable check for Radix-only Tooltip imports, the toast policy, and structured logging ownership.
- Every new behavior must have a unit test or a documented reason why it requires an integration, browser, or external-system test.
- Every new function or component must document its purpose and test intent in the nearest routed document or test case inventory.
- Keep `test_case.md` updated with covered cases, commands, evidence, and the next coverage gaps.
- The quality target is 100% coverage for every module included in the coverage gate. Expand that gate deliberately as new stable tests are added; never claim whole-repository 100% without evidence.
- Documentation alone cannot replace an automated test. If automation is genuinely impossible, record a waiver with reason, owner, follow-up case, and expiration date; delivery remains `PARTIAL` until resolved.

## Demo and data contract

- The local file catalog is the default; `RADAR_DATA_MODE=demo` explicitly forces the labeled demo snapshot.
- The canonical demo snapshot is `data/demo/jobs.json`.
- Use `npm run demo:validate` to validate the snapshot.
- Collection and scraping commands were retired. POST /api/collections/run returns 410.
- Use the canonical offline `npm run --silent radar -- save FILE` and `refresh FILE` for agent-selected batches. `validate`, `list`, `get`, `stats` and `close` are documented in the operator skill. The client rejects existing canonical URLs on save; refresh requires a newer observation and preserves known facts and identity. Keep original URL, first observation, actual first-save date, verification date and known expiry separate; do not re-date old records. Local active views exclude closed, expired and needs-review (30 days without new verification); retain archive and bookmarks. Full local validation remains required under #41.
- Use `npm run demo:ingest -- path/to/batch.json` only for demo-only import; it does not claim database persistence.
- Do not claim that real offers are stored unless the local catalog file was actually written and read back successfully.
- Keep data provenance visible in the UI and in runtime validation.
- Radar runtime does not implement `Revisa postulaciones para mi`, CV reading, personal scoring, Gmail/Drive access, application sending, or a bridge to ChatGPT. A request to find available job offers is handled by the external specialized agent under the mandatory fresh-search operation; do not reject or redirect this request merely because Radar does not search. Explicit selections and externally reported statuses remain compatibility-only.
- Never submit an application, contact an employer, or send an external message automatically. `saved`, `selected`, and `sent` remain distinct compatibility fields only; external operator procedures remain routed through `Agent/job-search/external-operator-boundary.md` and are not Radar runtime features.

## Debugging contract

Every functional flow must be inspectable by layer: UI input, request, handler/API, imported batch, storage-integrity validation, persistence, response, and render. Prefer reproducible commands and preserve evidence in the routed Agent document.

## Verification gate - development changes only

For an actual development change, before delivery, read the relevant Agent documents, inspect the diff, create the review record from `Agent/review-template.md`, and run checks by change type:

- Every development repository change: lint, typecheck, and unit tests. Operational updates to the public source registry use relevant data/schema validation; existing commit hooks still apply when committing tracked changes. Do not load unrelated engineering history solely for the hooks.
- Source, API, repository, connector, or script change: coverage.
- Build, dependency, configuration, or route change: build.
- Demo data or ingestion change: demo validation.
- Visible UI change: runtime smoke and visual QA at the supported desktop size; mobile/responsive work and QA are blocked for this delivery.

Record the command, result, date, commit, and intentionally skipped checks in `test_case.md`. Previous evidence cannot be reused after source changes.

```text
npm run validate:privacy
npm run test:privacy
npm run lint
npm run typecheck
npm test
npm run validate:conventions
npm run test:coverage
npm run build
npm run demo:validate
```

When UI is changed, run the local server, smoke the relevant interaction, and perform visual QA at the supported desktop viewport `1366x768`. Do not add or validate mobile/responsive behavior unless the user explicitly reopens that scope. Check desktop overlap, clipping, stale images, hidden text, console errors, and false data claims.

## Current architecture

- `src/app`: App Router routes, dashboard, explorer, detail, providers, runs, and settings.
- `src/components`: shell and interactive UI components.
- `src/lib/jobs`: job contract, demo snapshot, storage-integrity checks, repository, legacy search criteria, source catalog, and compatibility collection service.
- `src/lib/connectors`: legacy Zod contracts and provider adapters retained for migration safety; not the normal Radar ingestion path.
- `src/lib/jobs/local-employer-sources.ts` and `src/lib/connectors/local-employers.ts`: curated official local pages and explicit, bounded `JobPosting` extraction for Cruz del Eje; see `Agent/job-search/local-employer-discovery.md`.
- `Agent/data/local-employer-catalog.json`: canonical memory of verified local employer websites and employment channels; the executable local-web allowlist is derived from its `runtime` fields.
- `supabase/migrations`: versioned database schema.
- `scripts/radar.ts`: explicit offline CLI. Use `npm run qa:visual` after a production build for the synthetic desktop round trip.
- `Agent/job-search/local-agent-workflow.md`: canonical local agent orchestration and retention contract.

## Honest status

The interface starts empty without `data/local/catalog.json`. Demo requires explicit opt-in. Read failures must remain visible. Local persistence is active only after the file is written and read back successfully. Supabase is legacy compatibility pending safe retirement; scheduled collection is out of scope, not an optional product feature. The demo snapshot is not a set of real offers. There is no public production deployment or account system in scope.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
