# Agent Context Foundation

[![Skill](https://img.shields.io/badge/skill-agent--context--foundation-blue)](https://github.com/TheBaiter/agent-context-foundation)

A lightweight agent skill for ordinary repository coding tasks and agent-context maintenance. Its job is to guide the smallest complete safe change while preserving scoped instructions, regression checks and a compact error trail.

Its job is not to impose one universal agent workflow. Its job is to help agents discover the right context, load only what matters, preserve reusable knowledge, and leave meaningful work traceable.

## Activation: Skill Discovery Is Not Automatic Execution

**Three complementary layers improve startup reliability (the third is opt-in and host-specific):**

- **Standing guidance:** Codex reads effective global/repository `AGENTS.md` instructions. Keep the minimum mandatory scope, safety, privacy, project policy, routing, verification and closeout gates there. **Each target coding repository needs its own root `AGENTS.md` bridge** (or an already effective equivalent), in addition to the skill repository's own file. This is where the short mandatory baseline belongs.
- **On-demand skill:** Codex initially sees skill name/description and may select the full `SKILL.md` for matching tasks. A positive `allow_implicit_invocation` flag permits selection; it does not itself start or force the skill. `agents/openai.yaml` is launcher metadata, not a startup hook.
- **Optional host hooks:** [Codex adapter](integrations/codex/README.md) can inject minimal project routing on lifecycle events and request one extra closeout review after repository changes, if installed and trusted. Hooks improve execution reliability but do not prove agent reasoning or test outcomes. Different agent hosts require different integrations.

The updated description now matches normal tasks such as `fix the bug`, `implement this feature`, `refactor` and `review this code`, without requiring a literal skill mention. Installing only in one repository does **not** expose the skill in every other repository.

### Codex installation and update

```bash
# Make this skill visible in Codex across repositories
npx skills add TheBaiter/agent-context-foundation -g -a codex
npx skills ls -g -a codex

# Check/update installed copies when the repository changes
npx skills check
npx skills update agent-context-foundation -g

# For an installation scoped only to the current repository:
npx skills add TheBaiter/agent-context-foundation -a codex
npx skills update agent-context-foundation -p
```

Merge the short [Codex standing bridge](references/templates/codex-customization.md) into the existing `~/.codex/AGENTS.md` or the target repository `AGENTS.md`, without replacing other rules or an effective `AGENTS.override.md`. A global file affects Codex sessions on that machine; a repository file affects that project. Use a **new session** to check that both the standing instructions and the updated skill are visible. A GitHub update alone does not update any user's installation.

For other coding agents, use their supported persistent-instruction files and skill installation scope; behavior varies by host. **No skill text alone can guarantee implicit activation in every agent.**

### Project instruction layout

- `AGENTS.md`: startup instructions recognized by Codex (root/scoped or global).
- `Agent/README.md` and `Agent/INDEX.md`: concise project-specific entry and required task/stage routing (or existing equivalents); detailed rules live at their owners.
- `Agent/error-memory/INDEX.md`: short pointers to verified agent mistakes, with the issue as owner of detail.
- `agents/openai.yaml` in **this skill repo**: optional skill UI metadata, not your project's instruction folder.
- `.agents/skills/`: one recognized repository-level skill installation location.

**Bootstrap for writable target repositories:** check root `AGENTS.md` first. If missing, create it with the [standing bridge](references/templates/codex-customization.md). If present, merge only the missing bridge without deleting local rules or generated sections. Make it route to `Agent/README.md` and `Agent/INDEX.md` or an established equivalent. If the project has neither of those nor an equivalent, create the minimal two files. `AGENTS.md` is a file in the project root; `Agent/` is a folder for project context. This initialization is part of the **first writable engineering task**, not merely optional documentation work. If the agent cannot write, report the blocker and don't claim it was installed. Do not scan every issue/history just to bootstrap.

### Smallest complete change and Ponytail

For repository code, prefer reusing an existing implementation, changing the least necessary surface, and including affected callers/tests/security boundaries. Minimal diff is not an excuse to leave a half-working feature. This aligns with [Ponytail](https://github.com/DietrichGebert/ponytail), a separate optional skill; it is **not a dependency** of Agent Context Foundation.

```bash
# Optional: install Ponytail independently for Codex
npx skills add DietrichGebert/ponytail -g -a codex --skill ponytail
```

### Trigger and behavior checks

See `evals/activation-cases.csv` for prompts that should select the skill and negative controls for unrelated tasks. Evaluate in fresh installed-agent sessions: distinguish *skill listed*, *skill actually loaded*, and *behavior followed*. Static metadata checks **cannot prove** runtime activation; if selection fails, keep the standing `AGENTS.md` baseline and report the miss rather than claiming success.

## Core Model

```text
SKILL.md
  -> decide what the task needs
  -> establish the task boundary from the request and minimum relevant source
  -> read a specific issue only if a trigger exists
  -> read each required task/stage module before its action
  -> load one specific template only if output must be generated
  -> apply the minimum coherent change
  -> validate
  -> update task trace
```

The skill follows these principles:

- minimum viable context,
- progressive disclosure,
- canonical ownership,
- evidence-based module creation,
- scoped/local instructions,
- verified memory promotion,
- staleness and retirement,
- exact verification anchors,
- durable task traceability,
- task-boundary checks without routine issue-history retrieval,
- separation of capability access from authentication and persistence,
- positive/negative/regression checks across modes and integrations,
- issue-based correction and closure for confirmed meaningful agent errors,
- active problem history owned by the authoritative task instead of repository context,
- staged diagnosis/planning/implementation/revalidation for non-trivial fixes,
- no universal Git/review policy,
- repository language/encoding preservation,
- one temporary workspace for disposable QA/visual/debug artifacts.

## Operational By Default

When the skill applies, its relevant rules are meant to be executed.

A route is conditional, not optional: once the task or stage matches, read its complete required owner or precise section before acting and apply its rules. Never skip a matching read for context pressure; re-read changed governing instructions before affected actions. Honor full-file requirements and authorized read-only domain exclusions. Use the ten-rule standing bridge as a starting point, preserve actual project restrictions, and inspect real read traces in fresh-host evaluations. Re-evaluate at task/scope changes and closeout; do not read unrelated modules. Missing mandatory guidance blocks the affected action. Keep global safety and authorization gates in the standing file, even if skill selection fails.

For compaction, [the migration module](references/modules/migration.md) requires an old-to-new obligation map, preserved conditions/exceptions and mandatory read triggers, verified references and effective host/default-read budget. Do not retire unresolved rules or shrink for a numerical target. Use existing owners, not a fixed folder per stage.

The agent should not turn executable rules into "recommendations" or "things to consider" when it has authority to apply them directly. Recommendations are reserved for genuinely optional improvements or real user/project decision boundaries.

The final report should describe what was applied, skipped, blocked, or not applicable.

## Why

Agent documentation often grows into a second codebase: large entry files, duplicated rules, stale memory, generic checklists, and historical logs that every future task pays to read.

This skill tries to prevent that.

A supported capability is not automatically generated. A module exists only when repository evidence shows that it reduces future risk, confusion, or rediscovery.

The correct result may be no documentation change. When editing instructions, apply the [growth review](references/modules/foundation.md): update existing owners, avoid duplicate files, measure the affected default read and file count, justify growth, and review at 75% of a known effective standing limit. This is a review trigger, not a hard size cap or a reason to discard obligations.

## Minimum Foundation

Preserve an existing valid agent instruction standard such as root or nested `AGENTS.md`.

If a new routed `Agent/` foundation is actually needed, start with only:

```text
Agent/
  README.md
  INDEX.md
```

Additional modules exist only when justified by the project; once a task/stage trigger matches an existing required route, its rules are mandatory.

Examples:

```text
project-map.md   -> owner or entrypoint discovery is repeatedly expensive
error-memory/    -> verified reusable failure knowledge exists
tools/           -> a repeated procedure is fragile or mechanical
summaries/       -> a complex area is repeatedly reconstructed
planning/        -> durable project-specific planning conventions exist
project-rules.md -> project-wide non-obvious constraints exist
checklists/      -> specialized recurring verification is needed
```

Do not create empty folders, hypothetical error categories, or documentation merely because a template exists.

## Context Budget And Task Boundaries

The default is the current request + relevant local agent instructions + narrow code/contract owner. Do not automatically read issues, their comments, linked tasks, every module or an entire repository. **Only consult a specific issue when directly named, needed to resolve a real contradiction/dependency, or relevant to a confirmed error.** Stop context retrieval once the requested behavior, owner and validation route are clear.

For complex cross-mode work, use `references/task-boundaries.md` selectively. Keep access distinct from login, external authorization and data persistence: a guest mode without cloud saving can still allow catalog browsing or safely scoped temporary integration when the actual contract permits it. Verify allowed and denied behavior plus adjacent regressions.

## Verification and proof of work

Every code, example and demo must be checked against the requested outcome before being reported as working. Review the actual diff and run appropriate behavior/regression tests; provide exact commands/results, not assumed success. For visual UI demonstrations, **open the actual running screen and share a genuine screenshot of the observed state** when runtime and capture tooling are available. If the user requires screenshot evidence for another test, capture the real test result when supported. A code screenshot or generated mockup is not evidence that the UI worked. If tools cannot run or capture the required state, report what remains unverified and leave the relevant task/issue pending instead of claiming completion.

## Project Memory: Capture During Work, Learn At Closeout

The desired memory is **stored within each project**, not inside a model's chat. It can be versioned in Git for sharing across models, agents and contributors, or remain local-only through project-controlled `.gitignore` rules. The skill never changes the project's sharing policy on its own.

- **Startup:** root/scoped `AGENTS.md` routes to `Agent/README.md` and `Agent/INDEX.md`; briefly skim the applicable compact error index and routed `pending/INDEX.md` once (do not load shared engineering memory for a project domain that explicitly excludes it); read only relevant issue-linked Markdown files. Do not load entire case histories.
- **During work:** keep planned features, improvements and ordinary unfinished implementation only in their owning issue. For meaningful mistakes (including user corrections) or concrete missing required verification, update the routed `pending/` folder; reuse matching files and group related checks, with one index row per file. Every pending links a verified real owning issue; reuse an existing issue when possible. Skip harmless retries; never publish private details.
- **Closeout:** review all of this task's pending errors, group duplicates and related checks, remove backlog-only copies once the owning issue preserves the work, verify root causes and repairs, then promote tested reusable prevention into one-line `INDEX.md` pointers with an appropriate issue/task/test anchor. Remove resolved files and index rows after preserving useful evidence; retain only genuinely unresolved checks with status, issue link, owner, last review and next check. Legacy PENDING.md can be a short compatibility pointer after migration. Triage a bounded batch of stale inherited entries when the ledger grows; explicit memory maintenance reconciles the whole ledger. Disclose gaps; no empty verbal promise of memory.
- **Cross-session:** a new model/agent reads the project's files. Gitignored files persist only in the same workspace; shared memory requires commit/push or equivalent synchronization.

See `references/modules/error-memory.md` for exact lifecycle and privacy limits.

### Diagnose missing activation

The `AGENTS.md` in this skill's GitHub repository does **not** apply to its consumers. The target project needs its own root standing bridge, and an actually installed **current** copy of the skill. Project-vendored `.agents/skills/agent-context-foundation/SKILL.md` can remain stale even when this repository's `main` changes.

Verify these separately in a fresh agent session: (1) the host read effective root/global `AGENTS.md` and routed into project `Agent/`; (2) the exact installed/selected skill content matches `main` (check the project copy and `skills-lock.json`, not just the remote README); and (3) a user-correction scenario writes project memory, verifies the repair and consolidates it at closeout. `evals/activation-cases.csv` provides positive/negative examples. Static frontmatter checks do not prove implicit selection.

A remote Git commit does not update local Codex installations or already vendored project skill copies. Update them through the supported skill manager and restart the agent session; do not claim automatic startup without runtime evidence.

## Repository Architecture

```text
SKILL.md
agents/
  openai.yaml

references/
  foundation-principles.md
  task-traceability.md
  task-boundaries.md

  modules/
    foundation.md
    project-map.md
    error-memory.md
    tools.md
    summaries.md
    planning.md
    project-rules.md
    checklists.md
    migration.md
    codex-customization.md
    temporary-workspace.md

  templates/
    base-readme.md
    base-index.md
    project-map.md
    error-memory-readme.md
    error-memory-index.md
    error-case.md
    planning.md
    project-rules.md
    checklists-index.md
    codex-customization.md
```

## Progressive Loading

`SKILL.md` is the decision engine.

It should be enough to determine which module, if any, applies. The project's INDEX routes actual task/stage owners; read applicable files before their actions, not all at startup.

Examples:

- creating or repairing the base route -> read `references/modules/foundation.md` (only if routing is actually defective),
- recurring failure knowledge -> read `references/modules/error-memory.md`,
- migration/compaction -> read `references/modules/migration.md`,
- project-specific planning conventions -> read `references/modules/planning.md`,
- uncertain feature boundaries crossing guest/auth/API/persistence modes -> read `references/task-boundaries.md` only if necessary.

Only after the module decides that output is needed should the agent load the corresponding template.

Do not load every reference or template up front.

## Temporary Agent Workspace

Reuse the repository's existing temporary workspace when one already exists. Otherwise use a single root:

```text
.agent-temp/
```

Put disposable screenshots, visual QA captures, temporary reports, logs, scratch files, exports, and intermediate artifacts there instead of scattering them across the repository.

Task planning and traceability do not belong there. If a temporary artifact becomes durable, move it to its canonical project location before closing the task.

## Error Memory

Use an existing `Agent/error-memory/INDEX.md` or equivalent for one-line references to confirmed agent errors, with issue number, short cause and prevention. Create it when the first meaningful agent error warrants a pointer; do not create empty category trees. Keep the full repair narrative in its issue, close only on verified repair, and preserve the short pointer after closure while useful. Long reusable cases are evidence-driven and optional; do not preload them.

## Language And Encoding

Preserve the repository's established language and encoding.

Use UTF-8 when no explicit portability constraint exists.

Use ASCII-only only when a real toolchain, terminal, integration, or portability requirement justifies it.

## Git And Project Policy

The skill does not impose a universal branch, draft PR, merge, review, approval, credential, or deployment workflow.

Those rules belong to the repository or to an evidence-backed project-rules module.

## Manual invocation

The canonical skill name is `$agent-context-foundation`. Explicit invocation remains available when implicit matching misses; the persistent bridge is the primary way to request it on every engineering task. Routine tool use follows the selected operational route, including writes and handoffs.

## Self-Audit

The skill should apply its own principles to itself.

A healthy version should have:

- a compact `SKILL.md`,
- focused modules,
- small templates,
- no duplicated policy ownership,
- no obsolete active routes,
- no hypothetical module structure,
- no universal project-specific rules,
- task history separated from durable memory,
- active problem history stored in the authoritative task rather than duplicated into repository context,
- closed error issues referenced by short Agent error-memory pointers,
- no systematic issue reading for ordinary work,
- a real root `AGENTS.md` standing bridge in every writable target repo, merged with local rules,
- explicit fresh validation and genuine visual/test evidence when applicable,
- user-discovered agent oversights recorded as agent errors, not discarded as comments.

The skill should become easier to extend by adding a module without making `SKILL.md` grow into a manual again.
