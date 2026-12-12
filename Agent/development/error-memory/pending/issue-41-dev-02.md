# DEV-02 - Residual acquisition and remote compatibility

- Issue: [#41](https://github.com/TheBaiter/radar-laboral/issues/41)
- Status: open
- Owner: #41 / development
- Last reviewed: 2026-12-12

## Evidence

acquisition triggers retired; legacy provider/runner/Apify and Supabase compatibility imports remain (project-overview.md, #41).

[Previous ledger](https://github.com/TheBaiter/radar-laboral/blob/75dd9f9c7ef46e8a13878c343cf240b41985dc26/Agent/development/error-memory/PENDING.md).

## Next check

audit consumers and legacy data before removing obsolete modules, coverage targets and dependencies together; verify no external acquisition from routes/CLI/startup. Preserve offline parsers, provenance, IDs and catalog data. No live provider execution, remote migration or data deletion.
