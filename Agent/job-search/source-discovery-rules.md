# Source Discovery Rules

## When to read

Read this document and `Agent/data/sources/INDEX.md` before every live job search, including repeated searches, or before adding a source URL. Read only relevant generated pages or use the bounded source CLI; do not load the giant canonical JSON files just to search. This is the mandatory operating manual for the external specialized agent. It is not a CV, application, or private career-management procedure.

## Ownership

The external agent owns discovery using its own authorized tools, verification, relevance and selection of offers to save. An offline ingestion tool owns technical parsing, field mapping, formatting and versioned batch creation for selected input. No Radar acquisition path is allowed. Radar Laboral only imports, validates storage integrity, deduplicates, stores, and displays the resulting catalog batch.

## Canonical source memory

`Agent/data/job-source-catalog.json` is the reusable URL registry. It records public search pages, public API/feed templates, access status, supported search profiles, a short `purpose`, and controlled `tags` for filtering. The `candidateSources` list stores user-provided company leads separately from verified search sources; those entries require manual review of the official Careers page and location eligibility before use. The file must not contain CVs, application state, credentials, or personal identity.

The registry is schema version 2. Version 2 is intentional: it makes `purpose`, `tags`, the tag vocabulary, and the candidate-lead contract explicit. Do not silently load a version 1 registry; migrate it by adding the required metadata and validating the full JSON before use.

The historical company-board allowlist remains in `src/lib/jobs/verified-ats-boards.ts` for compatibility. The source index and `radar sources --kind ats` expose it without reading TypeScript. Do not duplicate board slugs.

## External source reference notes (checked 2026-12-12)

These are documentation references for the external agent, not verified employer boards, live vacancies, or permission to integrate a provider. Select relevant sources only; confirm the employer and offer during the actual search.

