# Local Employer Website Discovery

## Purpose

Use this document for the explicit local-employer pass coordinated by the specialized agent and delegated to an ingestion tool. The current confirmed scope is Cruz del Eje, Cordoba, Argentina, plus the explicitly named nearby areas Capilla del Monte and Villa de Soto. The persistent URL memory also has the user-requested priority regions Cordoba and Buenos Aires. Those regions broaden discovery memory only; they do not enable automatic scanning. The tool may inspect official employer websites and extract only public `schema.org/JobPosting` records when permitted; Radar imports the resulting verified catalog batch.

## Persistent local website memory

Read `Agent/data/local-employer-catalog.json` before every local or nearby search. It is the fast first-pass index of official organization websites, activities, localities, employment channels, and verification dates. Use its `officialUrl` and `employmentUrls` before broad discovery, then search for new official domains. An `employmentUrl` may be the general official site when no dedicated careers page exists; `employmentSignal` explains that limitation.

Update that JSON after every local search. Refresh top-level `updatedAt` and `lastSearch`, keep existing entries, refresh `lastVerifiedAt` and employment signals when evidence changes, add new organizations only after official HTTPS and locality verification, and record the search date and limitations in `test_case.md`. `scope.priorityRegions` is an explicit discovery-memory allowlist, not a residence, commute radius, or automatic source list. This update is mandatory even when no new vacancy is found. The JSON is agent memory and source discovery context, not evidence of an active `oferta laboral`; only the delegated ingestion tool followed by the Radar import boundary can create a job record.

Do not store a home address, coordinates, commute radius, transport preference, CV, applicant identity, credentials, or raw third-party job bodies in this memory. Do not add aggregator, mirror, social, directory, or guessed URLs as official employer entries.

## Ownership and boundary

Owner: Specialized agent/tool for public discovery; Radar Laboral for batch validation, deduplication, provenance, local persistence, and catalog presentation.

The flow does not store a home address, coordinates, commute history, CV, private applicant data, or personal score. It does not contact an employer, submit an application, send a CV, automate a visit, schedule polling, scrape restricted portals, bypass robots/CAPTCHA/login controls, or run Apify.

An employer directory entry, a contact page, a `Trabaja con nosotros` form, or a page with no structured vacancy is research context, not an `oferta laboral`. Never create a placeholder job for it. A user-facing external report may mention the organization and public channel separately; only a verified posting enters Radar.

## Required workflow

1. Confirm the locality or region from the user's current instruction. Use Cruz del Eje, Capilla del Monte, and Villa de Soto as explicit nearby areas, and use Cordoba and Buenos Aires as the current priority discovery regions because the user named them. Do not infer a precise residence, commute radius, or preferred transport.
2. Use the persistent JSON memory as the first source list, then discover candidate organizations through public search, municipal/business directories, sector associations, and local news. These are discovery leads only, never automatic offer sources.
3. Verify the organization and exact official HTTPS domain. Prefer the organization's own website, official municipality domain, official public association page, or a verified public company board. Do not promote a directory/social/profile URL into the registry without an official-domain check. Update the persistent JSON memory with every verified new organization or changed employment channel.
4. If a source is eligible for automatic `local-web` scanning, set its `runtime.scanEnabled`, `runtime.category`, `runtime.scanUrls`, and `runtime.verificationUrl` in the JSON memory. `src/lib/jobs/local-employer-sources.ts` derives the executable allowlist from those entries; do not maintain a second hand-written source list. Keep scan pages on the same exact HTTPS hostname.
5. Delegate the explicit source pass to the approved ingestion tool. The specialized agent and that tool own retrieval, parsing, formatting, and batch creation; Radar only validates and imports the resulting versioned batch. Do not run the Radar collector as the normal path. The current legacy command is retained only as migration reference and must not be presented as the delegated flow:

   ```text
   npx tsx scripts/collect.ts --sources local-web --methods authorized-scraping --source-mode selected-sources --local-employers "mutual-22-de-septiembre,municipalidad-cruz-del-eje,ugo-delivery-cruz-del-eje,fincas-de-cruz-del-eje,roberto-alvarez-y-hijos" --locations "Cruz del Eje" --limit 25
   ```

   Omit `--local-employers` to scan every currently curated local source. Use `--query`, `--keywords`, and `--work-modes` only as technical filters; they must not be treated as personal profile data. The specialized agent must not manually transform the output; the delegated tool must emit the versioned batch.
   `--local-employers` selects which employer websites to inspect; `--locations` filters the location published inside a parsed offer and does not infer a nearby employer area.
