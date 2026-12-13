# Standing Codex Bridge (copy selectively)

Install the skill globally or in the target repository, then **merge**, do not overwrite, the short block below into:
- `~/.codex/AGENTS.md` (all Codex workspaces; unless the effective global override replaces it); or
- the repository's root `AGENTS.md` (that repo only).

Codex reads this standing file at session start. A skill's `SKILL.md` is **not** a standing file: it is loaded only after selection. Instructions may request skill use, but cannot guarantee host support or selection. Keep the bridge short to protect context budget.

```md
## Agent Context Foundation - standing repository rules

P0 always applies; P1 is mandatory startup; P2 is mandatory for matching tasks/stages. No applicable rule is optional.

1. **Scope (P0):** Confirm repository and authorized goal; preserve project boundaries, scoped/generated instructions and contracts.
2. **Safety (P0):** Protect privacy/secrets; respect permissions and destructive restrictions. Keep project-specific Git, approval, review, hook and deployment gates here. Never invent policy or change ignore rules.
3. **Startup (P1):** Read effective AGENTS.md and the project router (Agent/README.md and Agent/INDEX.md or equivalents). Choose by action, including delegated, resumed and handoff tasks; skim error/pending indexes only for the authorized memory lifecycle, open matching cases only.
4. **Skills (P1):** Use required domain skills. For engineering (code, review, tests, project docs or automation changes), use installed agent-context-foundation even unnamed. Existing tool use, including data writes, stays operational unless project rules require otherwise. If missing, stale or unselected, follow standing rules, disclose and block affected actions. Never claim activation. Merge missing bridges when authorized.
5. **Routing (P1/P2):** Read complete required owners via INDEX.md before actions; re-route on scope changes/handoff; re-read changed governing instructions before affected actions. Never skip a matching read for time/context. Missing required guidance blocks that action; unrelated routes stay unloaded.
6. **Changes (P2):** Smallest complete change; reuse canonical owners, preserve compatibility, prevent regressions and duplication.
7. **Growth (P2):** Read foundation growth rules before instruction edits; compare default-read bytes/file count, justify growth, apply migration gate for compaction or budget risk. Preserve every obligation and trigger.
8. **Memory (P2):** Planned work stays in its issue. For operations follow domain memory rules. When engineering memory applies, capture meaningful errors, user corrections and missing verification immediately in pending memory; real issue links, one row per file, grouped checks. Use error-memory module for exact lifecycle and private blocker handling.
9. **Verification (P2):** Re-read affected rules/diff, verify behavior and adjacent regressions, report exact checks and genuine visual/test evidence when available. No false PASS or prohibited GitHub Actions.
10. **Closeout (P2):** When engineering memory applies, review current and bounded inherited pending cases (all for audits), retain tested prevention/evidence and genuine blockers; remove only eligible entries via error-memory module. Respect tracked/local memory policy; no verbal-only promises.

Agent/ is mandatory entry and task routing, not a recursive read. Human README/history/examples/datasets are conditional unless a project rule requires them. Do not read/write shared memory excluded by an authorized read-only domain. Standing safety applies even when skill selection fails.
```

For an authorized compaction, follow `references/modules/migration.md` and verify the old-to-new obligation mapping, required routes and host budget before retirement. Do not install the full skill text in `AGENTS.md`, add an untested auto-run hook, or make every task perform a context audit. Existing `AGENTS.override.md` and more local instructions may supersede the bridge.

For a target repository without a root `AGENTS.md`, the code block above can be its initial file. If a root file exists, **append only the missing contract**, preserving generated blocks, project-specific restrictions, and scoped/override instructions. Create `Agent/README.md` and `Agent/INDEX.md` only when there is no existing equivalent, and use those files as concise routers to actual project documents.

Verify in a **fresh Codex session** that the effective instructions were loaded and the agent actually selected `SKILL.md` for an ordinary coding request that did not name the skill. Check a user-correction case and a visual screenshot case separately. Observe a trivial task too: it should stay lightweight. A new GitHub commit or installed skill alone cannot rewrite downstream repositories or global Codex instructions.
