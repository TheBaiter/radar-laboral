---
name: agent-context-foundation
description: Use for repository engineering, debugging, code review, tests, refactoring and agent-context maintenance, even when unnamed. Exclude routine use of an existing tool, including data writes, delegated operations and resumed workflows. Follow project routing, verify regressions and retain corrections.
---

# Agent Context Foundation

**Read the right context, make the smallest complete change, verify it, and learn from meaningful mistakes.** Memory belongs to the project, not the model's chat. Classify the requested action before loading engineering context. For an operation assigned to another skill, keep standing safeguards and follow that domain alone, including its verification and memory. Writing data, retrying or handing off does not authorize code changes. Checkpoint and switch for an authorized engineering action, then return to the original route.

## 1. Read and establish scope (mandatory startup)

- Confirm the intended repository, requested outcome and current authorized project objective before changing anything. Read effective root/scoped `AGENTS.md`, then the project's `Agent/README.md`, `Agent/INDEX.md` or existing equivalents. Follow the selected domain's actual routes, including applicable error and pending indexes; open only matching cases. Compatibility pointers are not write targets. If an authorized domain excludes shared error memory, do not read or write that memory for its operations.
- For the first writable engineering task, establish a missing root `AGENTS.md` bridge using `references/templates/codex-customization.md`. Merge only missing rules, preserve scoped/generated instructions, and create only minimal `Agent/README.md` and `Agent/INDEX.md` if no equivalent exists. This skill repository's own AGENTS.md does not apply to consumers.
- **Standing vs stage-required rules:** keep task-independent safety, scope, project policy, skill routing, error capture and verification obligations in the effective `AGENTS.md` baseline. Use `Agent/INDEX.md` to resolve required instructions by task and stage before acting. Read each matching owner before its stage or side effect; re-evaluate routes on scope changes, handoffs and closeout; re-read governing instructions that changed before affected actions. Applicable rules are mandatory, not optional; unrelated routes stay unloaded. Classify each route as standing, required before a matching task/stage, or not applicable. A required route must be read and understood before the affected action; merely listing it or reading its heading is not compliance. Never skip it to save time or context. Use precise paths or project-authorized self-contained sections, not recursive reads; honor full-file requirements. The public README and historical references are not default reads unless an effective project rule or matching route requires them. Missing required guidance blocks the affected action, not independent safe work. See `references/modules/foundation.md` for the layout.
- Resolve contradictions against current authorized requirements, not historical issues. If the objective changed, reconcile affected pending work: retain necessary checks, retire superseded work with its decision/evidence anchor, and do not call retirement a verified fix.
- Read an issue only if named, needed for a real dependency/contradiction, or relevant to a confirmed error. Never preload entire issue lists, histories or unrelated modules. Use `references/task-boundaries.md` for material cross-mode risks; distinguish app login, external authorization, permitted operations and persistence.
- Respect the repository's language, encoding, privacy, Git, test and deployment policies. Do not change other repositories, global instructions, ignore rules or hook trust without authority. If writing, access or a required skill is unavailable, report the blocker; continue permitted independent work.

## 2. Execute the smallest complete change

Reuse existing owners/contracts, inspect affected callers/tests and avoid speculative abstractions, dependencies, migrations and documentation. No new code if existing behavior suffices. Apply authorized rules directly; ask only at a real authority, security or scope boundary.

Before any instruction edit, read `references/modules/foundation.md` for the mandatory growth review: replace duplicates, require evidence for new rules/files, compare affected default-read bytes/file count, justify growth and review the effective host budget. For compaction, relocation or a budget at risk, also read `references/modules/migration.md` before restructuring: map every obligation to its owner and required trigger or authorized retirement; preserve unresolved rules, check semantic coverage and host limits before publishing. Do not audit the whole tree on routine tasks or simplify for size alone. Correct the actual conflicting/stale owner, not a copy.

## 3. Learn during work

