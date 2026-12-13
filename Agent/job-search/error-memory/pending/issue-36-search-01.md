# SEARCH-01 - End-to-end external search acceptance

- Issue: [#36](https://github.com/TheBaiter/radar-laboral/issues/36)
- Status: blocked
- Owner: #36 / external operator
- Last reviewed: 2026-12-13
- Blocker: bounded read-only discovery, independent review, insertion, refresh and app readback verified. Broad coverage and interview recovery remain unverified.

Prior reports of narrow/historical replay and unsaved results lack original logs. Current instructions and synthetic CLI tests are not proof of a real search.

## Next check

- Use UTF-8 and Unicode normalization for Windows PDF extraction when testing intake.

- Test interview recovery with synthetic confirmed criteria: no repeated questions, only missing fields, correct job-search memory and tool use.
- Run a real permitted search with confirmed scope; compare baseline, source coverage and pagination; checkpoint selected offers in ignored staging. Execute validate/save/refresh, verify actual receipts, catalog readback and UI. Repeat to check novelty/deduplication.
- Record actual results and blockers on #36; remove this file only when both checks pass. Reusable source improvements belong to #37; technical defects to #41. No private details in Git.

History: [SEARCH-01](https://github.com/TheBaiter/radar-laboral/blob/30a6e7b7be63017da50ff17d03b0b1a1cfdd9080/Agent/job-search/error-memory/pending/issue-36-search-01.md), [SEARCH-02](https://github.com/TheBaiter/radar-laboral/blob/30a6e7b7be63017da50ff17d03b0b1a1cfdd9080/Agent/job-search/error-memory/pending/issue-36-search-02.md).
