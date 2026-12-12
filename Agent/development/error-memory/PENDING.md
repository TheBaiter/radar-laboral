# Pending Development Error Memory

## Pending verification - passive-toolkit scope drift (#41, 2026-12-12)

The UI, HTTP and npm acquisition triggers are retired. Browser and CLI verification is recorded in test_case.md. Remaining #41 work is a dependency audit and safe retirement of unused internal runner libraries, provider SDKs and remote compatibility scripts. Do not restore acquisition or migrate remote records without a data audit.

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

TC-CLI-PARALLEL verified independent local Windows processes, tag/date filtering and grouped counts. Explicit old-record cleanup implemented with preview/token, protected markers and aliases, under-lock recheck, identity suppression and verified receipt. New local integration tests pending; no automatic or actual user cleanup performed.

## Pending verification - timed lifecycle and explicit cleanup (2026-12-12)

A stale open view did not reflect time boundaries without a file event; use the nearest local expiry/review/new-badge transition in the existing event stream and cancel timers on disconnect. A pre-lock bookmark existence check could race deletion; recheck inside the existing mutation lock. Cleanup must not remove ambiguous legacy identities, active records, unknown first-save dates or protected markers. Preview and apply are separately explicit, rechecked under lock, with retained alias/identity suppression. Exact isolated Node tests passed using a synthetic store; actual Zod/file-store/CLI and browser integration suite still pending. No real records touched. Do not run apply before local validation and a user-approved preview/backup. Supabase/Apify still have live compatibility imports; audit consumers and preserve remote data before removing. User explicitly removed loopback-only frontend access from the acceptance criteria; do not introduce host restrictions or expose private files. #41 remains open.

## Pending verification - obsolete backlog and scope routing (2026-12-12)

The open issue list still contained retired collection/application epics after the client mission changed. Root cause: issue lifecycle and old routing references were not reconciled when scope changed. Prevention: close obsolete issues with rationale, consolidate duplicate acceptance criteria, route current client work to #41, actual search validation to #36 and public knowledge to #37; AGENTS.md is authoritative. Do not revive a closed collector task from historical docs. Remote readback required. Local Git checkout still blocked by DNS; no new executable changes or local hooks/tests in this checkpoint.

## Pending verification - source context budget (2026-12-12)

Mandatory full registry reading forced agents to load hundreds of irrelevant entries and read legacy ATS code. Prevention: generated bounded pages and one Markdown index; source CLI exact tag/category/country queries, pagination and namespaced detail. Canonical registries unchanged. Regenerate/check after public knowledge updates. V8 pure projection assertions passed against all existing records; full CLI/Zod and local hooks remain pending. Metadata is not availability or eligibility. #37 owns knowledge; #41 owns runtime validation.

## Pending verification - source directory type and integrity review (2026-12-12)

The new untyped JS query returned any for items; strict TS consumers could fail with TS7006 (reproduced in isolated tsc). Add JSDoc contracts to the existing projection, no duplicate types of canonical entries. Regression test previously froze exact record counts, preventing legitimate additions; compare every namespaced key and full canonical entry dynamically instead. Canonical source data and generated pages remain unchanged. Verify strict typecheck and full CLI/test suite on actual checkout; no personal data or catalog changes. #37/#41.

Review evidence: corrected exact projection blob 34a0270412aeff39034b57cdb85d1dedb31d07d9 passed an isolated strict TypeScript consumer check using declaration stubs and ten real Node assertions on synthetic inputs. All 42 generated pages independently reconstructed from current canonical source records matched their Git blob hashes, 808 unique namespaced records, no deleted original files, twelve protected file hashes unchanged from pre-directory baseline. The new directory preservation test now compares all original records dynamically; pre-existing source-registry tests with fixed fixture counts remain unchanged. Full actual dependency suite, local hook and fresh-agent activation are unverified. No user data touched.