When the project's engineering memory lifecycle applies, read `references/modules/error-memory.md` before recording a meaningful mistake, user correction or missing required verification. Planned work stays in its owning issue, not pending memory. Immediately capture the meaningful error using an existing issue-linked pending file or one concise new file and index row; group related checks without losing criteria. Verify real issue ownership; if access or safe publication is blocked, use an authorized private task note and disclose the blocker. No private details or harmless retries in shared memory.

For a recurring mistake, check why the previous prevention was not loaded, correct or applied. Improve the existing rule/test instead of duplicating it. Escalate a repeated mechanical failure to a tool only with evidence.

## 4. Verify before claiming completion

**No success claim without current evidence.**

- Re-read affected instructions and acceptance criteria, load required verification/closeout routes, and inspect the actual diff for scope drift, regressions, security risks and duplicated behavior.
- Run relevant available checks on the final change and read their real output/exit status. Check desired behavior, prohibited effects and adjacent regressions in proportion to risk. Use exact commands and test anchors. Distinguish written, executed, passed and unrun tests.
- For a visual demo or UI change, inspect the actual running result and capture genuine screenshots of the tested state where supported. Never substitute mockups, source or generated images for runtime evidence. Share real evidence when possible.
- If a required check is blocked, report the reason, remaining risk and next action. Do not claim PASS or close an issue whose required verification is outstanding. Do not substitute GitHub Actions for local/manual checks where project policy forbids it.

## 5. Close error memory before delivery (when the engineering memory lifecycle applies)

Re-read the applicable pending index; open only selected cases. Review all current-task entries plus up to five relevant or oldest actionable inherited entries; explicit audits reconcile the entire applicable queue in batches. If entries need review, read `references/modules/error-memory.md` before disposition. Follow its verified, duplicate, backlog-only, superseded and blocked handling; preserve evidence, retire only eligible entries and never discard unresolved work for size.

Read back affected files/index rows and verify issue links, parity and persisted prevention. Do not close a shared issue with required checks outstanding. Report actual changes, tests, consolidated entries and blockers. A chat promise is not persisted memory.

## References required when applicable

Use this trigger table before the relevant stage. A matching route is mandatory; a nonmatching route is not read. Templates are loaded only when an output is needed.

| Need | Reference |
| --- | --- |
| Missing foundation route or instruction growth review | `references/modules/foundation.md` |
| Expensive owner discovery | `references/modules/project-map.md` |
| Meaningful errors, corrections, pending verification or closeout in an authorized memory lifecycle | `references/modules/error-memory.md` |
| Repeated fragile procedure | `references/modules/tools.md` |
| Repeated cross-cutting rediscovery | `references/modules/summaries.md` |
| Durable planning conventions | `references/modules/planning.md` |
| Non-obvious project operating rules | `references/modules/project-rules.md` |
| Specialized recurring verification | `references/modules/checklists.md` |
| Context migration/compaction | `references/modules/migration.md` |
| Codex customization | `references/modules/codex-customization.md` |
| Disposable QA/debug artifacts | `references/modules/temporary-workspace.md` |

Use `references/foundation-principles.md` for context architecture, and only the specific `references/templates/` skeleton needed after deciding to create a document. Keep disposable artifacts in the project's existing temporary workspace or `.agent-temp/`; retain only useful evidence. Project memory may be Git-tracked or local-only by project choice.

## Activation and limits

The host decides whether a skill loads. Keep a short standing AGENTS.md bridge as the baseline. Never claim the skill ran if it was not loaded. Updating the source on GitHub does not update installed copies; verify implicit activation and actual behavior in a fresh target-agent session.

The existing optional Codex lifecycle adapter (`integrations/codex/README.md`) is host-specific and requires explicit trust. It is an advisory reminder, not proof of correct reasoning or completed tests. Do not auto-install or overwrite hooks. No new service or mandatory script is needed for this workflow.
