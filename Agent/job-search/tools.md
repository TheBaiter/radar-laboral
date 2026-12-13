# Job-Search Tools

Read the sections routed by Agent/job-search/INDEX.md in the [Radar Laboral operator skill](../../.agents/skills/job-search-operator/SKILL.md) for the canonical CLI commands, JSON input, output, duplicate rejection, refresh, close, lifecycle and limits. The machine-readable contract is available via `npm run --silent radar -- schema`; `help` lists commands. Do not read implementation files for ordinary use.

The agent owns external research and explicit selection. Radar receives a private staged JSON file via `npm run --silent radar -- save FILE` and returns per-record URL/date/outcome and verified read-back. Use `refresh FILE` only with newer observed evidence; use `get ID_OR_URL`, `list all`, `list needs-review`, `stats` and `close ID_OR_URL` for the appropriate local operation. No automatic search, source requests, paid tools, manual catalog edits or demo substitution. Keep staging/run files under ignored data/agent-staging/ and data/agent-runs/.

The old manual:import script is a compatibility adapter; its persist path uses the canonical duplicate guard. Legacy ingest, collect, scraper/provider SDKs and remote persistence are retired. The old HTTP collection route returns 410 without side effects. Full local-only acceptance remains open under #41. If the canonical tool is blocked, preserve permitted evidence and report the actual blocker; do not claim a prepared JSON is a catalog write.

For cleanup first read the operator Cleanup section. Use `cleanup preview YYYY-MM-DD` and consult the operator skill before an explicitly approved `cleanup apply YYYY-MM-DD TOKEN`. No worker deletion, direct JSON edits, or implicit purge. Current local integration verification is required before applying.

Public URL discovery: start at `Agent/data/sources/INDEX.md`, or query `npm run --silent radar "--" sources --tag argentina --tag job-board`. Use `sources tags`, `--kind`, `--category`, `--country`, `--limit` (max 100), `--offset`, and `--id KIND:ID` for full metadata. These are read-only local reference queries, not a search engine. Never read all generated pages or canonical JSON during ordinary discovery.
