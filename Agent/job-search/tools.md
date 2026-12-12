# Job-Search Tools

External research belongs to the agent. Actually execute permitted offline processing and import tools on the workstation; never start Radar-side collection. Read the actual command contract first.

## Job-search tool routing (mandatory)

Inspect `package.json` and the actual scripts before selecting a tool. Do not ignore a compatible existing tool or invent a command. The specialized agent owns research, verification and selection; Radar owns offline processing, explicit import and read-back. The normal catalog is the ignored local JSON file, not Supabase. Keep run artifacts in the already ignored `data/agent-runs/` and `data/agent-staging/`; use `git check-ignore` to confirm that any new artifact stays out of Git.

| Existing capability | When to use | Limitation |
| --- | --- | --- |
| `npx tsx scripts/import-reviewed-offers.ts --file data/agent-staging/reviewed-offers.json` | Preview a permitted, independently reviewed minimal reference batch matching the documented strict contract | No network access, maximum 50 items / 256 KB, not a raw web parser or proof of current availability |
| Same command with `--persist` | Import the valid minimal reference batch into the authorized local catalog after preview and review | No Supabase requirement; verify actual catalog read-back. Do not use if the minimal contract would discard necessary evidence or overwrite known facts; preserve that input and record the gap |
| `npm run legacy:ingest -- path/to/batch.json` | Compatibility/migration only, after inspecting the versioned input and actual storage mode | Not the canonical live import; lacks current-run observation/coverage gate and verified read-back; do not use it to disguise a historical or demo replay |
| `npm run scrape:jobposting`, `npm run collect`, and `/api/collections/run` | Do not use | Obsolete network acquisition paths; pending safe removal in #41 |
| `npm run demo:ingest` | Synthetic demo snapshot only | Never a real search or persistence fallback |

If no suitable offline processing or verified import tool exists, record the exact missing capability in the run and #41, and implement/test the smallest reusable offline helper when the environment and project rules permit. Do not hand-build normalized job rows or overwrite the real catalog to compensate. Preserve permitted raw/minimal source evidence in ignored staging or a real export so the next authorized run can resume. The canonical run checkpoint, observation manifest and verified importer are not yet implemented as one tested workflow; no new CLI command is implied here. The final search report must distinguish saved staging from actual catalog read-back.

See `source-discovery-rules.md`, `agent-tool-boundary.md` and `human-reviewed-offer-import.md`.

