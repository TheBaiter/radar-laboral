# Job-Search Context Index

For search operations, intake, public source knowledge and catalog reads only. Mandatory: this complete index, error-memory/errors/INDEX.md and error-memory/pending/INDEX.md. Read only the complete documents required for the operation below. Do not open Agent/development/INDEX.md, development history, engineering skills or test_case.md for ordinary search. No development test suite is needed merely to use an existing offline CLI or update public source knowledge; verify actual source evidence, relevant registry schema, command output and catalog read-back as applicable. If a real code/contract fix is needed, checkpoint the search and explicitly switch to development. If committing a tracked public registry update, honor existing Git hooks without loading unrelated development history.

## Mandatory documents by operation

Always read the complete [Radar operator skill](../../.agents/skills/job-search-operator/SKILL.md) for this domain. It owns command usage and JSON format; routine CLI operation does not require code reading.

| Operation / required stage | Required documents (relative to this folder) |
| --- | --- |
| Before discovery, capture and import: fresh personalized search or revalidation | search-profile-questionnaire.md (reuse ready private Markdown), source-discovery-rules.md, external-job-search-coverage.md, tools.md, agent-tool-boundary.md, local-agent-workflow.md, ../data/sources/INDEX.md and only selected pages or CLI results |
| Before questioning or private writes: interview/preferences only | search-profile-questionnaire.md and authorized previous private interview/CV; no discovery or import required |
| Before public source research/update only | source-discovery-rules.md, source index and relevant canonical records only; no interview required |
| Nearby/local-employer research | local-employer-discovery.md and bounded employer results or employer pages from ../data/sources/INDEX.md in addition to the applicable operation |
| Parallel search | Operator skill execution modes and concurrency gate, same search instructions for assigned scopes; no engineering history |
| Before catalog maintenance | Operator skill maintenance contract, local-agent-workflow.md and tools.md; use only implemented commands, no direct deletion |
| Catalog read/filter only | tools.md and applicable local-agent-workflow.md/agent-tool-boundary.md; no live discovery or interview |
| Before save/refresh/close selected offers | Operator skill, tools.md, local-agent-workflow.md and agent-tool-boundary.md; use CLI help/schema, no source scan |

Do not repeat a completed ready interview. Former external application procedures are historical and outside Radar. A file not required by the current operation is not mandatory merely because it is listed below.

## Document map

| Task | Canonical document |
| --- | --- |
| Prior interview, CV facts, adaptive questions, private Markdown | [search-profile-questionnaire.md](search-profile-questionnaire.md) |
| Search scope, URLs, current availability, permitted access | [source-discovery-rules.md](source-discovery-rules.md) |
| Coverage, novelty, stop criteria and delivery | [external-job-search-coverage.md](external-job-search-coverage.md) |
| Local employers and official careers pages | [local-employer-discovery.md](local-employer-discovery.md) |
| External agent selects; offline tool imports | [agent-tool-boundary.md](agent-tool-boundary.md) |
| Local JSON workflow and retention | [local-agent-workflow.md](local-agent-workflow.md) |
| Selected-offer import | [operator skill](../../.agents/skills/job-search-operator/SKILL.md); historical [reviewed import](human-reviewed-offer-import.md) |
| Existing executable offline commands and limitations | [tools.md](tools.md) |

Start at [source index](../data/sources/INDEX.md) and use `radar sources` or small relevant pages; no full registry reading for routine operations. Public source knowledge remains in [source registry](../data/job-source-catalog.json) and [local employers](../data/local-employer-catalog.json) at their established machine-readable paths. Those data files are owned by this domain; paths are retained for runtime compatibility, not permission for internal acquisition. For personalized searches, the agent must first recover the current user's private `usuario/Entrevista-laboral.md`, and relevant `Pre-entrevista.md`/`memoria.md` if present. This ignored local directory is not tracked or part of Agent/. Follow the root private workspace contract before creating files. For public-source audits, skip it. Public region tags are source coverage, not default user criteria.

Read only relevant pending files; each must link a verified real owning issue. Error memory: [index](error-memory/errors/INDEX.md), [pending](error-memory/pending/INDEX.md). Record operational mistakes here, not implementation bugs. When an implementation defect blocks a search, record the observed operational impact and link the single development case.
