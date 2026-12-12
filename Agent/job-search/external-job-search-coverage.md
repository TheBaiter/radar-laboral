# External Job-Search Coverage Workflow

## When to read

Read this document when the external ChatGPT/Codex operator is asked for a broad or personalized job search, in any confirmed geographic scope, or when the user challenges search coverage. This document is for external discovery and reporting. It does not add a live search feature to Radar Laboral.

## Owner and boundary

- Repository owner: Radar Laboral for this routing document only.
- Operational owner: specialized external operator for public offer discovery and private fit assessment.
- Radar owner: Radar Laboral only validates, deduplicates, stores, and displays an imported catalog batch.
- Reason: make search coverage measurable and prevent a short validated shortlist from being presented as the full market.
- Out-of-scope check: no CV, Gmail/Drive, private identity, application sending, recurring scheduler, live Apify credits, or external search trigger in Radar.

The user's CV and personal fit assessment remain outside tracked files and outside the Radar runtime. If raw public offers are transformed for Radar, route them through the delegated, versioned ingestion tool and explicit import boundary. Do not hand-edit a normalized catalog batch in model output.

## Failure this prevents

Never use the number of final recommendations as the number of market opportunities. A prior search reported 27 validated listings after using narrow exact-stack and direct-ATS filters before completing broad discovery. That was a shortlist, not complete coverage.

## Two-pass search

### Pass 0 - confirmed profile

1. Read `job-search/search-profile-questionnaire.md` and the reusable private interview.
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

1. Read the last persisted catalog and its latest `updatedAt`/`discoveredAt` values before discovery.
2. Use the relevant registered and newly discovered permitted sources for the selected geography/role matrix, through the agent's own tools. Never run Radar's legacy collectors.
3. Use the delegated versioned ingestion tool to create batches. Do not hand-edit normalized records.
4. Import the batches, read the catalog back, and compare raw, unique, new, duplicate, discarded, stale/closed, and technical-match counts with the previous run.
5. Leave the imported technical projection in Radar. The dashboard's `Destacadas` section is a deterministic triage view led by fresh observation time; it is not personal fit scoring.
6. Report remaining country, source, pagination, or blocked-path gaps. Do not call the run complete when those gaps prevent the declared coverage.

No scheduler, cron, background collector, or paid actor is created by this contract. A future standing schedule requires an explicit user-requested frequency and the supported automation path outside Radar.

## Fast discovery path

The objective is broad coverage with bounded latency, not a longer serial list of websites. Use the source registry to build three passes:

1. **Fast pack:** if relevant and permitted, use the external agent's tools to inspect public feeds (`remotive`, `jobicy`, `remoteok`, `himalayas`, and `getonbrd`) in parallel. Run role-family and geography variants in the same delegated execution when the source supports them.
2. **ATS pack:** fan out only verified public Greenhouse, Lever, and Ashby boards from the registry. Keep each board bounded, preserve its board identity, and isolate failures so one slow board does not block the pack.
3. **Review pack:** inspect `candidate-manual-review` and `lead-only` entries after the fast packs. These are not automatic sources until the official careers path, offer URL, location eligibility, and access method are verified.

Each delegated run should emit one versioned batch plus bounded per-source diagnostics. Use source-specific timeouts, `Retry-After` for rate limits, pagination where permitted, and `Promise.allSettled`-style isolation. Do not repeat the same query serially across every site, and do not count a source as covered merely because its homepage was visited.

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

Lead with a coverage summary, then provide:

1. high-fit active offers;
2. possible offers with explicit gaps;
3. lower-confidence leads needing original-page verification;
4. discarded or closed examples when useful to explain the counts;
5. the next search expansion, if coverage is still incomplete.

This workflow is a reporting and external-operator procedure. It does not authorize scraping, login bypass, application endpoints, or changes to Radar's catalog boundary.
