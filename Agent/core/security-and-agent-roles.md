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
- Do not use Apify; keep its future connector disabled and token-free.
- External data must be validated with Zod, normalized, deduplicated, and linked to its original source URL.
- Provider failures are isolated. Respect rate limits and 429 responses.
- Agent-processed batches enter through `npm run demo:ingest`; do not manually overwrite the snapshot with unvalidated data.
- Subagents stay within their assigned scope and use existing session permissions.
- Do not claim real persistence, scheduled collection, or production coverage without command evidence.
