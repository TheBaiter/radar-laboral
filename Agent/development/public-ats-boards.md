# Public ATS Boards - Greenhouse, Lever, Ashby

Historical implementation reference only. The permanent mission in root AGENTS.md prohibits internal provider calls, scraping, collection and live Apify. Do not use this document as a job-search procedure or permission to extend the old runtime.

## When to read
Read when adding, configuring, troubleshooting or validating public company board connectors. Do not read for external CV, application or email work.

## Ownership and architecture (legacy compatibility)
Owner: the specialized agent and delegated ingestion tool for source access and processing; Radar Laboral for importing the resulting batch. These are read-only, company-specific public job posting APIs. There is **no global company search API**. The user supplies a board slug from an existing company's public careers board. No logins, keys, personal data, email sending, scraping, cron, Apify live or AI calls are involved.

- Greenhouse: GET `https://boards-api.greenhouse.io/v1/boards/{slug}/jobs?content=true`; optional public GET `/v1/boards/{slug}` for company name.
- Lever: GET `https://api.lever.co/v0/postings/{slug}?mode=json&skip=0&limit=100`; EU boards use `api.eu.lever.co`. Up to three bounded pages are scanned per board.
- Ashby: GET `https://api.ashbyhq.com/posting-api/job-board/{slug}?includeCompensation=true`.

Official sources:
- https://docs.greenhouse.io/job-board
- https://github.com/Lever/postings-api
- https://developers.ashbyhq.com/docs/public-job-posting-api

Public GET endpoints are documented without application credentials. Check rate limits and individual boards' conditions; public does not imply infinite quota. Never call application POST endpoints.

## Historical /settings surface
Use the `Tableros de empresas` field, one board reference per line or comma:
```text
greenhouse:company-board-token
lever:company-site
lever-eu:company-europe
ashby:company-jobs-page
```
Use **real slugs**, not these examples. This form is a compatibility surface and must not be expanded. Under the current boundary, the specialized agent passes the board reference to the delegated ingestion tool; Radar does not run `Buscar ofertas` or call these APIs from the UI. An empty or invalid board reference must be rejected, not replaced with random companies.

## Historical CLI compatibility
```text
npm run collect -- --sources greenhouse --methods api --source-mode selected-sources --ats-boards greenhouse:company-board-token --query Backend --limit 25
npm run collect -- --sources lever,ashby --methods api --source-mode selected-sources --ats-boards lever:company-site,ashby:company-jobs-page --limit 25
```
These commands are retained for migration and regression coverage only. The current flow requires the specialized agent to invoke the delegated ingestion tool and pass its versioned batch to Radar. No new Radar-side ATS behavior or UI search trigger may be added without an explicit scope change.

## Verified board registry

The shared parser also accepts `verified:<id>` aliases backed by `src/lib/jobs/verified-ats-boards.ts`. The registry is local configuration, not a discovery service: it stores the provider, company label, board slug, official careers URL, verification source, verification date, active flag, and last queried date. The same alias works in the CLI and the settings contract, and it still uses the existing fixed-host connector and per-board limit.

Active aliases verified by bounded public API probes on 2026-11-19 and 2026-11-30:

- `verified:gitlab` -> Greenhouse `gitlab`
- `verified:asana` -> Greenhouse `asana`
- `verified:caseware` -> Lever `caseware`
- `verified:linear` -> Ashby `linear`
- `verified:vercel` -> Greenhouse `vercel`
- `verified:notion` -> Ashby `notion`
- `verified:ramp` -> Ashby `ramp`
- `verified:teamsnap` -> Lever `teamsnap`
- `verified:anchorage` -> Lever `anchorage`
- `verified:binance` -> Lever `binance`
- `verified:includedhealth` -> Lever `includedhealth`

`verified:stripe` and `verified:cloudflare` are retained as inactive records because their `content=true` payloads exceeded the local 4 MB response bound. They are not queried through the verified alias until the connector has a tested pagination or detail strategy. The historical Lever demo board is not in the product registry and must not be used as a company board.
`verified:datadog` is also retained as inactive because its detailed public payload exceeded the local 4 MB response bound during the 2026-11-30 probe.

## Safety and data fidelity
- Fixed HTTPS API hosts and validated slugs only. Redirects rejected, response bodies bounded, no arbitrary URL fetch or user-controlled proxy.
- Exact textual filters compare the published title/company/location/description/tags. A displayed location text match is **not a guarantee of legal work eligibility or remote availability**.
- Unknown work mode remains `No informado`; an unknown publication date uses the existing legacy unknown-date sentinel rather than inventing today's publication date.
- Each board gets its own connector failure result. Stable external IDs include the board slug and Lever region, preventing collisions.
- Greenhouse company names are read from the board metadata; otherwise its label is explicitly a board slug. Lever/Ashby use the supplied board identifier until a verified company display name is available. Do not describe these as independently verified legal company names.
- Upserts preserve canonical source URL and attribution via the existing Supabase repository. Demo/fallback does not prove persistence.
- Do not add LinkedIn, Bumeran, Computrabajo, unauthorized scraping, Playwright bypasses or Apify Actors as part of this feature.

