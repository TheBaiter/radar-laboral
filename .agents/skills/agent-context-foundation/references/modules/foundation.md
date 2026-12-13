# Foundation Module

Read before instruction edits, growth review, or foundation creation, repair or compaction.

## Decision

Preserve the repository's established instruction standard when it is valid. Root or nested `AGENTS.md`, local instruction files, or another existing convention may already be the correct authority.

For a writable repository engineering task, **ensure a root `AGENTS.md` file exists as a standing bridge** to the project's applicable `Agent/README.md` and `Agent/INDEX.md` (or an existing equivalent). If absent, create the minimal root file before product changes. If present, merge only the missing bridge and preserve generated/scoped rules. Create a new `Agent/` README and INDEX only when no usable equivalent exists; do not create empty categories. If edits are unavailable, report the exact blocker, do permissible work, and never claim the bridge was installed. Do not bulk-read issue histories for this bootstrap.

## Minimum

When `Agent/` is needed, start with only:

```text
Agent/
  README.md
  INDEX.md
```

Use the templates in `references/templates/base-readme.md` and `references/templates/base-index.md`.

## Standing and stage-required instructions

Keep the effective root AGENTS.md short but sufficient even if skill selection fails. It must retain:

- authorized product/task boundary and global safety, privacy, credential and destructive-action restrictions;
- applicable repository-wide Git, approval, review and deployment prohibitions or gates (no invented policy);
- mandatory startup skill/domain routing, when to read the routed rules, and scope-change/handoff behavior;
- minimum change, meaningful error capture, verification, honest blockers and closeout obligations.

Use the standing bridge template's ten numbered rule groups as a compact starting point, not a universal word limit or a substitute for project-specific restrictions. Organize P0 as unconditional safety/scope/permission gates, P1 as mandatory startup, and P2 as mandatory matching task/stage requirements. A priority label never makes a matching rule discretionary. The human-facing root README is conditional unless an existing effective rule requires it. Change that rule coherently through the migration gate rather than silently skipping it.

Project-specific details may be routed, but a safety or authorization gate must be known before the affected action. Preserve generated/scoped rules and overrides. Do not move an unconditional restriction behind a discretionary read.

Use existing Agent/ owners, not a prescribed folder tree. README is a concise orientation; INDEX maps task/trigger and stage to required file(s). A route is conditional on the task, not optional once applicable. The router must identify the actual owner path (or project-authorized self-contained section; honor full-file requirements), trigger and required read stage. If it matches, read the entire required owner/section before the action; merely mentioning it or skimming headings is insufficient. If it does not match, do not load it. Record actual read traces when evaluating routing behavior, not a permanent per-task context log. Read before the stage or side effect, not after. Re-route if the task changes; re-read changed governing instructions before affected actions. Do not reload unrelated context. If a required owner is unavailable, stop the affected action and report the blocker.

| Stage | Required when applicable |
| --- | --- |
| Start / scope | Effective AGENTS.md, entry/router, chosen domain, compact error and pending indexes only when the authorized memory lifecycle applies |
| Diagnose / plan | Relevant contracts, project map, risk and planning rules |
| Implement / operate | Applicable owner rules, tools, subtree restrictions and permission gates |
| Verify | Exact test, review, security and visual checklists for the change |
| Close / handoff | Applicable acceptance, task evidence and error-memory lifecycle |

These are routing stages, not required folders or five new files. Simple tasks may pass several stages together. Use existing modules or scoped AGENTS.md where appropriate; create only justified owners.

## Rules

- Root guidance contains the standing baseline, not every detailed rule.
- Local rules live close to the subtree they govern.
- Routers point to canonical owners instead of repeating them.
- Do not create empty modules.
- Do not copy source-code facts that are cheap to rediscover.
- Preserve repository language and encoding. Default to UTF-8 when no explicit constraint exists.
- Follow the repository's own Git, review, approval, credential, and deployment policies.
- Task execution history belongs in the project task system, not in durable agent docs.
- Reuse the repository's existing temporary workspace for disposable QA/visual/debug artifacts; if none exists, use `.agent-temp/`.

## Growth control (required when editing instructions)

Default to no new instruction file or rule unless it prevents a concrete failure, preserves an authorized constraint, or reduces repeated expensive discovery. Check the affected owner first. Replace stale or overlapping wording, link instead of copying, and keep issue history outside active instructions. Do not create mirrors of installed skills, speculative categories, empty directories, or a new rule for each occurrence of the same mistake.

For instruction changes, compare before/after UTF-8 bytes of affected standing instructions and the reachable default read (shared entry + selected domain + required startup routes), plus affected instruction file count. For mixed-use projects compare each affected route separately, including an ordinary operation and an engineering change. Trace indirect requirements through selectors, bridges, skill bodies, manuals and handoffs. Check for unwanted domain reads even if total bytes fell. Measure only relevant routes; report justified net growth and the owner. Do not count code, tests, public knowledge datasets or private user records as instruction bloat. Use the actual host's effective combined instruction limit, including global/scoped inputs when accessible. At 75% of a known standing limit, review for safe consolidation; at or above the limit, treat the affected startup route as at risk and prioritize a mapped repair before adding nonessential guidance. This is a review trigger, not a universal size cap. If the limit or effective inputs are unknown, say so. Preserve all mandatory obligations, even if a safe repair requires more text. A full audit is only required for an explicit audit or material routing/size issue; ordinary edits review only their affected owners. No new permanent metrics ledger, scheduled task or enforcement service.

## Add A Module Only With Evidence

Add a module when repeated work shows a durable need:

- project map: owner or entrypoint discovery is expensive,
- error memory: a verified failure pattern is reusable,
- tools: a procedure is fragile or repeatedly performed,
- summaries: a complex area is repeatedly reconstructed,
- planning: the repository has durable planning conventions,
- project rules: non-obvious project-wide constraints exist,
- checklists: specialized verification or closeout is recurring,
- Codex customization: the user wants reusable personalization.

If no module is justified, stop with the minimum or make no documentation change.
