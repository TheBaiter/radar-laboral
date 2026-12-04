# Agent Documentation Index

Use this file as the router for `Agent/`. Do not read every document by default.

## Global rules

- Keep context small and task-routed.
- Prefer source code over stale documentation when they conflict.
- Do not load broad docs or error history for a trivial known-file change.
- Keep new or updated agent documentation English and ASCII-only.
- Add a new document only when it prevents repeated context loading or captures reusable knowledge.

## Core documents

| Task area | Read |
| --- | --- |
| Product scope, repo layout, source of truth | `core/project-overview.md` |
| Personalized job-search intake, multiple-choice interview, reusable private interview document | `core/search-profile-questionnaire.md` |
| Broad personalized job-search coverage, inventory counts, deduplication, validation, and handoff reporting | `core/external-job-search-coverage.md` |
| Agent discovery, delegated processing tool, batch hand-off, and Radar import boundary | `core/agent-tool-boundary.md` |
| Local catalog workflow, ownership, retention, and no-account scope | `core/local-agent-workflow.md` |
| Operator-assisted import of manually reviewed links (no portal scraper) | `core/human-reviewed-offer-import.md` |
| Manual collection, staging, compatibility ingestion, and batch contracts | `core/collection-and-agent-ingestion.md` |
| Local employer websites, Cruz del Eje discovery, and official JobPosting scan | `core/local-employer-discovery.md` and `data/local-employer-catalog.json` |
| Mandatory autonomous job-search manual, list-first discovery, checkpoints, freshness, coverage and verified storage | `core/source-discovery-rules.md` and `data/job-source-catalog.json` |
| Search criteria, source/method/provider contract, and shared collection runner | `core/collection-and-agent-ingestion.md` and source `src/lib/jobs/search-contract.ts` |
| Persistent offer selection, external status semantics, and proposed CLI/JSON contracts | `core/selection-and-external-status-contract.md` |
| External operator boundary and procedures for issues #28-#31 | `core/external-operator-boundary.md` |
| Public company ATS APIs (Greenhouse, Lever, Ashby), board configuration, QA | `core/public-ats-boards.md` |
| Apify adapter, safety gates, usage ledger, and cost visibility | `core/apify-and-usage.md` |
| Modular architecture, function/component intent, and scalability | `core/architecture-and-intent.md` |
| UI, routes, cards, search, filters, responsive behavior | `core/ui-and-forms.md` and `ui-plan.md` |
| Env vars, scripts, tests, build, verification | `core/env-scripts-quality.md` |
| Secrets, ownership, connectors, deployment limits | `core/security-and-agent-roles.md` |

## Specialized documents

| Task area | Read |
| --- | --- |
| Agent Context Foundation rules and repository memory lifecycle | `../.agents/skills/agent-context-foundation/SKILL.md` |
| Manual Codex setup for another machine or profile | `recommended-codex-customization.md` |
| Mandatory development review record and subagent disposition | `review-template.md` |
| Mandatory job-search tool preflight, compatible import commands, reusable scripts and tool gaps | `tools/README.md` |
| Test inventory, coverage scope, hooks, and open test gaps | `../test_case.md` and `core/env-scripts-quality.md` |
| Compare this repository with the reusable foundation skill | `skill-coverage-checklist.md` |

## Error memory

Use error memory only when the task includes a known or likely failure category.

1. Start with `error-memory/errors/INDEX.md`.
2. Select one matching category.
3. Search that file for exact keywords.
4. Read only the smallest useful section.
5. Update memory at the end of meaningful work and avoid duplicate entries.

## Adding new guidance

- Put broad reusable rules in `core/`.
- Put modularity, scalability, ownership, and intent rules in `core/architecture-and-intent.md`.
- Put narrow workflow guidance beside the relevant specialized document.
- Put reusable procedures in `tools/README.md`.
- Put error patterns in `error-memory/errors/` and update its index only when routing changes.
- Keep each document short, English, ASCII-only, and explicit about when it should not be read.