6. The delegated tool fetches only curated pages with HTTPS, exact-host allowlisting, manual redirects, a bounded response, a timeout, and the existing `schema.org/JobPosting` parser. It does not execute page JavaScript or discover arbitrary links.
7. Import the tool-produced batch through Radar and review `data/local/catalog.json` readback. Record fetched, valid, unique, duplicate, failed, and persisted counts per employer. A completed source with `fetchedCount=0` means no public JobPosting was found on the scanned page; the Runs UI labels this as `Sin vacantes publicas`. It is not a failure and not evidence that the employer is not hiring elsewhere.
8. For every persisted offer, retain the original offer URL, `source=local-web`, the deterministic hashed external identity, observed time, normalized location/work mode, and the official page provenance. The import receipt keeps the employer-specific technical evidence; the normal local dedupe and detail UI apply.
9. For a candidate without an official website or without a public structured vacancy, keep it in the research notes/report only. Do not use the manual reviewed-link importer to disguise an unverified vacancy as an API or website result.
10. Update the persistent JSON memory and `test_case.md` with the exact command, date, per-source result, local catalog readback, limitations, and any new test cases. Never claim an active opening from a page that only offers a general contact channel.

## Curated sources currently verified

- `mutual-22-de-septiembre`: official site `https://mutual22deseptiembre.net/`; local mutual in Cruz del Eje.
- `municipalidad-cruz-del-eje`: official site `https://cruzdeleje.gob.ar/`; local public employer/organization.
- `ugo-delivery-cruz-del-eje`: official local opportunity page `https://www.ugodeliveryapp.com/institucional/trabaja.php`; this is a local service/revenue channel and must not be mislabeled as salaried employment unless a structured offer says so.
- `fincas-de-cruz-del-eje`: official company page `https://fincasdecruzdeleje.com/empresa/`; local olive and honey producer.
- `roberto-alvarez-y-hijos`: official company page `https://robertoalvarezehijos.com/nosotros`; local olive and table-olive producer.

These entries are a verified starting set, not an exhaustive company directory. Candidate research such as Cooperativa Agropecuaria La Regional or other local organizations needs an official-domain verification before it becomes a scan source. The broader Cordoba and Buenos Aires memory entries below remain discovery references until a delegated ingestion pass validates a specific source for structured postings.

## Memory-only local sources

The following organizations are kept in `Agent/data/local-employer-catalog.json` for future URL-first discovery but are not automatic `local-web` sources because no structured scan was authorized or verified in this pass:

- `sanatorio-de-la-canada`: official careers page in Capilla del Monte; the prior `Enfermero/a Especialista` role is a manual-review offer with unknown freshness.
- `mayorista-santa-rita`: company site in Villa de Soto with stated coverage of Cruz del Eje; no public employment channel observed.
- `municipalidad-capilla-del-monte`: official municipal domain discovered, but direct fetch timed out; do not scan until verified.
- `municipalidad-villa-de-soto`: official municipal site reviewed with no structured vacancy observed.

The 2026-11-30 expansion adds official employment or careers pages for organizations such as Coca-Cola Andina, Grupo Arcor, Stellantis, Renault, Bancor, Naranja X, Fudo, BYMA, Chevron Argentina, Atento, Kevingston, and Grupo Dass, plus other verified Cordoba and Buenos Aires employers. They are all memory-only (`runtime.scanEnabled=false`) in this pass. The catalog stores URLs and public verification notes, not CVs, applicant identity, credentials, or applications. Naranja X was retained with a public careers URL even though the bounded local probe returned HTTP 403; it must remain memory-only until a permitted delegated tool verifies access.

