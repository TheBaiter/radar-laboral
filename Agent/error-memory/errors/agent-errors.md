# Agent Delegation Error Patterns

## AG001 - Subagent thread capacity reached

Category:
Agent delegation errors

Keywords:
subagent, thread limit, delegation, review coverage, partial

Symptoms:
Creating a follow-up review agent was rejected because the environment thread limit had been reached.

Context:
The initial one or two required reviewers had already completed, but a later re-review was requested after additional documentation changes.

Root cause:
The current session limits the number of active or retained subagent threads.

Fix:
Use the completed concrete reports, apply their findings, run local validation, and mark any missing follow-up review coverage as `PARTIAL`. Do not claim the unavailable review as approval.

Avoid:
Do not retry blindly or treat a failed spawn as a successful audit.

Affected tools or modules:
multi_agent_v1, Agent/review-template.md

Related files:
test_case.md, AGENTS.md

Last updated:
2026-11-09
