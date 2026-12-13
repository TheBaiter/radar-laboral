# External Job-Search Coverage Workflow

## When to read

Read this document when the external ChatGPT/Codex operator is asked for a broad or personalized job search, in any confirmed geographic scope, or when the user challenges search coverage. Read this complete document for live search or revalidation. Skip for public directory or catalog operations. It owns the ordered procedure, external discovery and reporting. It does not add a live search feature to Radar Laboral.

## Owner and boundary

- Repository owner: Radar Laboral for this routing document only.
- Operational owner: specialized external operator for public offer discovery and private fit assessment.
- Radar owner: Radar Laboral only validates, deduplicates, stores, and displays an imported catalog batch.
- Reason: make search coverage measurable and prevent a short validated shortlist from being presented as the full market.
- Out-of-scope check: no CV, Gmail/Drive, private identity, application sending, recurring scheduler, live Apify credits, or external search trigger in Radar.

The user's CV and personal fit assessment remain outside tracked files and outside the Radar runtime. If raw public offers are transformed for Radar, route them through the delegated, versioned ingestion tool and explicit import boundary. Do not hand-edit a normalized catalog batch in model output.

## Failure this prevents

Never use the number of final recommendations as the number of market opportunities. A prior search reported 27 validated listings after using narrow exact-stack and direct-ATS filters before completing broad discovery. That was a shortlist, not complete coverage.

## Mandatory ordered live-search procedure

For a user request to find job offers, the following order is mandatory:

1. Follow the mandatory context selection in root AGENTS.md and enter the job-search domain only. Read the complete applicable interview, search and tool instructions. Inspect authorized prior interview Markdown, CV and confirmed context before asking questions. Follow `Agent/job-search/search-profile-questionnaire.md`: a new user receives a broad adaptive interview (a compact minimum if the user prefers); reuse a ready unchanged interview without repetition. Resolve material gaps, save/verify the private Markdown, and define the search scope before discovery. Do not ask the user to explain the procedure.
2. Read the Radar operator skill and `Agent/job-search/tools.md` before researching; use the documented CLI help/schema, not source-code spelunking. Identify the available capture, processing, import and read-back paths and whether the private local staging/catalog is writable. A search request authorizes the ordinary in-scope local catalog import when the host permits it, unless the user explicitly asks not to save. It does not authorize applications, paid access or new external integrations.
3. Plan roles, geography (city, province/state, country, remote hiring eligibility), languages, constraints and relevant source families. Read `Agent/data/sources/INDEX.md`, then only relevant category pages or bounded `radar sources` results; select actual source/search URLs and discover additional relevant sources online. Execute fresh, broad discovery using the agent's own authorized internet tools. Prefer permitted search result lists, job-board filters, public APIs/feeds and company ATS list endpoints over one-page-per-offer navigation. Use independent web research and registered sources together. Extract the relevant permitted result set once per list/page/batch, then selectively verify details that are missing or ambiguous. Do not crawl entire portals or evade access limits.
4. Capture and checkpoint each productive source pass as it happens, using the existing delegated tools and ignored private staging. Do not leave the only copy of discoveries in a model context, browser tab or final chat message. Reuse a suitable existing tool; if none fits, record the tool gap and preserve permitted evidence in a recoverable artifact.
5. Verify freshness and relevance externally, explicitly select the offers to save, unless the user opted out of saving, execute the authorized offline processing and import commands when possible and read the catalog back through the CLI. A script proposed but not executed is not processing. Reconcile captured, excluded, duplicate, pending, processed and stored records. No silently discarded offers, fabricated dates, direct catalog JSON edits, demo substitution or historical replay.
6. Finish with evidence, not intent. Report search coverage, current verified/new/reverified offers, actual staging artifacts, import and read-back results, and any pending records or blockers. A search is not end-to-end COMPLETE if agent-approved offers remain unsaved without an explicit user opt-out. Unselected leads stay out of the catalog; record material exclusions when useful. Never report a write as successful merely because a file was prepared, a command was planned or the importer returned a count.

## Autonomous job-search operating manual

### Mission and request interpretation

