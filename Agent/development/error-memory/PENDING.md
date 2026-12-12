# Pending Development Error Memory

## Pending verification - passive-toolkit scope drift (#41, 2026-12-12)

User correction: Radar must be a tool used by external agents, not an internal collector, even on manual execution. The agent decides what to save. Confirmed code conflicts: settings-form POST /api/collections/run -> manual-runner -> collection-service -> persistence; scripts/collect.ts fetches and persists by default; scripts/scrape-jobposting.ts fetches externally. Legacy provider integrations are not a new feature requirement.

Root cause: product intent was documented but legacy acquisition remained reachable, and old documentation treated it as a compatibility workflow. Permanent prevention: read the root AGENTS.md mission and README before work; allow only source knowledge, offline explicit import/read and catalog presentation. Never revive collectors, add provider clients or auto-save discovery. Check actual runtime entry points, not just docs. Preserve data and reuse offline contracts.

Documentation correction read back on main: README.md, AGENTS.md, Agent/README.md, Agent/tools/README.md, Agent/core/agent-tool-boundary.md and Agent/core/source-discovery-rules.md. Runtime cleanup, dependency audit, offline import roundtrip, no-network regression and independent review remain pending #41. Local checkout unavailable; Git DNS failed. Do not consolidate as a resolved runtime error yet.

## Pending verification - known publication date overwritten (#41)

Also observed by code review: same-source replacement in `persistJobs` can replace a previously known publication date with the unknown epoch from the reviewed importer. Protect known facts and add a regression test before using that path for such updates. Verify local persistence and regression tests before resolving. Search impact is tracked by reference in job-search memory.

## Pending verification - mixed memory domains (2026-12-12)

User identified that development errors and operational job-search errors were mixed. Root cause: one broad Agent index and a shared agent-errors/PENDING queue routed both concerns. Prevention: select the task domain first, load only its index and memory, keep distinct canonical records, and link rather than copy cross-domain failures. Static migration verification is recorded in test_case.md; confirm fresh local agent routing and run local checks before closing. Historical consolidated development references: AG023, AG022, TEST011, PS022, AG020, AG021, AG018, AG019.

## Pending verification - connector migration batch limits and shadowed tool binding

This documentation migration initially exceeded the per-call connector action budget, then a local JavaScript declaration named tools shadowed the connector binding before initialization. No branch update occurred during either failed call. Prevention: split large remote migrations into bounded batches, use distinct local names, build descendant commits off the expected head, verify before a non-force update of main, and never claim an unpublished commit is on main. Verify final read-back and consolidate when checked.

## Pending verification - ambiguous task reading scope (2026-12-12)

User requested an explicit mandatory/excluded folder matrix in the root entry, not merely two folder names. Previous shared engineering checklist and verification wording could be misread as applying to operational search. Prevention: choose a single domain per action, read complete shared entry and only its applicable documents/error index, separate interview/source/catalog-read operations from live search, and apply engineering checks only to actual development changes. Explicitly switch for code defects; cross-reference only the needed contract. Verify fresh-agent routing in local Codex; remote documentation inspection is not host activation evidence.

## Pending verification - shared context contained personal search defaults (2026-12-12)

User identified that a distributable tool must not contain a particular person's criteria. Confirmed shared documents treated previous regional priorities and software roles as search scope, and the public employer registry included a prior local run summary. Prevention: canonical ignored usuario/ workspace, per-user checkout/catalog, public-only source registry, anonymized shared memory, staged diff/privacy checks, no hard-coded personal defaults. Retain public coverage and source URLs. Audit the legacy technical frontend projection in #41; it must not imply a universal search profile. Fresh local Git ignore/untracked checks and runtime tests remain pending; Git history is not rewritten.

## Pending verification - private files could be force-added despite ignore rules (2026-12-12)

Root cause: existing Husky pre-commit did not validate the Git index for personal data. Prevention: fail-closed privacy guard before normal hooks, test forced additions and staged blobs, reject private file names even outside usuario/, and retain manual review for free-form/binary data. During isolated implementation a malformed regex caused a syntax error; a Git ignore character class containing multibyte accented letters also failed. Corrected both by checking Node syntax, using literal accented patterns, and asserting the actual rejection message (not just a nonzero exit). All 8 synthetic tests passed, including an actual rejected Git commit; full checkout lint/typecheck/Vitest/Husky installation and independent reviewer remain pending. Remote commits do not execute local hooks. Do not mark full repository verification complete.

Final exact-blob verification caught a missing existing pnpm debug-log ignore rule in the synthetic checkout, not a change to the intended repository ignore file. Recovered the full remote blob, restored the omitted fixture line and reran all eight tests successfully. Prevention: compare exact Git blob IDs, not only displayed text, and rerun tests on the final ignore file before publishing.

## Pending verification - operator command contract and offer lifecycle (2026-12-12)

User identified that routine agent operations must not require reading implementation code or manually writing catalog rows. Previous importer accepted repeated URLs and could erase known publication dates with unknown values. Prevention: discoverable operator skill, machine-readable schema, explicit save vs refresh, strict bounded staged inputs, transaction-level canonical/alias dedupe, preserving known facts and IDs, readback receipts, and non-destructive local lifecycle visibility. Default 30-day revalidation policy is not proof of closure. Code and regression tests added; verify full dependency-based suite, CLI runtime, archive/bookmarks and browser behavior locally; no network from the client. Issue #41 remains open.

During isolated helper validation, the manually reconstructed lifecycle file did not match the remote Git blob hash despite passing assertions. Root cause not established; do not treat a reconstructed copy as exact artifact verification. Re-run the real checkout's lifecycle and integration tests and confirm exact source identity. The normalize helper hash matched. Remote source/route checks passed, but no full local suite ran. Also corrected the operator docs to remove an obsolete instruction to inspect package internals for normal searches.

## Pending verification - parallel operator writes and catalog maintenance (2026-12-12)

User clarified that Radar must handle deterministic catalog tasks rather than forcing manual JSON management, and external operators must offer individual/parallel search. Existing stats/status/list/save/refresh/close are implemented; tag/date aggregation and safe explicit cleanup are missing. Existing lock serializes mutations but read-back is outside the lock and lock expiry can race a live writer; no actual independent-process mixed-writer test has passed yet. Prevention: documented worker isolation and concurrency gate, serialize CLI writes until verified, test same/independent URLs, newer refreshes, lock recovery and read-back, preserve saved markers. No destructive worker operations. Track remaining tools in #41. No code change in this checkpoint.
