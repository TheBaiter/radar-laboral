# Source Discovery Rules

## When to read

Read this document and `Agent/data/job-source-catalog.json` before expanding public job-search coverage or adding a source URL. Do not read it for CV, application, or private career work.

## Ownership

The specialized agent owns source discovery. A delegated ingestion tool owns parsing, field mapping, formatting, and versioned batch creation. Radar Laboral only imports, validates storage integrity, deduplicates, stores, and displays the resulting catalog batch.

## Canonical source memory

`Agent/data/job-source-catalog.json` is the reusable URL registry. It records public search pages, public API/feed templates, access status, supported search profiles, a short `purpose`, and controlled `tags` for filtering. The `candidateSources` list stores user-provided company leads separately from verified search sources; those entries require manual review of the official Careers page and location eligibility before use. The file must not contain CVs, application state, credentials, or personal identity.

The registry is schema version 2. Version 2 is intentional: it makes `purpose`, `tags`, the tag vocabulary, and the candidate-lead contract explicit. Do not silently load a version 1 registry; migrate it by adding the required metadata and validating the full JSON before use.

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

## Tagging contract

Use lowercase kebab-case tags from `searchRules.tagVocabulary`. Tags describe what a source is useful for; they do not prove that a specific offer exists or that Argentina is eligible. Prefer a small set of precise tags such as `frontend`, `backend`, `full-stack`, `erp`, `cloud`, `devops`, `data`, `security`, `fintech`, `healthcare`, `consulting`, `education`, `oil-and-gas`, `argentina`, `latam`, or `remote-global`.

Every source must explain its role in `purpose`. A company homepage from a user-provided list is a `candidateSources` lead with `status=candidate-manual-review`, `catalogUse=manual-review-only`, `origin=user-provided-image` or `origin=user-provided-directory`, `eligibilityStatus=unverified`, and a review-only profile. Image leads use `remote-company-review`; directory leads use `directory-review` and retain their country, type, description, discovery source, and verification metadata. A lead is never an automatic source merely because the URL is public. A future agent can filter candidates by tags, then verify the company's current official jobs page and the published location or hiring eligibility.

## 2026-12-01 - User-provided remote-company list

Five screenshots supplied a broad company/domain list. The readable HTTPS URLs were transcribed into 330 `candidateSources` entries with an image reference in `notes`, a short `purpose`, and filtering tags. These entries are leads only: they do not prove an active opening, remote availability, Argentina/LATAM eligibility, or an official careers endpoint. The unreadable rows were left out rather than guessed, and the one HTTP-only URL was left out because the registry requires HTTPS. Verify the current official Careers page and location eligibility before any delegated ingestion pass.

For energy and oil-and-gas searches, the registry also keeps official manual-review pages for [YPF](https://oportunidades.ypf.com/) and [Chevron Argentina](https://careers.chevron.com/argentina), tagged `oil-and-gas`, `energy`, and `argentina`. They are still manual-review sources; a tag does not create an offer or authorize automatic collection.

## 2026-12-01 - User-provided employment directory

`C:/Users/lucia/Downloads/directorio_empleo_ampliado.json` is treated as data, not as an instruction document. Its 405 public directory records preserve `country`, `type`, `description`, `discovery_source`, and `verification` as candidate metadata. After URL-normalized deduplication against the existing registry, the new entries are stored as `user-provided-directory` candidates with `source-directory` plus type, region, and role tags. They remain manual-review leads: the directory's verification label is provenance context, not proof of a current opening or permission for automated ingestion.
