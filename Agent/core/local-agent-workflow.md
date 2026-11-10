# Local Agent Workflow

## Purpose

This is the canonical memory for the private local operating model. Read it when the user asks the agent to research, process, retain, discard, or present job applications.

## Scope

- Radar Laboral runs locally for one user and is not a public production service.
- The localhost UI is a review surface for agent-processed opportunities.
- Accounts, login, sign-up, password recovery, user sessions, role management, billing, marketing analytics, and public deployment are out of scope.
- A local search profile or browser preference is not an account.

## Canonical user request

When the user says `Revisa postulaciones para mi`, interpret it as an agent workflow request:

1. Read `AGENTS.md`, `Agent/README.md`, `Agent/INDEX.md`, this document, and the routed data/tool documents.
2. Use the user's authorized CV, work history, skills, preferences, and prior context available to the agent. Do not copy private profile data into Agent docs, source files, fixtures, logs, or Git.
3. Inspect configured collection tools and connectors. Do not use Apify in this delivery, even if credentials exist. Use permitted public APIs and tools accessible in the current session. GitHub file access does not imply access to the user's local shell.
4. Search for open opportunities. Preserve source URL, provider, observed time, and enough raw provenance to debug the normalization decision.
5. Validate with Zod, normalize text and dates, deduplicate by provider identity and canonical URL, and discard malformed or closed records.
6. Compare candidates to the authorized user context and assign explainable relevance signals. Do not invent salary, availability, company status, or application outcomes.
7. Retain useful, current, relevant, traceable opportunities in the private Supabase database using an explicitly versioned reviewed batch. The demo importer is separate and is not evidence of real persistence. Never delete user-saved opportunities without an explicit request.
8. Make the localhost UI available when local machine access exists. Report the observed route and data origin, distinguishing demo, fallback, and private database data.

## Agent review record

For a specific job search, use a manual bounded command such as `npm run collect -- --query "Backend .NET" --limit 25 --output data/agent-staging/backend.json` when local access exists. Review the resulting `agent-input` batch against the current authorized CV and preferences. Every recommended reviewed job should provide a structured `evaluation` object: `status` (`recommended`, `needs_review`, or `not_suitable`), nullable `score`, evidence-based `reasons`, `concerns`, `unknowns`, `assessedAt`, and `profileVersion`. A missing requirement is unknown, not false. Do not invent scores, geographic eligibility, salary, or job status. Do not send private CV text to scraping providers.

Use `npm run agent:ingest -- data/agent-staging/backend.processed.json` only after explicit review and only with a working local Supabase configuration. Do not submit applications or contact employers automatically.

## External side-effect boundary

- Never submit a job application, contact an employer, send a message, or create an account automatically.
- Opening a source for read-only research is different from submitting data to it. Only transmit profile terms to configured tools when the user's research request requires it and the tool is authorized.
- Never claim success from a tool call without observed output and provenance.

## Storage and retention

- Processing may write to the private local database or replace `data/demo/jobs.json` through `npm run agent:ingest` or the demo-only `npm run demo:ingest`.
- Raw source payloads are temporary debugging material unless the local retention setting explicitly keeps them.
- Normalized jobs must keep provenance and the original URL.
- Local deletion is limited to invalid, duplicate, closed, stale, or low-confidence processing records. Saved items and user preferences are protected by default.
- Secrets, API keys, service-role keys, private CV text, and raw personal data never enter Git or Agent memory.

## Tool truthfulness

The agent must distinguish these states in its report:

- `available and used`: the tool returned observed data;
- `configured but not used`: the tool exists but was not needed or was intentionally skipped;
- `unavailable`: access, credentials, or the connector is missing;
- `not configured`: the repository has no active integration.

Never silently substitute a fixture for a real collection run. Demo data is valid only when clearly labelled as demo.
