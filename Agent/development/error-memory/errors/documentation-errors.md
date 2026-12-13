# Documentation Error Patterns

## DOC005 - Retired architecture remained in active code and instructions

Symptoms: The user clarified that Radar uses only local JSON, while old SDKs, SQL migrations, collector code and operational instructions still remained.
Cause: Scope changes disabled entry points but did not retire their dependency graph and historical instructions.
Prevention: Verify current consumers before removing retired modules, remove only unreachable dependencies and architecture-specific tests together, preserve the local catalog schema and public source records, and keep superseded instructions in Git history. Do not claim runtime acceptance from static checks.
Evidence: [#41](https://github.com/TheBaiter/radar-laboral/issues/41), [previous architecture](https://github.com/TheBaiter/radar-laboral/tree/eb71e988798a6f62f6f819a517c196cdcaa1d972); final host verification remains in DEV-01.


## DOC004 - Pending memory duplicated the issue backlog

Symptoms: Five migrated records included planned compatibility removal and fragmented checks for the same local or search acceptance workflow.
Cause: The migration preserved the old record boundaries without separating implementation backlog from unresolved evidence gaps.
Fix: Keep implementation exclusively in #41; group related local and operational acceptance checks under their respective issue-linked files. Preserve historical records by immutable Git links, without claiming verification.
Avoid: Before adding a pending file, check whether the issue or an existing pending already owns the action. Use a separate file only for a distinct unresolved failure or verification. Do not mirror an issue checklist in memory. Upstream classification, grouping and backlog-only retirement rules are now synced from [05e159e](https://github.com/TheBaiter/agent-context-foundation/commit/05e159e93c239fda3f072d903f79838c3bd9a3d4); fresh host behavior remains unverified under the existing DEV-01 check.
Evidence: [#41](https://github.com/TheBaiter/radar-laboral/issues/41), [#36](https://github.com/TheBaiter/radar-laboral/issues/36), [prior index](https://github.com/TheBaiter/radar-laboral/blob/30a6e7b7be63017da50ff17d03b0b1a1cfdd9080/Agent/development/error-memory/pending/INDEX.md).
Last reviewed: 2026-12-12.

## DOC003 - CLI onboarding and recovery

Fixed dates in example batches age out. Use the current synthetic help example and validate it through the real subprocess. A generic path hint for malformed JSON initially obscured the syntax problem. Match hints to staging reasons and assert that failed imports and validation leave the isolated catalog absent. See TC-CLI-HELP.

## DOC002 - Error-memory path was selected without reading the router

Category:
Documentation routing errors

Keywords:
Agent INDEX, error memory, routed path, nonexistent index, context maintenance

Symptoms:
A closeout readback attempted to open `Agent/error-memory/INDEX.md`, but this repository routes error memory through `Agent/error-memory/errors/INDEX.md` and `PENDING.md`.

Root cause:
The project router was not consulted before selecting a path from the upstream skill's generic layout.

Fix:
Read `Agent/INDEX.md` first and use the repository's existing equivalent route. Do not create an empty parallel index to satisfy a generic skill path.

Avoid:
Never infer project-owned context paths from a vendored skill tree; verify the local routing document before opening or adding files.

Affected modules or artifacts:
`Agent/INDEX.md`, `Agent/error-memory/errors/INDEX.md`, `Agent/error-memory/PENDING.md`

Last updated:
2026-12-03

## DOC001 - Markdown fence left open during a routed-doc update

Category:
Documentation errors

Keywords:
Markdown, fenced code block, Agent docs, apply_patch

Symptoms:
A command example and its explanatory prose were accidentally written inside one fenced code block after inserting a second example.

Root cause:
The patch added a new fenced block before closing the existing command block.

Fix:
Close each code block before prose and reopen a separate block for later commands; inspect the rendered surrounding section after every documentation patch.

Avoid:
Do not insert a new fenced example inside an open fence. Keep each example self-contained and run a focused text inspection before committing.

Affected modules or artifacts:
`Agent/core/env-scripts-quality.md`

Related files:
`test_case.md`, `Agent/README.md`

Last updated:
2026-11-18

## DOC006 - Oversized standing instructions and duplicate skill

#41: A read-only discovery row linked lead processing and private staging steps. Check every linked section for role conflicts and test the handoff and validation stop together.

Recurrence (#41): a mandatory human README and unconditional Foundation rule in the import boundary leaked engineering guidance into operations. Check indirect owners, writable operations and handoffs with src/lib/agent-routing.test.ts and fresh read traces. Keep untrusted-input safeguards before conditional sections. A fresh public lookup read the whole source guide despite section routing. Keep the personal live procedure in the coverage owner. Initialize trace commands before parallel probes and parse only finished JSONL to avoid missing prefixes and partial records. Compare both skill installations with upstream Git blobs after normalizing CRLF on both sides; raw archive line endings caused a false mismatch.

Symptoms: AGENTS.md reached 44,049 UTF-8 bytes and Foundation had two identical installed/compatibility packages. The operator name repeated the project name.
Cause: repeated additions without bounded growth review and canonical ownership; a size-only rewrite would risk losing required rules.
Prevention: apply Foundation's stage-required routing, semantic migration map and bounded growth review before adding rules. Keep the standing baseline, reuse existing owners, avoid duplicate packages, and verify default-read bytes and host limits. Retain unresolved rules and use the existing DEV-01 acceptance check. Follow-up: the shared startup files still repeated the complete privacy contract and the project snapshot. Keep exact privacy and destructive gates at P0 in root AGENTS.md, mandatory routing/memory at P1, and stage-required operation/engineering at P2. Consolidate duplicated entry text against existing owners; preserve full memory lifecycle and exact relocated rules, not just their topics. Do not treat priority labels as permission to skip a required route. See [#41](https://github.com/TheBaiter/radar-laboral/issues/41) and [previous instructions](https://github.com/TheBaiter/radar-laboral/blob/e7300e5f1dd4783525de44ac8779384afec47077/AGENTS.md).
