# Skill Coverage Checklist

Use this file only when maintaining the agent documentation foundation.

- [x] Root `README.md` routes LLMs to `Agent/README.md`.
- [x] Root `AGENTS.md` is the canonical repository contract.
- [x] `Agent/README.md` is a short entrypoint.
- [x] `Agent/INDEX.md` routes core and specialized documents.
- [x] Core documents declare when to read and when not to read.
- [x] Error memory starts at `error-memory/errors/INDEX.md`.
- [x] Reusable procedures are routed through `tools/README.md`.
- [x] Codex customization is copy-ready.
- [x] The repo-discoverable skill and retained compatibility mirror are pinned to upstream [7d6b0db](https://github.com/TheBaiter/agent-context-foundation/commit/7d6b0db2e75b7862f1f933f0e0a4184f9f4457fa); both packages use the same source files. The nested upstream Agent/ files document the skill's own repository, not Radar's active memory. No root hook is installed by this sync.
- [x] Each Radar domain has a compact pending/INDEX.md and individual issue-linked files. Legacy PENDING.md paths are read-only pointers.
- [x] Broad external job-search coverage is routed through `Agent/core/external-job-search-coverage.md` with a required coverage matrix and count report.
- [x] New documentation is English and ASCII-only.
- [x] No active rule requires bulk-loading the documentation folder.
