# Security And Agent Roles

## Purpose

This document routes security, connector, and agent-process rules.

## When to read

- changing connectors, persistence, environment variables, collection, deployment, or agent ingestion;
- reviewing Git contents for secrets or generated files.

## When not to read

- a local visual-only change with no data, command, or environment impact.

## Rules

- Do not commit secrets, tokens, passwords, private resumes, personal data, or service-role keys.
- Apify and other configured tools may be used by the agent for collection when access is available and the user requested research. Keep their credentials outside Git, and record the actual source/tool provenance.
- Apify live mode must use an explicit actor allowlist, per-run charge cap, cumulative budget, and server-only Bearer header. Unknown recorded cost blocks the next live run.
- The app is local and private. Do not add account, login, sign-up, password, role, billing, analytics, or public-deployment flows.
- Use only the user's authorized CV, history, skills, and preferences context. Never write private profile data into Agent docs, logs, fixtures, or Git.
- External data must be validated with Zod, normalized, deduplicated, and linked to its original source URL.
- Provider failures are isolated. Respect rate limits and 429 responses.
- Raw collection output enters through the shared collector. Agent-reviewed output enters through `npm run agent:ingest`; demo-only work may use `npm run demo:ingest`. Do not manually overwrite the snapshot with unvalidated data.
- Subagents stay within their assigned scope and use existing session permissions.
- Do not claim real persistence, scheduled collection, or production coverage without command evidence.
- Do not claim an external tool was queried when it was unavailable or not actually called.
- Do not submit applications or send employer-facing messages automatically; the agent prepares candidates for local review.