Your job as the external specialized agent is to find real, relevant and currently available job opportunities for the user. A short request such as "Find me jobs in Latin America using my CV" or "Find me more jobs" activates this entire procedure. The user does not need to name websites, tools, steps or the project architecture. Execute the investigation; do not merely suggest where to search, write a plan, or read the existing catalog. Only an explicit request to view historical results is a catalog-read operation. An application or employer contact is a different task, outside this workflow.

Follow Agent/job-search/INDEX.md for intake, live discovery and import. Recover the authorized private `usuario/Entrevista-laboral.md` and relevant local memory before questioning; never derive the active scope from public source registry profiles; use authorized accessible CV facts and previously confirmed search criteria outside Radar. Follow `search-profile-questionnaire.md` for a broad adaptive interview or compact minimum, private Markdown persistence and reuse. Ask only genuinely unresolved material questions; do not restart an unchanged ready interview. Honor explicit changes, hard requirements and exclusions. Optional or flexible criteria do not justify stopping. Do not add private profile data to the registry, batch or Git.

### Start a fresh investigation

For every new or repeated job-search request, obtain live external source observations during the current run. Reuse known search terms, verified source URLs, prior technical search knowledge and the available project tools to save time. Use independent web discovery as well as registered sources; neither method is the exclusive starting point. Search for additional relevant sources whenever useful. The existing source list is a resource, not the limit of the investigation.

If accessible, take a read-only baseline of prior catalog identities before searching. The previous catalog is useful to compare results, but it is not evidence that a vacancy remains open. Do not delete historical entries. If history is unavailable, still search live and report whether novelty relative to history is unknown. Never regenerate a batch from historical offers and present it as a live search. If no live source could be consulted, mark the live search BLOCKED and label any optional historical output separately.

### Preflight: make the result recoverable before searching

Read the Radar operator skill, `tools.md` and `agent-tool-boundary.md`. Use CLI help/schema to identify the command and data contract; do not read implementation source or package internals for routine use. Prefer an existing suitable tool over creating another. When running on the user's workstation, actually execute the supported offline scripts for parsing/validation, deduplication, explicit import and read-back; do not stop at suggested commands or write JSON directly to the catalog. If a parser is missing, checkpoint and report the gap. Only an authorized switch permits implementation. A user request to find offers includes the authorized local catalog write for agent-selected offers unless the user opts out; it does not authorize automatic import of all discoveries. Do not wait for a second instruction to save. Do not assume another host's filesystem is accessible or silently substitute demo data. If a required tool or permission is unavailable, record the exact gap and continue with a permitted, recoverable artifact; do not claim that artifact is a catalog write.

### Search lists first; open details selectively

The goal is efficient vacancy discovery, not a complete scrape of each website. When relevant, begin with a natural search such as "empleos <confirmed city>" or a role plus region, and use the search engine's job result list (including Google Jobs when available through permitted access), the portal's own filters, an official API/feed or a verified company ATS list endpoint. For a portal such as Computrabajo, the country-specific site is already a manual-review candidate; review the applicable access conditions first. Prefer the filtered list over visiting each employer or individual vacancy from the start. Search engine results and portal list cards are leads until the evidence supports the availability classification.

For each permitted list/page/batch, capture the relevant displayed result set in one bounded operation where the tool supports it. Pass accessible structured results or necessary visible text to the designated processing tool together with the source/query URL and real observation time. Do not copy full third-party postings, hidden/private data or unrelated page text into the catalog; retain only permitted minimal evidence and links in private staging. If permitted pagination or a load-more control reveals additional useful results, process each returned batch without rereading the entire source. Never bypass login, CAPTCHA, rate limits, robots or terms, call undocumented private endpoints, or scrape a restricted portal merely because a browser can open it. Use permitted manual review or short user-provided references where appropriate.

Deduplicate candidate identities and URLs through the delegated tool before scheduling individual detail visits. During discovery open an individual posting only when it adds necessary evidence: missing canonical URL, uncertain availability, geography, hard requirements or materially incomplete facts. Prefer a current authoritative list/ATS that already supplies sufficient evidence rather than repeating identical verification one page at a time. A search snippet or aggregated result alone is not proof that a vacancy is open. Preserve the distinction between discovery and verification; use an alternative authorized source or mark unverified when needed. Do not sacrifice coverage or truthfulness for fewer browser calls. Before selection the lead always opens the full current original description.

