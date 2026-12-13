# Public ATS Reference - External Agent Only

Radar does not implement ATS connectors or fetch job boards. This reference preserves historical source knowledge for an external agent using its own authorized tools. Check the current official documentation, terms, board identity, geography and rate limits before use; these URLs are not evidence of current vacancies.

- Greenhouse public board: GET `https://boards-api.greenhouse.io/v1/boards/{slug}/jobs?content=true`; company metadata at the board path.
- Lever company board: GET `https://api.lever.co/v0/postings/{slug}?mode=json&skip=0&limit=100`; EU host api.eu.lever.co.
- Ashby public board: GET `https://api.ashbyhq.com/posting-api/job-board/{slug}?includeCompensation=true`.
- SmartRecruiters company postings: `https://api.smartrecruiters.com/v1/companies/{companyIdentifier}/postings`; historical public GET reference, not a global discovery engine. Do not use credential-required partner feeds or application endpoints.
- Documentation: https://docs.greenhouse.io/job-board ; https://github.com/Lever/postings-api ; https://developers.ashbyhq.com/docs/public-job-posting-api

The 14 historical board records (including inactive records and evidence) remain in src/lib/jobs/verified-ats-boards.ts and the generated public source directory. Use `radar sources` or the appropriate bounded reference page. Preserve original offer URLs, unknown fields, provenance and explicit date semantics. Never infer work eligibility from a location label. No new board probe was made during this retirement.

[Previous implementation and historical validation](https://github.com/TheBaiter/radar-laboral/blob/eb71e988798a6f62f6f819a517c196cdcaa1d972/Agent/development/public-ats-boards.md) are archived in Git. Do not execute retired commands.
