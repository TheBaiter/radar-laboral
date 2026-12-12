# Agent Context Router

Read this whole file after root README.md, AGENTS.md and Agent/README.md. Choose the domain by task, not by the name of the agent.

| Current task | Required context |
| --- | --- |
| Develop, fix, test, document or maintain Radar Laboral | [development/INDEX.md](development/INDEX.md) |
| Interview a user, find/verify jobs, research sources or deliver search results | [job-search/INDEX.md](job-search/INDEX.md) |
| Mixed task | Start in the domain of the current action; switch explicitly when needed. Load only the contract or case relevant to that action. |

Read the selected domain index and its error index/PENDING, then the complete applicable documents. Do not load both memories or all historical documents. The two domains have independent pending queues and error history. A code defect and its effect on a search may cross-reference each other, but must not duplicate a canonical case. Keep private interview answers outside Git.

The root AGENTS.md mission and the [Agent Context Foundation skill](../.agents/skills/agent-context-foundation/SKILL.md) remain shared. Old core/ and error-memory/ paths are compatibility pointers; write new guidance and cases only in their owning domain. Public JSON registries and executable scripts retain their established paths to avoid breaking consumers. No new agent runtime or network collector is authorized.