### Search broadly and adapt

Before discovery, follow `.agents/skills/job-search-operator/SKILL.md`: confirm the target geography from the private interview/current request, verify public geography and relevant local labor sources on the web, then expand only within agreed geographic and remote eligibility boundaries. Never infer personal residence or broaden hard criteria. Define a lightweight search matrix from the confirmed interview: role/title synonyms, skill and industry variants, country/province/city, commute area if applicable, remote hiring geography, work mode, language, compensation policy and exclusions. A broad request is valid: do not impose a result quota, salary floor, employer whitelist or geographic restriction the user did not confirm. Distinguish job location from applicant eligibility; a remote label is not proof of worldwide hiring. Select relevant URLs from the registry and discover additional URLs using the agent's authorized internet tools. Track actual visited source/search URLs, query, region, observation date, status and useful result count; distinguish planned, attempted, blocked and verified URLs. Store only minimal non-private technical evidence; do not include credentials or personal identifiers in URLs.

Plan a practical matrix of role names and synonyms, stack or skill variants, relevant languages, geography, work modes and source families. Include national and regional boards, relevant remote boards, official employer careers pages and verified ATS boards, and relevant consultancies or specialist sources when permitted. Follow `local-agent-workflow.md` for the separate local-employer pass when compatible with the user's scope. For international remote roles, verify eligibility for the applicable country; LATAM or remote wording alone is not always sufficient. Keep hard filters unchanged; do not use irrelevant listings to inflate counts.

Filter registry candidates by tags and purpose, verify official paths and consult relevant entries. Discover additional sites outside the registry when coverage gaps remain, respecting access controls, and register reusable public source metadata using the existing schema and verification rules. Do not promote an unverified candidate to automated access. Preserve source identities and original offer URLs.

Follow permitted pagination and cursors until exhausted, a documented source limit is reached, or distinct additional passes show meaningful diminishing returns. Rotate queries, roles, language and sources on sparse or duplicate-heavy results. A failed or blocked source is not a reason to abandon other sources; respect terms, robots, rate limits and Retry-After. Never bypass access controls, use paid providers without authorization or enable Apify. In the selected parallel mode, if authorized helpers are available, delegate disjoint source families and consolidate through the delegated tool; otherwise continue sequentially. The lead owns coverage and evidence.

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

Unless the user opted out of saving, run the designated offline versioned ingestion tool on the agent-selected offers from each captured batch and let it map fields, deduplicate where appropriate and produce the batch. Radar validates storage integrity, deduplicates the catalog and persists via the explicit import boundary. See `agent-tool-boundary.md` for available tools and verification. Never hand-normalize or merge catalog records or directly edit the catalog. Use the compatible authorized import path and read the actual catalog back by expected canonical URL/source identity, not just its total size. Check provenance and ensure existing records were not accidentally overwritten or lost. Keep staged input until read-back confirms the import and pending records are accounted for. An importer exit code, count or output file alone does not prove persistence. If the canonical import or local runtime is unavailable, use a suitable existing supported path only when its contract fits; otherwise preserve the permitted staged artifact and verified links, label persistence separately PARTIAL or BLOCKED, and report the exact missing step. Never disguise unverified leads as verified offers to fit an importer.

The search coverage gate and storage gate are independent. End-to-end COMPLETE requires both, or a clearly stated user opt-out from saving. A fully researched but unsaved search is PARTIAL, not COMPLETE. Reconcile agent-selected unique offers with identities confirmed by read-back, including existing duplicates that legitimately resolve to the same stored identity. Account for every unresolved candidate, rejected record and failed batch; a successful partial import must not hide remaining work.

A fixed offer count, the first page, a per-query limit, or a single provider's zero results cannot independently terminate a search. There is no fabricated minimum number of jobs. Before declaring the search COMPLETE, establish that relevant source families and query variants were attempted or explicitly excluded with reason, remaining high-value pages were exhausted or appropriately bounded, and no material unexplored high-yield gap remains. Repeated distinct low-yield passes (normally at least two where relevant) may support stopping; document why. If a user-specified limit, inaccessible sources or host constraints leave material gaps, mark PARTIAL. If live discovery cannot be performed, mark BLOCKED. Do not claim exhaustive internet coverage.

