# Security And Ownership

## Purpose

Route security, connector, persistence, and ownership rules.

## Rules

- Owner: Radar Laboral. Every change must explain how it collects, stores, or shows offers.
- Do not commit secrets, tokens, passwords, private resumes, personal data, or service-role keys.
- Use public APIs and explicitly authorized sources. Apify remains disabled and must not be executed.
- Validate external data with Zod, normalize it, deduplicate it, and preserve the original URL.
- Isolate provider failures and respect rate limits and Retry-After.
- Keep the app local; do not add account, login, billing, analytics, or public deployment flows.
- Do not add CV, Gmail, Drive, personal scoring, application sending, autonomous application tracking, bridge, cron, or scheduled collection. Technical search criteria, explicit selections, and minimal verified external statuses remain catalog concerns when implemented without private applicant data.
- Keep source, method, and provider separate. LinkedIn is a target source with no verified authorized collector; Apify is an execution provider with Actor-specific cost and permission gates, not a source.
- Legacy data must be inspected before removal. Compatibility code cannot make personal evaluation active again.
- Subagents stay in assigned scope and use existing session permissions.
- Do not claim real persistence or external tool usage without observed evidence.
