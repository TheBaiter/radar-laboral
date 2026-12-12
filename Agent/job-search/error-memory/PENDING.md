# Pending Job-Search Error Memory

## Pending verification - premature completion and historical recycling (#41)

User-reported on 2026-12-03: a search returned a narrow shortlist after consulting only a subset of sites; a later personalized request reused prior listings without checking whether they were still open. Original run logs were not available. Repository instructions lacked an explicit fresh-investigation/coverage gate, and the existing import timestamp is not source-observation evidence. The operating manual and root routing now require live discovery, query/source expansion, historical comparison, real availability evidence and separate reporting. Verify in a fresh agent session and add the executable regression guard before consolidating this entry into agent-errors.md. Do not treat import time or historical rows as new evidence. See issue #41.

## Pending verification - discovery without durable capture (#41)

User-reported recurring failures on 2026-12-03: the agent searched for many offers but did not save them, ignored existing tools, and used excessive per-offer navigation rather than processing filtered result lists. Original run logs were not available. Observed repository gaps: the existing manual reference importer writes local JSON, but its tool index incorrectly required Supabase; the canonical capture/checkpoint and verified import workflow is still missing. The root now requires all applicable rules, tool preflight, permitted list-first discovery, incremental checkpoints, explicit import and identity-based read-back. A separate storage gate prevents declaring unsaved results COMPLETE. A separate code defect concerning known publication dates is tracked in development memory; do not use an unsafe import path. Verify the fixes on a local checkout and in a fresh agent run before consolidating. See #41.

## Pending verification - regional coverage

2026-12-03: a prior broad regional search remained partial. Continue the agreed regional source matrix, official ATS attempts and pagination review before claiming complete coverage. See AG027 and Agent/job-search/external-job-search-coverage.md.

## Pending verification - interview recovery and actual execution (2026-12-12)

User clarified mandatory full entry-document reading, broad adaptive intake (compact when appropriate), reusable private Markdown recovery and read-back, geographic scope and actual searched URLs, and real local script execution. Verify in a fresh local agent session using synthetic answers. A ready unchanged interview must skip questioning; missing files must be reconstructed only from confirmed facts or missing questions. Do not store interview answers in Git. This is an operational acceptance check, not evidence that a real interview occurred.
