# Security And Ownership

## Purpose

Route security, connector, persistence, and ownership rules.

## Rules

- Owner: Radar Laboral for batch import, storage-integrity validation, persistence, and display. The specialized agent/tool owns external discovery and raw-result processing. Every change must explain which side of this boundary it serves.
- Do not commit secrets, tokens, passwords, private resumes, personal data, or service-role keys.
- Use public APIs and explicitly authorized sources. Apify remains disabled and must not be executed.
- Validate the delegated batch with Zod, preserve the original URL, and deduplicate before persistence. Raw-result processing belongs to the delegated tool, not to model output or a Radar UI route.
- Keep provider failures, rate limits, and Retry-After handling in the delegated tool; Radar records bounded diagnostics from the imported batch.
- Keep the app local; do not add account, login, billing, analytics, or public deployment flows.
- Do not add CV, Gmail, Drive, personal scoring, application sending, autonomous application tracking, bridge, cron, or scheduled collection. Technical search criteria, explicit selections, and minimal verified external statuses remain catalog concerns when implemented without private applicant data.
- Do not add Radar-side provider calls, scrapers, enrichment, ranking, or UI-triggered external searches without an explicit scope change.
- Keep source, method, and provider separate. LinkedIn is a target source with no verified authorized collector; Apify is an execution provider with Actor-specific cost and permission gates, not a source.
- Legacy data must be inspected before removal. Compatibility code cannot make personal evaluation active again.
- Subagents stay in assigned scope and use existing session permissions.
- Do not claim real persistence or external tool usage without observed evidence.