For freshness, `lastVerifiedAt` means the organization/site evidence was checked. `lastOfferObservedAt` and `offerFreshness` apply only when a public role was observed; they do not assert that a vacancy is still open.

## 2026-11-20 - Nearby-area manual offer review

The user explicitly expanded the search request to Cruz del Eje and its surroundings. The nearby pass used Capilla del Monte as an explicit search area; it did not infer a home address, commute radius, or transport preference.

- The official Sanatorio de la Canada careers page publishes `Enfermero/a Especialista` in Capilla del Monte and lists intensive-care certification, nursing credentials, hospital experience, and an application link. The page also publishes the recruitment email `seleccion@sanatoriodelacanada.com.ar`.
- The page was reviewed as a public official source on 2026-11-20. Its HTML did not expose a machine-readable `JobPosting`, and its linked external portal required JavaScript verification in the search environment. Therefore it was not represented as an automatic `local-web` result.
- One human-reviewed catalog offer was imported from the official page with `source=manual-review`, the original URL, `workMode=Presencial`, and an unknown publication date. This makes it visible in the local frontend without claiming that the application portal or vacancy freshness was automatically verified.
- A secondary `Carnicero/a` result attributed to Adecco in Capilla del Monte was not imported: the mirror attributed it to Computrabajo, the primary page was blocked by robot verification, and the listing could not be confirmed from an official Adecco page. Aggregators, job mirrors, generic CV forms, and remote or mislocated results remain research leads only.

### Reproducible evidence

```text
npx tsx scripts/import-reviewed-offers.ts --file data/agent-staging/local-search-2026-11-20.json --persist
```

The import reported `received=1`, `unique=1`, and `insertedOrUpdated=1`. A local readback reported `548 jobs`, `548 sourceLinks`, and `61 sourceRuns`; the imported offer is the single `manual-review` record and is intentionally not counted as a `local-web` source-run result. The staging file was temporary and must be removed after readback.

Official review page: `https://sanatoriodelacanada.com/trabaja-con-nosotros/`.
Secondary lead kept out of the catalog: `https://dametrabajo.com/aviso/carnicero-a-capilla-del-monte-adecco-argentina-s-a-e7cc3d2486ef810`.

## 2026-11-30 - Cordoba and Buenos Aires careers-memory expansion

The user explicitly prioritized Cordoba and Buenos Aires and requested a broad registry of companies with an official `trabaja con nosotros`, `empleo`, `carreras`, `RRHH`, or equivalent channel. The pass added 39 official employer pages and brought the persistent memory to 48 organizations. It stores only company names, localities, official URLs, employment URLs, public evidence, and verification dates.

- Official pages were verified for a broad mix of food and beverage, automotive, manufacturing, finance, technology, energy, retail, logistics, security, professional services, telecommunications, and wholesale organizations.
- The catalog was not treated as an offer feed. No delegated ingestion run occurred, so this pass claims zero new job offers and persisted zero new offers.
- All 39 additions have `runtime.scanEnabled=false` and empty `runtime.scanUrls`; the executable local-web allowlist remains the original five verified Cruz del Eje sources.
- Direct bounded probes returned HTTP 200 for the accessible official pages. Naranja X returned HTTP 403 and was retained as a memory-only URL with that limitation recorded; it was not promoted to an executable source.
- External job portals, aggregators, social profiles, and pages without an official-domain relationship were not promoted into this employer memory.

## Acceptance criteria

- The specialized agent delegates local-source processing to the approved tool and does not manually format or merge offer records.
- A generic remote/API run does not fetch local websites; local scanning requires explicit `sources=local-web` and `methods=authorized-scraping`.
- One employer failure does not prevent other curated employers from running.
- A page with no `JobPosting` produces zero jobs and a completed technical run, without a fabricated listing.
- A valid public `JobPosting` is normalized, filtered, deduplicated, persisted locally, and visible with its original URL.
- Unknown employer IDs and non-official hosts are rejected before network access.
- External identities are derived from the official offer URL and do not store a raw URL in the provider ID; an offer URL on another host is discarded.
- The flow remains explicitly agent-invoked and tool-processed; all evidence is reproducible from the tool batch, import receipt, and registry.