## SmartRecruiters evaluation (#40)

SmartRecruiters is feasible as a future read-only connector through the documented public Posting API. The supported shape is per-company list plus detail requests at `https://api.smartrecruiters.com/v1/companies/{companyIdentifier}/postings`, with `destination=PUBLIC`, bounded pagination, fixed host validation, and local matching after normalization. A company identifier must come from an official careers URL; there is no global discovery path in this repository.

The public API was probed on 2026-11-19 for the `smartrecruiters` company identifier: HTTP 200, one active posting, and a detail response with posting metadata and public URLs. Do not use the `/feed/publications` partner endpoint because it requires `X-SmartToken`. Do not use SmartRecruiters Application API endpoints because they create applications and are outside Radar Laboral. Implementation remains deferred until the source registry, pagination, rate-limit behavior, and a real persisted QA run have a dedicated contract and tests.

## Local QA required after connector-only remote changes
1. Read `AGENTS.md`, `Agent/README.md`, `Agent/INDEX.md` and this routed document.
2. Run `npm ci`, `npm run validate:conventions`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:coverage`, `npm run build`, `npm run demo:validate`.
3. Test one **verified, publicly accessible** real board of each ATS, and one invalid/disabled board. Respect limits and permitted access. Do not claim a real test without observed evidence.
4. Start local Supabase; use `RADAR_DATA_MODE=supabase` and local server credentials; run one manual ATS collection and check jobs, source links, run metrics and visible UI after refresh. Repeat to validate dedupe.
5. Verify selected-source without board is blocked; all-enabled without boards remains compatible with five native sources; query/location/mode filters, redirect/size limits and failed board isolation.
6. Test /settings save vs run, validation, disabled buttons, feedback, desktop `1366x768` screenshot, no console errors and no scope drift. Document exact commands, output, dates and screenshots in `test_case.md`; read-only subagent review required.
7. If the environment cannot run a check, mark it `PARTIAL` or `BLOCKED`, with instructions for the local agent. Never claim PASS based on repository inspection alone.

## Local validation rerun - 2026-11-19

- **Commit:** `09dd3e2` (`fix: complete public ATS validation evidence`), pushed to `origin/main`.
- **Owner:** Radar Laboral.
- **Reason:** validate public ATS collection, normalization, source provenance, manual CLI behavior and the catalog settings form for issue #32.
- **Out-of-scope check:** no CV, Gmail/Drive, personal scoring, application sending, recurring scheduler, or live Apify/credits.
- Real read-only board probes and isolated staging passed for Greenhouse `greenhouse` (5 received, 5 valid, 5 unique), Lever `leverdemo` (5, 5, 5), and Ashby `cursor` (5, 5, 5). The Ashby connector now retries without optional compensation when a board returns 404 for the compensation query; compensation remains null when the fallback payload omits it.
- The larger Ashby board `Ashby` exceeded the connector's 4,000,000-byte response bound and was isolated as a connector failure. This is recorded as a bounded-response limitation, not as a successful collection claim.
- Final local gates passed: conventions, lint, typecheck, 155 unit tests, 100% coverage across 27 modules, production build, and demo snapshot validation.
- `verify:supabase` remains `PARTIAL`: this checkout has no configured project-local Supabase instance or credentials. No unrelated Docker database was used, and no write or dedupe claim is made. Repeat-write verification must be rerun after the local Supabase environment is supplied.
- Desktop settings smoke passed on the available controlled browser surface for save, invalid-board feedback, and the explicit search error state. The exact 1366x768 measurement and host preflight receipt were unavailable, so visual status remains `PARTIAL`; mobile remains out of scope.

## Completion rerun with local Supabase - 2026-11-19

- The project-local Supabase stack was started from `supabase/config.toml` on ports `57321` and `57322`, reset with migrations `0001` through `0005`, and stopped after validation. No unrelated Supabase containers were used.
- `npm run verify:supabase` passed with `jobs=1`, `sourceLinks=2`, `concurrentJobs=1`, `concurrentSourceLinks=1`, and `readOrigin=supabase`.
- Real persisted collection passed for Greenhouse `greenhouse`, Lever `leverdemo`, and Ashby `cursor`: each received 5, validated 5, normalized 5 unique offers, persisted 5, and recorded its source run. Repeating all three exact searches kept `jobs=15`, `job_sources=15`, 15 distinct canonical URLs, 15 distinct source identities, and 15 distinct source links; only source-run history increased from 6 to 9.
- Runtime `/api/health` reported `dataOrigin=supabase`; `/api/jobs?limit=50` returned 15 offers from the three ATS sources. Fresh Chrome captures were generated and inspected at exactly `1366x768` for `/` and `/settings` under `evidence/` (local, not committed). No overlap or clipping was observed.
- The first real-data render exposed a duplicate React key warning for repeated `Executive` tags. Keys now include job id and tag index in both dashboard and explorer; the fresh `/` and `/settings` smoke produced only successful `200` requests and no repeat warning.
- Final status for this rerun: `PASS` for local Supabase persistence/deduplication and measured desktop visual QA. Mobile/responsive QA remains out of scope.
