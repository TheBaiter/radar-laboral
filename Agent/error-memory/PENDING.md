# Pending Error Memory

## Pending verification - premature completion and historical recycling (#41)

User-reported on 2026-12-03: a search returned 27 offers after consulting only a subset of sites; a later CV-based LATAM request reused prior listings without checking whether they were still open. Original run logs were not available. Repository instructions lacked an explicit fresh-investigation/coverage gate, and the existing import timestamp is not source-observation evidence. The operating manual and root routing now require live discovery, query/source expansion, historical comparison, real availability evidence and separate reporting. Verify in a fresh agent session and add the executable regression guard before consolidating this entry into agent-errors.md. Do not treat import time or historical rows as new evidence. See issue #41.

## Pending verification - discovery without durable capture (#41)

User-reported recurring failures on 2026-12-03: the agent searched for many offers but did not save them, ignored existing tools, and used excessive per-offer navigation rather than processing filtered result lists. Original run logs were not available. Observed repository gaps: the existing manual reference importer writes local JSON, but its tool index incorrectly required Supabase; the canonical capture/checkpoint and verified import workflow is still missing. The root now requires all applicable rules, tool preflight, permitted list-first discovery, incremental checkpoints, explicit import and identity-based read-back. A separate storage gate prevents declaring unsaved results COMPLETE. Also observed by code review: same-source replacement in `persistJobs` can replace a previously known publication date with the unknown epoch from the reviewed importer. Protect known facts and add a regression test before using that path for such updates. Verify the fixes on a local checkout and in a fresh agent run before consolidating. See #41.

## Previously consolidated

The source-registry shared-evidence schema error was consolidated as AG023, the initialization-order error as AG022, the concurrent local-catalog test failure as TEST011, the source-directory PowerShell parser error as PS022, the image-derived JSON key omission as AG020, the PowerShell property rewrite as AG021, the user correction about keeping ChatGPT/Codex external as AG018, and the wrapper quoting error as AG019.
- 2026-12-03: broad Latin American coverage remains partial after the fresh run. Next check: continue the country-by-country source matrix, official ATS attempts, and pagination review before calling coverage complete. See `AG027` and `Agent/core/external-job-search-coverage.md`.
