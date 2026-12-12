# Agent Tools Index

Use this file for reusable offline tools. The permanent mission in root AGENTS.md prohibits internal source acquisition, even when initiated manually. All external research and offer selection belongs to the external agent.

## When to read

- every live job-search run, before discovery, to identify capture, processing, import and read-back capabilities;
- the task involves generated files, encoding, bulk transformations, fragile commands, or a repeatable helper;
- an existing script may already solve the task.

## When not to read

- a simple source edit in one known file;
- a command is already explicit in the user request and has no reusable procedure angle.

## Tooling rule

For encoding repairs, bulk mechanical edits, repeated formatting, or fragile transformations:

1. Create a script or tool instead of a manual one-off sequence.
2. Run it against the intended target.
3. Inspect the output.
4. Fix the tool until it works.
5. Keep or document it only if it is reusable.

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

See `../core/source-discovery-rules.md`, `../core/agent-tool-boundary.md` and `../core/human-reviewed-offer-import.md`.

## Existing reusable procedures
- `npm run demo:validate` validates the canonical demo snapshot.
- `npm run demo:ingest -- path/to/batch.json` validates, normalizes, deduplicates, and replaces the demo snapshot.
- `npm run test:coverage` runs the Vitest coverage gate used by pre-push.
- `npm run prepare` regenerates Husky's local hook runner after dependency setup.
- `git check-ignore -v --no-index path` verifies an ignore rule without creating a file.
- `pwsh -NoProfile -File Agent/tools/external-operator-simulation.ps1 -Scenario all` runs the synthetic #28-#31 operator procedure gate. It is in-memory, emits versioned JSON, and performs no network, catalog, mailbox, CV, or send operation.
- `npm run external-operator:simulate` runs the same all-scenario gate through the repository script contract.

## Structured logging

- Use `src/lib/logging.ts` for browser and CLI diagnostics.
- Emit a stable event name, level, timestamp, and small context object.
- Prefer `logError(event, error, context)` for unknown failures so Error values are normalized.
- Keep raw console calls inside the logging owner only; `npm run validate:conventions` enforces this boundary.
