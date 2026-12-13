# Source Discovery Rules

## When to read

Read this document and `Agent/data/sources/INDEX.md` before every live job search, including repeated searches, or before adding a source URL. Read only relevant generated pages or use the bounded source CLI; do not load the giant canonical JSON files just to search. For live searches also follow external-job-search-coverage.md before discovery. For public research skip all personal and offer processing. It is not a CV, application, or private career-management procedure.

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

The generated index groups the original source records by category, with small pages of up to 25 records. Use it manually when the CLI is unavailable. With the CLI use `npm run --silent radar "--" sources tags` to discover labels, then `sources --tag TAG --tag TAG` (exact AND), `--kind source|candidate|employer|ats`, `--category CATEGORY`, `--country COUNTRY`, `--limit N` and `--offset N`. The response includes total and nextOffset. Use `sources --id KIND:ID` for full metadata (including API URLs, source evidence or employer employment URLs). No source query visits the web or reads the user's catalog. Country and tags are recorded metadata, not proof of eligibility; missing metadata or stale classifications can miss useful sources. Try alternative tags/category/country and independent web discovery. Never restrict coverage to the filtered subset.

Canonical JSON/ATS data is unchanged. For verified public updates edit only the appropriate owner record, regenerate `npm run sources:index`, and check `npm run sources:index "--" --check`; never edit a generated view. Remove obsolete generated files only after reviewing the reported paths.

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
4. Discovery workers return evidence and stop. Only the lead selects offers and sends selected input through the offline ingestion tool. Never edit the persisted catalog directly or fabricate missing fields.
5. Treat manual-review and lead-only sources as discovery leads. Verify the original offer before classifying it as current; importing a link alone does not verify availability.
6. Do not bypass login, CAPTCHA, bot controls, rate limits, robots, or terms. Do not run application endpoints.
7. Keep CVs, messages, applications, and private identity outside Radar and outside Git.

## Tagging contract

Use lowercase kebab-case tags from `searchRules.tagVocabulary`. Tags describe what a source is useful for; they do not prove that a specific offer exists or that Argentina is eligible. Prefer a small set of precise tags such as `frontend`, `backend`, `full-stack`, `erp`, `cloud`, `devops`, `data`, `security`, `fintech`, `healthcare`, `consulting`, `education`, `oil-and-gas`, `argentina`, `latam`, or `remote-global`.

Every source must explain its role in `purpose`. A company homepage from a user-provided list is a `candidateSources` lead with `status=candidate-manual-review`, `catalogUse=manual-review-only`, `origin=user-provided-image` or `origin=user-provided-directory`, `eligibilityStatus=unverified`, and a review-only profile. Image leads use `remote-company-review`; directory leads use `directory-review` and retain their country, type, description, discovery source, and verification metadata. A lead is never an automatic source merely because the URL is public. A future agent can filter candidates by tags, then verify the company's current official jobs page and the published location or hiring eligibility.

## 2026-12-01 - User-provided remote-company list

Five screenshots supplied a broad company/domain list. The readable HTTPS URLs were transcribed into 330 `candidateSources` entries with an image reference in `notes`, a short `purpose`, and filtering tags. These entries are leads only: they do not prove an active opening, remote availability, Argentina/LATAM eligibility, or an official careers endpoint. The unreadable rows were left out rather than guessed, and the one HTTP-only URL was left out because the registry requires HTTPS. Verify the current official Careers page and location eligibility before any delegated ingestion pass.

For energy and oil-and-gas searches, the registry also keeps official manual-review pages for [YPF](https://oportunidades.ypf.com/) and [Chevron Argentina](https://careers.chevron.com/argentina), tagged `oil-and-gas`, `energy`, and `argentina`. They are still manual-review sources; a tag does not create an offer or authorize automatic collection.

## 2026-12-01 - User-provided employment directory

`an authorized external public-source directory JSON file` is treated as data, not as an instruction document. Its 405 public directory records preserve `country`, `type`, `description`, `discovery_source`, and `verification` as candidate metadata. After URL-normalized deduplication against the existing registry, the new entries are stored as `user-provided-directory` candidates with `source-directory` plus type, region, and role tags. They remain manual-review leads: the directory's verification label is provenance context, not proof of a current opening or permission for automated ingestion.

## Bounded source reads and registry updates

- For a local-employer or nearby job search, consult `Agent/data/sources/INDEX.md` and `radar sources --kind employer` with relevant locality tags before discovery; update only when reusable public source knowledge changes. Do not load it for unrelated searches or engineering.
- Before every live job search or source expansion, read `Agent/job-search/source-discovery-rules.md` and `Agent/data/sources/INDEX.md`; choose relevant pages or use the bounded `radar sources` CLI. Do not load complete registry JSON or implementation code for routine search. Canonical JSON and legacy ATS data remain unchanged; edit their owning records only for verified public knowledge, regenerate views with `npm run sources:index`, and check with `npm run sources:index "--" --check`. Preserve access statuses.
