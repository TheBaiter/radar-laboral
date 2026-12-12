# Source directory index

Generated navigation views. Source records are references, not verified vacancies or permission to automate a website. Do not read every page. Choose a relevant category and page, or query the offline CLI by tags/country. Original registry JSON and legacy ATS records remain canonical. Never edit generated pages directly.

`npm run --silent radar -- sources --tag argentina --tag job-board`

`npm run --silent radar -- sources tags`

`npm run --silent radar -- sources --id KIND:ID`

Default 25 results; use --limit (max 100) and --offset. Country is directory coverage metadata, not hiring eligibility. Candidate records require verification.

| Group | Records | Pages |
| --- | ---: | --- |
| source/aggregator-lead | 1 | [Unknown / LaburoCerca Tecnologia to Unknown / LaburoCerca Tecnologia](source/aggregator-lead-01.md) |
| source/argentina-public-portal | 2 | [Unknown / Portal Empleo to Unknown / Trabajo en Red](source/argentina-public-portal-01.md) |
| source/company-ats | 1 | [Unknown / Public company ATS APIs to Unknown / Public company ATS APIs](source/company-ats-01.md) |
| source/company-careers | 9 | [Unknown / Chevron Argentina Careers to Argentina / YPF Careers](source/company-careers-01.md) |
| source/industry-directory | 1 | [Unknown / CESSI to Unknown / CESSI](source/industry-directory-01.md) |
| source/latam-tech-board | 1 | [Unknown / Get on Board to Unknown / Get on Board](source/latam-tech-board-01.md) |
| source/remote-board | 4 | [Internacional / Himalayas to Internacional / Remotive](source/remote-board-01.md) |
| ats/verified-ats | 14 | [Unknown / Anchorage Digital to Unknown / Vercel](ats/verified-ats-01.md) |
| employer/local-employers | 48 | [Argentina / Adcap to Argentina / Kevingston](employer/local-employers-01.md) · [Argentina / Mayorista Santa Rita to Argentina / YPF Guareschi Hermes](employer/local-employers-02.md) |
| candidate/company-homepage | 330 | [Unknown / Dropbox to Unknown / Ergeon](candidate/company-homepage-01.md) · [Unknown / Estately to Unknown / FlightAware](candidate/company-homepage-02.md) · [Unknown / Flip to Unknown / GigSalad](candidate/company-homepage-03.md) · [Unknown / GitBook to Unknown / Hanzo](candidate/company-homepage-04.md) · [Unknown / Happy Cog to Unknown / Impala](candidate/company-homepage-05.md) · [Unknown / Impira to Unknown / KickBack Rewards Systems](candidate/company-homepage-06.md) · [Unknown / Kinsta to Unknown / Linaro](candidate/company-homepage-07.md) · [Unknown / Lincoln Loop to Unknown / Microsoft](candidate/company-homepage-08.md) · [Unknown / Mindful to Unknown / NodeSource](candidate/company-homepage-09.md) · [Unknown / NoRedInk to Unknown / Oracle](candidate/company-homepage-10.md) · [Unknown / Ordermentum to Unknown / Plai](candidate/company-homepage-11.md) · [Unknown / Platform Builders to Unknown / Quantify](candidate/company-homepage-12.md) · [Unknown / QuestDB to Unknown / Revolut](candidate/company-homepage-13.md) · [Unknown / Roadtrippers to Unknown / Salesforce](candidate/company-homepage-14.md) |
| candidate/consultora | 40 | [Argentina / Adecco Argentina to Argentina / Piroska y Asociados](candidate/consultora-01.md) · [Argentina / Plus Consultores to Argentina / Texia](candidate/consultora-02.md) |
| candidate/empresa | 137 | [Argentina / AB InBev to Argentina / Cargill](candidate/empresa-01.md) · [Argentina / Carrefour Argentina to Argentina / EY](candidate/empresa-02.md) · [Argentina / Farmacias Central Oeste to Argentina / Honda Motor Argentina](candidate/empresa-03.md) · [Argentina / Hospital Italiano de La Plata to Argentina / Nestlé](candidate/empresa-04.md) · [Argentina / Novartis to Argentina / Stellantis](candidate/empresa-05.md) · [Argentina / Syngenta to Argentina / Yacoub Real Estate](candidate/empresa-06.md) |
| candidate/portal | 176 | [Alemania / Bundesagentur für Arbeit to Argentina / Paso 1](candidate/portal-01.md) · [Argentina / Peón to Chile / Indeed Chile](candidate/portal-02.md) · [Chile / JobIsJob Chile to España / Infoempleo](candidate/portal-03.md) · [España / InfoJobs to India / Foundit India](candidate/portal-04.md) · [India / Naukri to México / Chambas](candidate/portal-05.md) · [México / Computrabajo México to Perú / Indeed Perú](candidate/portal-06.md) · [Perú / Laborum Perú to Venezuela / Computrabajo Venezuela](candidate/portal-07.md) · [Venezuela / Empleo en Venezuela to Venezuela / Empleo en Venezuela](candidate/portal-08.md) |
| candidate/publico_universitario | 20 | [Argentina / Bolsa de Trabajo Mendoza to Uruguay / Vía Trabajo](candidate/publico_universitario-01.md) |
| candidate/remoto_freelance | 24 | [Internacional / Contra to Internacional / Working Nomads](candidate/remoto_freelance-01.md) |

Total records: 808. Counts include overlapping references across registries. No eligibility or availability is inferred.

Canonical data: [job sources](../job-source-catalog.json), [local employers](../local-employer-catalog.json), [historical ATS records](../../../src/lib/jobs/verified-ats-boards.ts). Regenerate via `npm run sources:index`; verify via `npm run sources:index -- --check`.