Keep actual links in the app or private evidence (chat only on request). Report saved artifact paths (only when observed), import/read-back evidence, pending counts and a concise coverage report with the scope, assumptions, run date, sources and queries attempted, pagination and limits, newly registered sources, blocked versus empty versus unattempted sources, and remaining gaps. Separate raw observations, unique verified results, new verified results, reverified historical results, unverified leads, closed, ineligible, duplicates, and import/persistence counts where observed. Use unknown when a count cannot be established. Do not pad results with history or count unverified offers as open. For a genuine zero-new result, show the current search and historical comparison evidence.

### Regression gate

Issue #36 tracks fresh-agent coverage/freshness validation; #41 tracks canonical client import verification. The operating manual is mandatory now; an automated external-tool manifest and fresh-agent execution are not proven by documentation alone. Before closing #36, test a fresh session with a short natural-language request and a ready profile; a sparse pass with unvisited relevant sources; a historical-only input; a previous catalog with A open, B closed, C inaccessible, and newly discovered D open; duplicate D, an unknown baseline, and an unchanged reimport. The expected verified new result is D, A is reverified, B is closed, and C is unverified. A missing live observation cannot be replaced by an import timestamp. Test against real permitted sources separately. Do not claim runtime or persistence success without observed evidence.

## Two-pass search

### Pass 0 - confirmed profile

1. Read the intake sections routed by Agent/job-search/INDEX.md and the reusable private interview.
2. Confirm geography, remote/hybrid/on-site preference, contract preference, language constraints, recency window, and whether adjacent stacks should be retained.
3. Keep private profile facts in authorized ignored `usuario/` memory, never the Radar runtime, catalog or Git.

### Pass 1 - broad inventory

Build a search matrix before ranking results.

- Geography: use only the current user's confirmed country, region, city, remote eligibility or explicitly broad scope. For a regional request, enumerate relevant markets; Latin America is an example, not a default.
- Geography coverage is a hard gate within the agreed scope. For a broad regional request, cover relevant constituent markets and disclose unavailable or excluded buckets. Do not equate a few regional boards with an entire region.
- Role families: derive them from the current interview/request for any occupation. Do not use a hard-coded software stack or profession.
- Search variants: use synonyms and neighboring technologies; do not require every CV keyword in the title or snippet.
- Sources: start with `Agent/data/sources/INDEX.md` and bounded `radar sources` queries or selected pages, then review public boards, official ATS pages, and lead-only sources according to their status rules. Do not load the full registry into context.
- Pagination: inspect more than the first result page where the source permits it. Record the query, source URL, timestamp, result count, and blocked or unavailable paths.

Keep a raw inventory before filtering. Each raw record should retain the original URL and source evidence, not just a title copied from a search result.

Before ranking, render a coverage matrix with one row per selected geography, role family, and source family. Each row must be marked `attempted`, `blocked`, `no-results`, or `has-results`, with the query and timestamp. A missing row means discovery is incomplete.

### Pass 2 - normalize, validate, and rank

1. Canonicalize URLs and deduplicate by employer, normalized title, location or eligibility, and source identity. Treat reposts across boards as one offer with multiple provenance links.
2. Validate the original listing when possible: active state, publication or last-checked date, country eligibility, work mode, contract, salary, seniority, language, and required stack.
3. Label uncertainty explicitly: `active-validated`, `active-source-reported`, `stale`, `closed`, `location-unclear`, or `lead-only`.
4. Keep adjacent matches with a visible gap label such as `Python gap`, `senior gap`, `English meeting gap`, or `relocation required`.
5. Rank only after coverage and validation. Fit is an external operator assessment; it is not a Radar catalog field or an AI percentage.

## Required count report

Every broad search handoff must show these counts separately:

```text
raw discoveries:
duplicate/repost records:
closed or stale records:
location/eligibility exclusions:
unverified leads:
validated active offers:
high-fit offers:
possible offers with gaps:
```

