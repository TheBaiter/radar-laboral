Before any change in this repo:

1. Read `AGENTS.md`.
2. Read `Agent/README.md`.
3. Read `Agent/INDEX.md`.
4. Load only the documents routed for the concrete task.

Do not read the whole `Agent/` folder by default. Do not read all error files by default. For a trivial known-file task, read only the entry, router, and target file unless a real domain, security, data, or error risk appears.

Use `$agent-context-foundation` for agent documentation, routing, error memory, reusable tools, and Codex customization. Its canonical source is `TheBaiter/agent-context-foundation`; if it is unavailable locally, use `npx skills add TheBaiter/agent-context-foundation` when possible, then `$find-skills` if needed.

Agent-facing documentation must be English and ASCII-only. New task-specific documents must state when to read and when not to read. Add new guidance only when it prevents repeated context loading or errors.

For error memory, start at `Agent/error-memory/errors/INDEX.md`, search only the matching category, read the smallest useful section, and store root cause plus final fix. Never store secrets, credentials, tokens, passwords, private customer data, or raw logs.

For QA credentials, ask before writing any credential value. Store only approved local, demo, or test access information; otherwise document environment variable names and setup instructions.

Read source code before editing. Use `apply_patch`. Before delivery, inspect the diff and run checks appropriate to the change. For UI work, use `$intensive-ui-questioning`, validate at 1366x768 and mobile, and inspect console errors, overlap, clipping, stale content, and data provenance.
