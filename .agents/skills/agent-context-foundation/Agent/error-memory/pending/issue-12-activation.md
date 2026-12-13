# Real-host activation and closeout

- Issue: [#12](https://github.com/TheBaiter/agent-context-foundation/issues/12)
- Status: blocked
- Owner: #12 / local agent operator
- Last reviewed: 2026-12-13
- Blocker: full installed-agent evaluation still pending; local Linux hook tests pass, but actual Codex behavior is unverified.

## Required next checks

- Check writable domain operations too. The bridge and selector did not distinguish saving domain data from engineering, especially on delegation and resume. Verify the selected skill and excluded reads, then switch only on an authorized change.

- Fresh host: implicit activation, standing restrictions when selection fails, task/stage-required reads before side effects, scope changes, missing-route blocking and lightweight trivial tasks. Inspect actual read traces and action order, including negative controls.
- Context maintenance: preserve obligation mapping; verify duplicate prevention, necessary growth, near-budget and routine-task cases. Re-read changed governing instructions before affected actions.
- Memory lifecycle: verify user-correction capture, recurring-error reuse, domain routing, scope-change retirement, backlog exclusion, related-check grouping, cross-session retrieval and bounded/evidence-preserving closeout.
- Read-only domains: verify actual agent exclusion of shared engineering memory during ordinary operations, and ordinary-operation skill exclusion separately from engineering boundary reviews. Bridge/module/hook wording reconciled; synthetic reminder test passed.
- Optional Codex hook: verify Windows/Codex execution and advisory limits in the real host. Linux unit regressions for repeated edits, malformed markers, workspace containment, legacy routing and private ignored paths passed. The hook remains advisory; no private content collection.
- Check installed versions and package parity before synchronizing an authorized downstream pilot. Do not propagate automatically.

- Windows: recheck both symlink cases on a host with symlink privileges.

## Evidence

Windows: python -B -m unittest discover -s integrations/codex/tests -v passed 25, two symlink cases skipped. Fixed read-only Git fixture cleanup, parent routing at nested Git roots and incorrect marker expectations. 52 unique activation scenarios (not agent executions). Selector, prompt, bridge and reminder now route writes and handoffs by action; engineering bootstrap and memory remain required for engineering. Growth and migration modules require separate positive and excluded reads. Standing AGENTS unchanged; six startup files 15735 -> 16232 LF bytes for domain safeguards and prevention. Effective host limit unknown.

- [Static self-review and concrete defects](https://github.com/TheBaiter/agent-context-foundation/issues/12#issuecomment-7666424541).
- [Full prior evidence and historical anchors](https://github.com/TheBaiter/agent-context-foundation/blob/de1669df3ec22d0d797792b40f172ff51cef076f/Agent/error-memory/pending/issue-12-activation.md).
- [Previous ledger](https://github.com/TheBaiter/agent-context-foundation/blob/88dfada15af278704b4717db9db197106a2b145c/Agent/error-memory/PENDING.md).

Current Linux evidence: `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s integrations/codex/tests -v` passed 26/26 against exact Git blobs (hook abbe8f50fe3a356671e9b9756940e0ba7c283002, tests 4cf31f873bd2a2ddf5d006057bdbb027702a9e43, config 8b714ed3411ddb79ea5de958f368e276aa9f7bef). Prior evidence remains linked; unit tests do not prove agent activation. Independent review of writable routing and Windows fixes identified bridge memory scope and marker ordering; both corrected. Fresh-host coverage remains outstanding. Keep pending until all applicable checks are verified; retain downstream verification with its owner.
