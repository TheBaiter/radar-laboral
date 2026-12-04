# Pending Error Memory

## Pending verification - premature completion and historical recycling (#41)

User-reported on 2026-12-03: a search returned 27 offers after consulting only a subset of sites; a later CV-based LATAM request reused prior listings without checking whether they were still open. Original run logs were not available. Repository instructions lacked an explicit fresh-investigation/coverage gate, and the existing import timestamp is not source-observation evidence. The operating manual and root routing now require live discovery, query/source expansion, historical comparison, real availability evidence and separate reporting. Verify in a fresh agent session and add the executable regression guard before consolidating this entry into agent-errors.md. Do not treat import time or historical rows as new evidence. See issue #41.

## Previously consolidated

The source-registry shared-evidence schema error was consolidated as AG023, the initialization-order error as AG022, the concurrent local-catalog test failure as TEST011, the source-directory PowerShell parser error as PS022, the image-derived JSON key omission as AG020, the PowerShell property rewrite as AG021, the user correction about keeping ChatGPT/Codex external as AG018, and the wrapper quoting error as AG019.
