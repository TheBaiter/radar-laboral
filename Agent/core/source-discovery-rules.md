# Source Discovery Rules

## When to read

Read this document and `Agent/data/job-source-catalog.json` before expanding public job-search coverage or adding a source URL. Do not read it for CV, application, or private career work.

## Ownership

The specialized agent owns source discovery. A delegated ingestion tool owns parsing, field mapping, formatting, and versioned batch creation. Radar Laboral only imports, validates storage integrity, deduplicates, stores, and displays the resulting catalog batch.

## Canonical source memory

`Agent/data/job-source-catalog.json` is the reusable URL registry. It records public search pages, public API/feed templates, access status, supported search profiles, and the rule for whether a source can become catalog provenance. The file must not contain CVs, application state, credentials, or personal identity.

The detailed verified company-board allowlist remains in `src/lib/jobs/verified-ats-boards.ts` for compatibility and is referenced by the public ATS source entry. Do not duplicate company board slugs in this file.

## Status meanings

- `existing-runtime-source`: an existing compatibility feed; it does not change the current agent-to-tool boundary.
- `verified-company-ats`: a bounded public company board with a verified API path and explicit location review still required.
- `candidate-manual-review`: an official page that may be reviewed for original links but is not an automated Radar source.
- `lead-only`: a directory or aggregator used only to discover the original employer or offer URL.
- `registry-template`: a public API template that needs a verified company board slug before use.
- `verified-but-bounded`: a source with a known public path that currently exceeds a local safety bound and must stay out of automated import.

## Mandatory rules

1. Start from the registry and keep existing entries; do not rediscover or replace the source memory ad hoc.
2. Prefer official APIs, feeds, and company ATS boards. Preserve the original offer URL and source URL.
3. Confirm location, work mode, date, and hiring eligibility from the published offer. Never infer them from the source brand or the word `remote`.
4. Send raw results through the delegated ingestion tool. The agent must not hand-edit normalized rows or fabricate missing fields.
5. Treat manual-review and lead-only sources as leads until a reviewed original link is imported through the explicit batch boundary.
6. Do not bypass login, CAPTCHA, bot controls, rate limits, robots, or terms. Do not run application endpoints.
7. Keep CVs, messages, applications, and private identity outside Radar and outside Git.
