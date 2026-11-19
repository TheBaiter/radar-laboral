# Human-reviewed offer import (no portal scraper)

## When to read
Read when building or running the operator/browser-assisted job **import** boundary. The next source-acquisition priority is [#35](https://github.com/TheBaiter/radar-laboral/issues/35); this module does not replace public API collection, the company-board registry, or the permitted JSON-LD parser.

## Product and permission boundary
Owner: Radar Laboral, catalog ingestion only. ChatGPT/Codex/Work may review sources in their *own* separately authorized environment, but this repository never controls those sessions, inherits their credentials, accesses a local computer by implication, or fetches pages on behalf of the operator.

- LinkedIn's User Agreement restricts automated scraping/copying: https://www.linkedin.com/legal/user-agreement
- Bumeran's user terms restrict external machines/agents that navigate/search its pages: https://www.bumeran.com.ar/terminos-y-condiciones
- Computrabajo's legal terms and access restrictions require a source-specific review: https://ar.computrabajo.com/avisolegal/
- **Local execution is not an exemption.** Do not create Playwright/Puppeteer/cURL scripts, browser extensions or rotating proxies for restricted portals, and do not copy full third-party postings into this catalog through this path.
- Authorized APIs, official company ATS pages, permitted JSON-LD and user-supplied short link references are separate data acquisition methods. A human-reviewed link is not proof that an opening is still active.

## Contract v1: local, explicit, minimal
The importer consumes **only** a local JSON file inside the existing git-ignored `data/agent-staging/` directory. It never sends requests to the original URL. One batch has at most 50 items, a 256 KB file limit, and strict whitelisted facts:
```json
{
  "version": 1,
  "kind": "human-reviewed-offers",
  "reviewedAt": "2026-11-19T17:30:00Z",
  "offers": [
    {
      "url": "https://example.com/careers/123",
      "title": "Backend developer",
      "company": "Example Company",
      "location": "No informado",
      "workMode": "No informado"
    }
  ]
}
```
This is **fictional sample data**; it must never be included in real success counts. URLs, title and company are mandatory. Location, work mode, published date and short tech tags are optional, and may be included **only when established by the supplied evidence**. No description, copied job body, account identifiers, personal scores, applicant data, cookies, tokens or CV are accepted. `reviewedAt` is the supplied observation time, not an independent verified publication date.

The importer generates a stable SHA-256 URL identity, normalizes tracking parameters using the existing canonicalizer, sets source=`manual-review`, and passes the result through the existing `prepareJobBatch` and `persistJobs`. Missing publication dates remain unknown: the database stores `published_at = NULL` (never the review time), and the detail page displays `No informada`. A repeat import without a known publication date must not erase a date previously observed with evidence. The original URL identifies the website; source identity refers to **manual entry**, not an active scraper.

## Usage on the local PC
Save a locally reviewed file inside the ignored staging directory, for example `data/agent-staging/reviewed-offers.json`:

```powershell
# Preview: parses, validates and deduplicates; never contacts a website or Supabase.
npx tsx scripts/import-reviewed-offers.ts --file data/agent-staging/reviewed-offers.json

# Explicit persistence ONLY after reviewing the batch and configuring the REAL local database:
npx tsx scripts/import-reviewed-offers.ts --file data/agent-staging/reviewed-offers.json --persist
```

The default command is read-only preview with one JSON summary line and `persisted=0`. A persist request without `RADAR_DATA_MODE=supabase` plus server-only credentials fails closed. Stored records keep their URLs and are deduplicated by the existing database's canonical URL constraints. The batch importer does **not** promise independently verified vacancy status or an automatic original-site validation. The write is not a scheduled process. CLI errors emit safe, bounded JSON to stderr and do not print file contents or secrets.

## QA for local agents
1. Read `AGENTS.md`, `Agent/README.md`, `Agent/INDEX.md`, this file, the collection/ingestion document, and relevant error memory.
2. Run conventions, lint, typecheck, all unit tests/coverage, build and demo validation.
3. Exercise `reviewed-import.test.ts` with metadata, duplicates, URL schemes, date semantics, unknown/private fields, and size guards.
4. Preview one **synthetic** local file, prove no external requests/database writes, and test missing/oversized/path-escaped files. Verify symlink escape protection.
5. On **isolated local Supabase**, persist an authorized user-provided sample, verify the canonical URL and `manual-review` attribution, repeat import, verify dedupe, and check visibility in `/jobs`. Do not erase unrelated data. Count it separately from API-verified records.
6. Review README/Agent routing, source-of-truth and UI if changed; use mandatory independent read-only reviewers and record actual evidence in `test_case.md`. The GitHub connector cannot execute this PC QA and must not claim PASS.