The report must state the searched countries, role families, source families, date, and known coverage gaps. Do not say `all offers`, `complete market`, or equivalent unless the source matrix and pagination checks were completed. If only a shortlist was reviewed, call it a shortlist.

## Stop criteria

Do not stop after an arbitrary number of good matches. Stop broad discovery only when:

- every selected geography bucket and role family has at least one query variant;
- the relevant registry sources and public ATS families were attempted or marked unavailable;
- duplicate, stale, closed, and lead-only records were separated;
- two additional query rounds produce no materially new validated sources or offers; and
- the remaining coverage gaps are disclosed to the user.

## Repeatable run contract

"Recurrente" means that the specialized external operator can run this workflow again on explicit user demand. It does not mean that Radar schedules a collector or searches from its UI.

For every subsequent run:

1. Use CLI stats/list for a pre-discovery baseline of stored identities and actual observation dates. If unavailable, report novelty unknown.
2. Use the relevant registered and newly discovered permitted sources for the selected geography/role matrix, through the agent's own tools. Never run Radar's legacy collectors.
3. Use the delegated versioned ingestion tool to create batches. Do not hand-edit normalized records.
4. Unless the user opted out, import the batches, read the catalog back, and compare raw, unique, new, duplicate, discarded, stale/closed, and technical-match counts with the previous run.
5. Show imported results in Radar when saved. Never present freshness as personal fit.
6. Report remaining country, source, pagination, or blocked-path gaps. Do not call the run complete when those gaps prevent the declared coverage.

No scheduler, cron, background collector, or paid actor is created by this contract. A future standing schedule requires an explicit user-requested frequency and the supported automation path outside Radar.

## Fast discovery path

The objective is broad coverage with bounded latency, not a longer serial list of websites. Use the source registry to build three passes:

1. **Fast pack:** if relevant and permitted, use the external agent's tools to inspect public feeds (`remotive`, `jobicy`, `remoteok`, `himalayas`, and `getonbrd`) in parallel. Run role-family and geography variants in the same delegated execution when the source supports them.
2. **ATS pack:** fan out only verified public Greenhouse, Lever, and Ashby boards from the registry. Keep each board bounded, preserve its board identity, and isolate failures so one slow board does not block the pack.
3. **Review pack:** inspect `candidate-manual-review` and `lead-only` entries after the fast packs. These are not automatic sources until the official careers path, offer URL, location eligibility, and access method are verified.

Workers return candidate evidence and bounded diagnostics only. The lead verifies each original before using the offline batch tool. Use source-specific timeouts, `Retry-After` for rate limits, pagination where permitted, and `Promise.allSettled`-style isolation. Do not repeat the same query serially across every site, and do not count a source as covered merely because its homepage was visited.

### User-provided source/tool intake

When the user supplies websites, APIs, feeds, browser tools, or source-specific scripts, register them in `Agent/data/job-source-catalog.json` before using them. The minimum intake is:

```text
name:
official search or API URL:
method: api | feed | authorized-scraping | manual-review | lead-only
countries or eligibility:
role families:
pagination or result limit:
access/rate-limit notes:
```

Classify the entry as a verified runtime source, verified company ATS, manual-review source, lead-only source, or blocked/unavailable path. A supplied URL is useful coverage memory, not permission to bypass access controls or proof that a current offer exists. Keep credentials, CV data, and private browsing context out of the registry and batches.

## Delivery channel

The default delivery channel is the Radar Laboral application, not the conversation. After discovery, delegated processing, import, and readback, leave the filtered catalog visible in the relevant Radar route. The chat handoff contains only the execution receipt, bounded counts, source coverage, known gaps, and the route/evidence pointer. Reproduce offer rows in chat only when the user explicitly asks for a chat list. Generate a PDF only after an explicit PDF request.

## Deliverable shape

Only for an explicitly requested list, lead with a coverage summary, then provide:

1. high-fit active offers;
2. possible offers with explicit gaps;
3. lower-confidence leads needing original-page verification;
4. discarded or closed examples when useful to explain the counts;
5. the next search expansion, if coverage is still incomplete.

This workflow is a reporting and external-operator procedure. It does not authorize scraping, login bypass, application endpoints, or changes to Radar's catalog boundary.
