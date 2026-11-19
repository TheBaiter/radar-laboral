# Agent Tools Index

Use this file for reusable local tools and procedures that prevent repeated fragile work.

## When to read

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

## Existing reusable procedures

- `npx tsx scripts/import-reviewed-offers.ts --file data/agent-staging/reviewed-offers.json` previews bounded human-reviewed link metadata without network or writes. Add `--persist` only after independent review and real Supabase configuration; see `core/human-reviewed-offer-import.md` through `Agent/INDEX.md`.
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
