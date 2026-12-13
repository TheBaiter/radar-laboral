# Standing Codex Bridge (copy selectively)

Install the skill globally or in the target repository, then **merge**, do not overwrite, the short block below into:
- `~/.codex/AGENTS.md` (all Codex workspaces; unless the effective global override replaces it); or
- the repository's root `AGENTS.md` (that repo only).

Codex reads this standing file at session start. A skill's `SKILL.md` is **not** a standing file: it is loaded only after selection. Instructions may request skill use, but cannot guarantee host support or selection. Keep the bridge short to protect context budget.

```md
## Agent Context Foundation — standing repository rules
At the start of every repository coding, review, test, documentation, automation, delegated, resumed or handoff task, read the applicable root/scoped AGENTS.md and project Agent/README.md + Agent/INDEX.md (or equivalents). Skim the compact project error-memory INDEX and pending entries once, opening only relevant details.

Keep the project-wide scope, safety/privacy, permission, Git/review/deployment constraints and minimum verification/memory gates in the effective standing file; never hide them behind optional skill loading. Use Agent/INDEX.md to select required task/stage rules and read them before the relevant action (scope/plan, execution, verification, closeout); re-route when scope changes. Applicable rules are mandatory; do not load unrelated routes. If a required route is missing, block the affected action and report it.

Use the installed `agent-context-foundation` skill even without being named. If unavailable, outdated or not selected, follow this baseline and disclose the limitation; never claim it loaded. Merge a minimal missing root AGENTS/Agent route when authorized, preserving scoped/generated instructions.

Make the smallest complete change; validate actual behavior, contracts and adjacent regressions before closeout. Before expanding agent instructions, reuse the existing owner and consolidate duplicates; compare affected default-read size and file count, justify growth and apply the foundation/migration gate when the host budget is at risk. Never discard mandatory rules for size. For visual UI work capture real runtime/test screenshots when possible; otherwise mark checks pending.

Keep planned work only in its owning issue. On a meaningful agent mistake, including a user correction, immediately update the routed pending memory; use one short file per distinct error or missing required verification, reusing existing files and grouping related checks. Each file and index row must link a verified owning issue. Follow the error-memory module if issue access is blocked or migration is needed. Continue independent safe work. Before final delivery review this task's pending errors and a bounded batch of stale inherited notes when present, group duplicates, return backlog-only entries to their owning issue without claiming completion, verify fixes, write reusable prevention to the routed error-memory index with a task/issue anchor, remove resolved files and index rows after preserving useful evidence, and keep only genuine unresolved entries with evidence, real issue link, owner, last review and next check. For explicit memory maintenance reconcile the active ledger; use the skill's error-memory module for details. Do not merely promise to remember in chat.

Project memory may be Git-tracked or Git-ignored/local-only by project choice; do not change ignore rules automatically. Respect project security/Git policy, and do not use GitHub Actions for tests where prohibited.

```

For an authorized compaction, follow `references/modules/migration.md` and verify the old-to-new obligation mapping, required routes and host budget before retirement. Do not install the full skill text in `AGENTS.md`, add an untested auto-run hook, or make every task perform a context audit. Existing `AGENTS.override.md` and more local instructions may supersede the bridge.

For a target repository without a root `AGENTS.md`, the code block above can be its initial file. If a root file exists, **append only the missing contract**, preserving generated blocks, project-specific restrictions, and scoped/override instructions. Create `Agent/README.md` and `Agent/INDEX.md` only when there is no existing equivalent, and use those files as concise routers to actual project documents.

Verify in a **fresh Codex session** that the effective instructions were loaded and the agent actually selected `SKILL.md` for an ordinary coding request that did not name the skill. Check a user-correction case and a visual screenshot case separately. Observe a trivial task too: it should stay lightweight. A new GitHub commit or installed skill alone cannot rewrite downstream repositories or global Codex instructions.
