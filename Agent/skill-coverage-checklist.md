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
- [x] The single repo-discoverable Foundation package is pinned to upstream [3d6498b](https://github.com/TheBaiter/agent-context-foundation/commit/3d6498b0d86b678bf03a2230d54b305c00131dda); the identical old compatibility mirror is retired. Its nested upstream Agent/ files are not Radar memory. No root hook is installed.
- [x] Each Radar domain has a compact pending/INDEX.md and individual issue-linked files. Legacy PENDING.md paths are read-only pointers.
- [x] Broad external job-search coverage is routed through `Agent/job-search/external-job-search-coverage.md` with a required coverage matrix and count report.
- [x] New documentation is English and ASCII-only.
- [x] No active rule requires bulk-loading the documentation folder.

- [x] Standing vs stage-required routes and growth review are documented; operator name is job-search-operator.
- [ ] Fresh-host explicit/implicit/negative selection and stage-required behavior remain in DEV-01/#41.
