Before any change in this repo:

1. Read `AGENTS.md`.
2. Read `Agent/README.md`.
3. Read `Agent/INDEX.md`.
4. Load only the documents routed for the concrete task.

Do not read the whole `Agent/` folder by default. Do not read all error files by default. For a trivial known-file task, read only the entry, router, and target file unless a real domain, security, data, or error risk appears.

Use `$agent-context-foundation` for agent documentation, routing, error memory, reusable tools, and Codex customization. Its canonical source is `TheBaiter/agent-context-foundation`; if it is unavailable locally, use `npx skills add TheBaiter/agent-context-foundation` when possible, then `$find-skills` if needed.

The project-pinned copy under `Agent/skills/agent-context-foundation/` does not automatically register a repository skill. Install or update the canonical repository copy at `.agents/skills/agent-context-foundation/` and start a fresh Codex session before expecting it in the available-skill list. If the host does not discover repository skills, install the same source into the active profile's `$CODEX_HOME/skills/agent-context-foundation/` as a fallback.

Agent-facing documentation must be English and ASCII-only. New task-specific documents must state when to read and when not to read. Add new guidance only when it prevents repeated context loading or errors.

For error memory, select the active domain using `Agent/INDEX.md`, skim its error index and pending/INDEX.md, open only relevant files, and store root cause plus verified prevention. Keep planned work only in its owning issue; group related unresolved checks and reuse existing records. Every pending file and index row must link a real owning issue; keep private evidence outside shared Git. Never store secrets, credentials, tokens, passwords, private customer data, or raw logs.

For QA credentials, ask before writing any credential value. Store only approved local, demo, or test access information; otherwise document environment variable names and setup instructions.

Read source code before editing. Use `apply_patch`. Before delivery, inspect the diff and run checks appropriate to the change. For UI work, use `$intensive-ui-questioning`, validate at 1366x768 and mobile, and inspect console errors, overlap, clipping, stale content, and data provenance.

Architecture and intent:

- Design every development as modular, testable, scalable, and readable.
- Before adding anything, state the problem it solves and verify that the capability is not already present, repetitive, redundant, ambiguous, or ownerless.
- Before building UI from zero, inspect local components, installed dependencies, shadcn/ui, Radix UI, Lucide icons, and approved sources. Prefer reuse or a thin wrapper.
- Record `REUSE`, `WRAP`, `COPY_AND_ADAPT`, `ADD_LIBRARY`, or `CUSTOM` and explain ownership, avoided work, dependency cost, accessibility, testing, and maintenance.
- Document the purpose and test intent of every new or changed function and component.
- Documentation alone cannot replace an automated test. If automation is impossible, record a waiver with reason, owner, follow-up case, and expiration; status remains `PARTIAL`.
- For every code, behavior, architecture, data-flow, or UI development, use one or two read-only subagents before delivery.
- Ask reviewers to find failures, gaps, deficiencies, non-optimal simplification, readability problems, and mismatches between the intended outcome and what the user sees.
- Create a review record with scope, owner, reviewer count, findings, disposition, commands, evidence, and final status `PASS`, `PARTIAL`, or `BLOCKED`.
- Keep user-facing language natural, hierarchy compact, and UI modern but calm. Avoid unusual patterns and AI-generated filler.
- For secondary and familiar actions, evaluate icon-only controls first. Keep an accessible name, add a concise Tooltip when needed, preserve the hit target, and do not paint borders/backgrounds/shadows without a semantic reason.
