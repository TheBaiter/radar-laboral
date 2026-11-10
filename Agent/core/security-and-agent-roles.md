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
- Use public APIs and authorized tools. Apify remains disabled and must not be used until explicitly approved by the user. Keep credentials outside Git and record actual source/tool provenance.
- Apify live mode must use an explicit actor allowlist, per-run charge cap, cumulative budget, and server-only Bearer header. Unknown recorded cost blocks the next live run.
- The app is local and private. Do not add account, login, sign-up, password, role, billing, analytics, public deployment, Drive/Gmail integration, or ChatGPT/localhost bridge.
- Never load the user's CV, private career history or personal application data into Radar Laboral. ChatGPT handles these externally. Do not put private data into Agent docs, logs, fixtures, database or Git.
- External data must be validated with Zod, normalized, deduplicated, and linked to its original source URL.
- Provider failures are isolated. Respect rate limits and 429 responses.
- Raw source data enters through the shared collector. `agent:ingest` is a legacy compatibility command, not a prerequisite for catalog storage and not a personal AI workflow. Demo-only work uses `npm run demo:ingest`. Do not overwrite demo snapshots with unvalidated data.
- Subagents stay within their assigned scope and use existing session permissions.
- Do not claim real persistence, scheduled collection, or production coverage without command evidence.
- Do not claim an external tool was queried when it was unavailable or not actually called.
- This project must not prepare CVs, send applications or employer messages, track submitted candidacies, or embed a personal AI evaluator. Those actions belong solely to ChatGPT outside the repo when explicitly requested.