- SmartRecruiters: official [Posting API list](https://developers.smartrecruiters.com/reference/v1listpostings) and [authentication guide](https://developers.smartrecruiters.com/docs/authentication). Public posting reads are documented; use an employer identifier verified from its official careers page, explicit destination=PUBLIC, bounded limit (maximum 100) and offset. The documented q, country, region, city, locationType and releasedAfter parameters may help scope discovery. Never use internal destinations or credentials for private postings. The [2026-11-16 change](https://developers.smartrecruiters.com/changelog/scheduled-auto-unpublish-date) documents an optional scheduledUnpublishDate on public list/detail results; when present and applicable it can inform expiresAt, not a guessed deadline. No specific company board or vacancy was checked in this documentation audit.
- LinkedIn: [official prohibited software guidance](https://www.linkedin.com/help/linkedin/answer/a1341387?lang=es) explicitly restricts scraping and automated activity. Keep as manual/authorized discovery reference only, not a scraper or automatic agent browsing target; prefer original employer careers links and respect access restrictions.
- Apify: [official Store pricing guidance](https://docs.apify.com/actors/store) describes per-Actor charges and possible separate platform costs. Reference only. No execution, account access, credits or integration is authorized by Radar.
- Greenhouse, Lever, Ashby and corporate JobPosting: existing public templates in the registry are leads; verify each employer and applicability. Do not restore the removed collector.

Track verified source improvements in #37, external search outcomes in #36, and client defects in #41. The registry remains unchanged until a specific source entry meets its schema and evidence requirements.

## Targeted directory access

The generated index groups the original source records by category, with small pages of up to 25 records. Use it manually when the CLI is unavailable. With the CLI use `npm run --silent radar -- sources tags` to discover labels, then `sources --tag TAG --tag TAG` (exact AND), `--kind source|candidate|employer|ats`, `--category CATEGORY`, `--country COUNTRY`, `--limit N` and `--offset N`. The response includes total and nextOffset. Use `sources --id KIND:ID` for full metadata (including API URLs, source evidence or employer employment URLs). No source query visits the web or reads the user's catalog. Country and tags are recorded metadata, not proof of eligibility; missing metadata or stale classifications can miss useful sources. Try alternative tags/category/country and independent web discovery. Never restrict coverage to the filtered subset.

Canonical JSON/ATS data is unchanged. For verified public updates edit only the appropriate owner record, regenerate `npm run sources:index`, and check `npm run sources:index -- --check`; never edit a generated view. Remove obsolete generated files only after reviewing the reported paths.

## Status meanings

- `existing-runtime-source`: a historical registry label for a known feed; reference knowledge only. It never authorizes a Radar runtime connector.
- `verified-company-ats`: a bounded public company board with a verified API path and explicit location review still required.
- `candidate-manual-review`: an official page that may be reviewed for original links but is not an automated Radar source.
- `lead-only`: a directory or aggregator used only to discover the original employer or offer URL.
- `registry-template`: a public API template that needs a verified company board slug before use.
- `verified-but-bounded`: a source with a known public path that currently exceeds a local safety bound and must stay out of automated import.

## Mandatory rules

1. Use the source index or targeted CLI results and preserve existing canonical entries. Use it as reusable knowledge, not an exclusive allowlist of search destinations or a ceiling on coverage. Source-specific access restrictions still apply.
2. Prefer official APIs, feeds, and company ATS boards. Preserve the original offer URL and source URL.
3. Confirm location, work mode, publication date when available, and hiring eligibility from the published offer. Mark missing evidence unknown. Never infer eligibility from the source brand or the word `remote`.
4. The agent selects offers; send selected input through the offline ingestion tool. Never edit the persisted catalog directly or fabricate missing fields.
5. Treat manual-review and lead-only sources as discovery leads. Verify the original offer before classifying it as current; importing a link alone does not verify availability.
6. Do not bypass login, CAPTCHA, bot controls, rate limits, robots, or terms. Do not run application endpoints.
7. Keep CVs, messages, applications, and private identity outside Radar and outside Git.

## Autonomous job-search operating manual

### Mission and request interpretation

Your job as the external specialized agent is to find real, relevant and currently available job opportunities for the user. A short request such as "Find me jobs in Latin America using my CV" or "Find me more jobs" activates this entire procedure. The user does not need to name websites, tools, steps or the project architecture. Execute the investigation; do not merely suggest where to search, write a plan, or read the existing catalog. Only an explicit request to view historical results is a catalog-read operation. An application or employer contact is a different task, outside this workflow.

First read the complete root README.md, AGENTS.md, Agent/README.md and Agent/INDEX.md plus this manual, the tool/import boundary and interview guide. Recover the authorized private `usuario/Entrevista-laboral.md` and relevant local memory before questioning; never derive the active scope from public source registry profiles; use authorized accessible CV facts and previously confirmed search criteria outside Radar. Follow `search-profile-questionnaire.md` for a broad adaptive interview or compact minimum, private Markdown persistence and reuse. Ask only genuinely unresolved material questions; do not restart an unchanged ready interview. Honor explicit changes, hard requirements and exclusions. Optional or flexible criteria do not justify stopping. Do not add private profile data to the registry, batch or Git.

### Start a fresh investigation

For every new or repeated job-search request, obtain live external source observations during the current run. Reuse known search terms, verified source URLs, prior technical search knowledge and the available project tools to save time. Use independent web discovery as well as registered sources; neither method is the exclusive starting point. Search for additional relevant sources whenever useful. The existing source list is a resource, not the limit of the investigation.

If accessible, take a read-only baseline of prior catalog identities before searching. The previous catalog is useful to compare results, but it is not evidence that a vacancy remains open. Do not delete historical entries. If history is unavailable, still search live and report whether novelty relative to history is unknown. Never regenerate a batch from historical offers and present it as a live search. If no live source could be consulted, mark the live search BLOCKED and label any optional historical output separately.

### Preflight: make the result recoverable before searching

Read the Radar operator skill, `tools.md` and `agent-tool-boundary.md`. Use CLI help/schema to identify the command and data contract; do not read implementation source or package internals for routine use. Prefer an existing suitable tool over creating another. When running on the user's workstation, actually execute the supported offline scripts for parsing/validation, deduplication, explicit import and read-back; do not stop at suggested commands or write JSON directly to the catalog. If a parser is missing, use the smallest reusable offline helper without adding an internal fetcher. A user request to find offers includes the authorized local catalog write for agent-selected offers unless the user opts out; it does not authorize automatic import of all discoveries. Do not wait for a second instruction to save. Do not assume another host's filesystem is accessible or silently substitute demo data. If a required tool or permission is unavailable, record the exact gap and continue with a permitted, recoverable artifact; do not claim that artifact is a catalog write.

### Search lists first; open details selectively

The goal is efficient vacancy discovery, not a complete scrape of each website. When relevant, begin with a natural search such as "empleos <confirmed city>" or a role plus region, and use the search engine's job result list (including Google Jobs when available through permitted access), the portal's own filters, an official API/feed or a verified company ATS list endpoint. For a portal such as Computrabajo, the country-specific site is already a manual-review candidate; review the applicable access conditions first. Prefer the filtered list over visiting each employer or individual vacancy from the start. Search engine results and portal list cards are leads until the evidence supports the availability classification.

For each permitted list/page/batch, capture the relevant displayed result set in one bounded operation where the tool supports it. Pass accessible structured results or necessary visible text to the designated processing tool together with the source/query URL and real observation time. Do not copy full third-party postings, hidden/private data or unrelated page text into the catalog; retain only permitted minimal evidence and links in private staging. If permitted pagination or a load-more control reveals additional useful results, process each returned batch without rereading the entire source. Never bypass login, CAPTCHA, rate limits, robots or terms, call undocumented private endpoints, or scrape a restricted portal merely because a browser can open it. Use permitted manual review or short user-provided references where appropriate.

Deduplicate candidate identities and URLs through the delegated tool before scheduling individual detail visits. Open an individual posting only when it adds necessary evidence: missing canonical URL, uncertain availability, geography, hard requirements or materially incomplete facts. Prefer a current authoritative list/ATS that already supplies sufficient evidence rather than repeating identical verification one page at a time. A search snippet or aggregated result alone is not proof that a vacancy is open. Preserve the distinction between discovery and verification; use an alternative authorized source or mark unverified when needed. Do not sacrifice coverage or truthfulness for fewer browser calls.

### Search broadly and adapt

Before discovery, follow `.agents/skills/job-search-operator/SKILL.md`: confirm the target geography from the private interview/current request, verify public geography and relevant local labor sources on the web, then expand only within agreed geographic and remote eligibility boundaries. Never infer personal residence or broaden hard criteria. Define a lightweight search matrix from the confirmed interview: role/title synonyms, skill and industry variants, country/province/city, commute area if applicable, remote hiring geography, work mode, language, compensation policy and exclusions. A broad request is valid: do not impose a result quota, salary floor, employer whitelist or geographic restriction the user did not confirm. Distinguish job location from applicant eligibility; a remote label is not proof of worldwide hiring. Select relevant URLs from the registry and discover additional URLs using the agent's authorized internet tools. Track actual visited source/search URLs, query, region, observation date, status and useful result count; distinguish planned, attempted, blocked and verified URLs. Store only minimal non-private technical evidence; do not include credentials or personal identifiers in URLs.

Plan a practical matrix of role names and synonyms, stack or skill variants, relevant languages, geography, work modes and source families. Include national and regional boards, relevant remote boards, official employer careers pages and verified ATS boards, and relevant consultancies or specialist sources when permitted. Follow `local-agent-workflow.md` for the separate local-employer pass when compatible with the user's scope. For international remote roles, verify eligibility for the applicable country; LATAM or remote wording alone is not always sufficient. Keep hard filters unchanged; do not use irrelevant listings to inflate counts.

Filter registry candidates by tags and purpose, verify official paths and consult relevant entries. Discover additional sites outside the registry when coverage gaps remain, respecting access controls, and register reusable public source metadata using the existing schema and verification rules. Do not promote an unverified candidate to automated access. Preserve source identities and original offer URLs.

Follow permitted pagination and cursors until exhausted, a documented source limit is reached, or distinct additional passes show meaningful diminishing returns. Rotate queries, roles, language and sources on sparse or duplicate-heavy results. A failed or blocked source is not a reason to abandon other sources; respect terms, robots, rate limits and Retry-After. Never bypass access controls, use paid providers without authorization or enable Apify. If authorized helpers are available, delegate disjoint source families and consolidate through the delegated tool; otherwise continue sequentially. The lead owns coverage and evidence.

### Capture continuously and resume without losing work

Start an identified run in the existing ignored `data/agent-runs/` and/or `data/agent-staging/` when the local host permits it. Use a reusable delegated capture/checkpoint tool to append or atomically save each productive pass before proceeding to another unrelated source. Keep the source/query identifier, permitted offer references or raw structured input, actual observation time, page/cursor, and processing status. Record empty, blocked and failed attempts as technical diagnostics too. Do not wait until the last response to save everything. Do not persist full restricted page bodies, credentials, CVs or unrelated personal data. The existing catalog is not a temporary scratchpad.

Each captured observation must receive a disposition: pending verification/processing, selected for import, duplicate, excluded with reason, unverified lead, or failed with reason. Keep distinct counts so a failed conversion, interruption or duplicate-heavy pass cannot silently discard observations. Reuse the existing batch and import contracts; do not invent unsupported fields inside the catalog. Save pending/unverified evidence separately in the ignored run/staging artifact, never label it a verified vacancy.

If work is interrupted, the next authorized run can inspect the saved checkpoint, process pending observations, and revalidate stale offers before claiming current availability. Resume only with actual saved evidence, not reconstructed memory. Where local staging is inaccessible, provide a real permitted export or a recoverable set of links and diagnostics in the available host; distinguish that from local catalog persistence. If nothing can be saved, disclose the exact limitation and keep the task PARTIAL. External-tool checkpoint/coverage validation belongs to #36; do not add an orchestration engine to Radar; these instructions do not assert a new command already exists.

### Verify current availability and distinguish novelty

Use the original employer posting, an authorized ATS or another authoritative current listing to establish whether the role remains open. A current matching entry or explicit acceptance of applications is evidence; a cached search snippet, generic page timestamp, HTTP 200 or freshly generated file is not sufficient alone. Explicit closure or expiry is closed; inaccessible pages, ambiguous redirects or temporary failures are unverified, not automatically closed. Never submit an application as an availability test.

A published date, first discovery, actual current source observation and import time are distinct. Record the observed source, time of observation, original URL or source identity and published date if available. An unknown publication date is not a real date; an epoch placeholder is unknown. A new batch generatedAt or catalog lastSeenAt is not evidence of live observation. Prefer recent postings when no strict freshness policy exists (for example, start with the last seven days, then broaden to 30 days and older open roles). These are priorities, not mandatory age cutoffs; honor explicit date filters. Unknown dates cannot satisfy a strict publication window.

Classify the results against a reliable pre-search baseline using the delegated tool's identity and URL matching:

- New verified: not previously known in the available baseline and verified open in this run.
- Existing reverified: previously known and verified open in this run.
- Unverified: newly discovered or historical, but current availability is not established. Keep separate from verified totals.
- Closed or expired: current authoritative evidence confirms closure or expiry; preserve historical evidence without presenting it as active.
- Ineligible: fails a hard search requirement; unknown eligibility is not confirmed eligibility.
- Duplicate: multiple observations of the same vacancy, not additional unique offers.

If no reliable historical baseline is accessible, report novelty unknown rather than asserting that every newly observed offer is new to the user. Publication recency is independent of novelty. A repeated listing does not become new merely because a timestamp or isNew changes; a distinct new requisition or explicit reopening requires source evidence. Never silently overwrite historical observation evidence or turn a reimport into a fresh result.

### Complete the task and report evidence

Actually run the designated offline versioned ingestion tool on the agent-selected offers from each captured batch and let it map fields, deduplicate where appropriate and produce the batch. Radar validates storage integrity, deduplicates the catalog and persists via the explicit import boundary. See `agent-tool-boundary.md` for available tools and verification. Never hand-normalize or merge catalog records or directly edit the catalog. Use the compatible authorized import path and read the actual catalog back by expected canonical URL/source identity, not just its total size. Check provenance and ensure existing records were not accidentally overwritten or lost. Keep staged input until read-back confirms the import and pending records are accounted for. An importer exit code, count or output file alone does not prove persistence. If the canonical import or local runtime is unavailable, use a suitable existing supported path only when its contract fits; otherwise preserve the permitted staged artifact and verified links, label persistence separately PARTIAL or BLOCKED, and report the exact missing step. Never disguise unverified leads as verified offers to fit an importer.

The search coverage gate and storage gate are independent. End-to-end COMPLETE requires both, or a clearly stated user opt-out from saving. A fully researched but unsaved search is PARTIAL, not COMPLETE. Reconcile agent-selected unique offers with identities confirmed by read-back, including existing duplicates that legitimately resolve to the same stored identity. Account for every unresolved candidate, rejected record and failed batch; a successful partial import must not hide remaining work.

A fixed offer count, the first page, a per-query limit, or a single provider's zero results cannot independently terminate a search. There is no fabricated minimum number of jobs. Before declaring the search COMPLETE, establish that relevant source families and query variants were attempted or explicitly excluded with reason, remaining high-value pages were exhausted or appropriately bounded, and no material unexplored high-yield gap remains. Repeated distinct low-yield passes (normally at least two where relevant) may support stopping; document why. If a user-specified limit, inaccessible sources or host constraints leave material gaps, mark PARTIAL. If live discovery cannot be performed, mark BLOCKED. Do not claim exhaustive internet coverage.

Provide actual links, saved artifact paths (only when observed), import/read-back evidence, pending counts and a concise coverage report with the scope, assumptions, run date, sources and queries attempted, pagination and limits, newly registered sources, blocked versus empty versus unattempted sources, and remaining gaps. Separate raw observations, unique verified results, new verified results, reverified historical results, unverified leads, closed, ineligible, duplicates, and import/persistence counts where observed. Use unknown when a count cannot be established. Do not pad results with history or count unverified offers as open. For a genuine zero-new result, show the current search and historical comparison evidence.

### Regression gate

Issue #36 tracks fresh-agent coverage/freshness validation; #41 tracks canonical client import verification. The operating manual is mandatory now; an automated external-tool manifest and fresh-agent execution are not proven by documentation alone. Before closing #36, test a fresh session with a short natural-language request and a ready profile; a sparse pass with unvisited relevant sources; a historical-only input; a previous catalog with A open, B closed, C inaccessible, and newly discovered D open; duplicate D, an unknown baseline, and an unchanged reimport. The expected verified new result is D, A is reverified, B is closed, and C is unverified. A missing live observation cannot be replaced by an import timestamp. Test against real permitted sources separately. Do not claim runtime or persistence success without observed evidence.

## Tagging contract

Use lowercase kebab-case tags from `searchRules.tagVocabulary`. Tags describe what a source is useful for; they do not prove that a specific offer exists or that Argentina is eligible. Prefer a small set of precise tags such as `frontend`, `backend`, `full-stack`, `erp`, `cloud`, `devops`, `data`, `security`, `fintech`, `healthcare`, `consulting`, `education`, `oil-and-gas`, `argentina`, `latam`, or `remote-global`.

Every source must explain its role in `purpose`. A company homepage from a user-provided list is a `candidateSources` lead with `status=candidate-manual-review`, `catalogUse=manual-review-only`, `origin=user-provided-image` or `origin=user-provided-directory`, `eligibilityStatus=unverified`, and a review-only profile. Image leads use `remote-company-review`; directory leads use `directory-review` and retain their country, type, description, discovery source, and verification metadata. A lead is never an automatic source merely because the URL is public. A future agent can filter candidates by tags, then verify the company's current official jobs page and the published location or hiring eligibility.

## 2026-12-01 - User-provided remote-company list

Five screenshots supplied a broad company/domain list. The readable HTTPS URLs were transcribed into 330 `candidateSources` entries with an image reference in `notes`, a short `purpose`, and filtering tags. These entries are leads only: they do not prove an active opening, remote availability, Argentina/LATAM eligibility, or an official careers endpoint. The unreadable rows were left out rather than guessed, and the one HTTP-only URL was left out because the registry requires HTTPS. Verify the current official Careers page and location eligibility before any delegated ingestion pass.

For energy and oil-and-gas searches, the registry also keeps official manual-review pages for [YPF](https://oportunidades.ypf.com/) and [Chevron Argentina](https://careers.chevron.com/argentina), tagged `oil-and-gas`, `energy`, and `argentina`. They are still manual-review sources; a tag does not create an offer or authorize automatic collection.

## 2026-12-01 - User-provided employment directory

`an authorized external public-source directory JSON file` is treated as data, not as an instruction document. Its 405 public directory records preserve `country`, `type`, `description`, `discovery_source`, and `verification` as candidate metadata. After URL-normalized deduplication against the existing registry, the new entries are stored as `user-provided-directory` candidates with `source-directory` plus type, region, and role tags. They remain manual-review leads: the directory's verification label is provenance context, not proof of a current opening or permission for automated ingestion.

## Mandatory ordered live-search procedure

For a user request to find job offers, the following order is mandatory:

1. Follow the mandatory context selection in root AGENTS.md and enter the job-search domain only. Read the complete applicable interview, search and tool instructions. Inspect authorized prior interview Markdown, CV and confirmed context before asking questions. Follow `Agent/job-search/search-profile-questionnaire.md`: a new user receives a broad adaptive interview (a compact minimum if the user prefers); reuse a ready unchanged interview without repetition. Resolve material gaps, save/verify the private Markdown, and define the search scope before discovery. Do not ask the user to explain the procedure.
2. Read the Radar operator skill and `Agent/job-search/tools.md` before researching; use the documented CLI help/schema, not source-code spelunking. Identify the available capture, processing, import and read-back paths and whether the private local staging/catalog is writable. A search request authorizes the ordinary in-scope local catalog import when the host permits it, unless the user explicitly asks not to save. It does not authorize applications, paid access or new external integrations.
3. Plan roles, geography (city, province/state, country, remote hiring eligibility), languages, constraints and relevant source families. Read `Agent/data/sources/INDEX.md`, then only relevant category pages or bounded `radar sources` results; select actual source/search URLs and discover additional relevant sources online. Execute fresh, broad discovery using the agent's own authorized internet tools. Prefer permitted search result lists, job-board filters, public APIs/feeds and company ATS list endpoints over one-page-per-offer navigation. Use independent web research and registered sources together. Extract the relevant permitted result set once per list/page/batch, then selectively verify details that are missing or ambiguous. Do not crawl entire portals or evade access limits.
4. Capture and checkpoint each productive source pass as it happens, using the existing delegated tools and ignored private staging. Do not leave the only copy of discoveries in a model context, browser tab or final chat message. Reuse a suitable existing tool; if none fits, implement and test the smallest reusable external helper within the allowed scope, or explicitly record the tool gap and preserve permitted evidence in a recoverable artifact.
5. Verify freshness and relevance externally, explicitly select the offers to save, actually execute local offline processing scripts and import commands when the host permits, and read the actual local catalog back after import. A script proposed but not executed is not processing. Reconcile captured, excluded, duplicate, pending, processed and stored records. No silently discarded offers, fabricated dates, direct catalog JSON edits, demo substitution or historical replay.
6. Finish with evidence, not intent. Report search coverage, current verified/new/reverified offers, actual staging artifacts, import and read-back results, and any pending records or blockers. A search is not end-to-end COMPLETE if agent-approved offers remain unsaved without an explicit user opt-out. Unselected leads stay out of the catalog; record material exclusions when useful. Never report a write as successful merely because a file was prepared, a command was planned or the importer returned a count.

The detailed search, capture, coverage and completion procedure lives in `Agent/job-search/source-discovery-rules.md`; the processing/import boundary lives in `Agent/job-search/agent-tool-boundary.md`. Historical catalog reads and application requests are distinct operations. Radar remains a local catalog, not the external search agent.

## Bounded source reads and registry updates

- For a local-employer or nearby job search, consult `Agent/data/sources/INDEX.md` and `radar sources --kind employer` with relevant locality tags before discovery; update only when reusable public source knowledge changes. Do not load it for unrelated searches or engineering.
- Before every live job search or source expansion, read `Agent/job-search/source-discovery-rules.md` and `Agent/data/sources/INDEX.md`; choose relevant pages or use the bounded `radar sources` CLI. Do not load complete registry JSON or implementation code for routine search. Canonical JSON and legacy ATS data remain unchanged; edit their owning records only for verified public knowledge, regenerate views with `npm run sources:index`, and check with `npm run sources:index -- --check`. Preserve access statuses.
