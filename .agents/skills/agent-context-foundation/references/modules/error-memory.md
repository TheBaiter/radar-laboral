# Project-Owned Error Memory

Read when the authorized memory lifecycle applies: for meaningful mistakes, user corrections, concrete missing verification or memory maintenance. Memory belongs to the project, not model chat. Respect its Git-tracked/local-only choice and privacy; never change ignore rules automatically.

## Layout

```text
Agent/error-memory/
  INDEX.md                  # verified lessons
  pending/
    INDEX.md                # one short row per active pending
    issue-<number>-<slug>.md # one distinct error or verification
```

Use the active domain's equivalent paths. Create pending/ only when needed. The index contains only file link, issue link and status; open matching files, never load the whole folder by default. No empty categories or duplicate ledgers.

## Capture and traceability

- Classify first: features, improvements and planned implementation stay in the owning issue. A pending file is a temporary reminder of a meaningful unresolved error or concrete missing required verification, not a copy of the issue backlog. Check the active index and known owning issue before creating a record; open only relevant details.
- Before creating a pending, confirm its owning issue exists in the correct repository; reuse it or create a focused issue when authorized. Each pending file and its index row must link the real issue URL. Multiple independent failures may share an issue; use distinct short slugs only when their checks need separate follow-up. Group related acceptance checks with the same owner and execution context in one file; keep each required check explicit. Do not invent an issue number or create a ticket for each harmless retry.
- If issue access or privacy-safe issue creation is blocked, capture the minimum in an authorized private task note outside the formal pending queue; disclose the blocker and link a real issue before promoting it. Never publish private material merely to satisfy traceability. A private tracker is acceptable if authorized.
- Update existing files for recurring causes; check why the prior prevention failed. Use one concise Markdown file per cause, with a title, issue link, status (open / unverified / blocked), owner, last review date, evidence, known cause or unknown, and concrete next check/blocker. Aim for a short page, not a full history. Keep detailed chronology and test outputs in the authorized issue or existing evidence owner. Do not split a single acceptance workflow into separate files just because it has several steps.
- Capture during work; keep working safely. Add or update the corresponding index row. Do not log harmless transient retries or secrets.

## Review and closeout

When the applicable project engineering memory lifecycle requires it, skim the verified and pending indexes at startup. Re-read the pending index at closeout; review all current-task files and up to five relevant or oldest actionable inherited files. An explicitly excluded read-only operational domain does not load or write this shared memory. For an explicit audit reconcile the entire active queue in bounded batches. Roughly 20 active entries is a maintenance trigger, not a cap.

1. Verify the actual repair and adjacent regressions. Preserve verified prevention in the routed error index/case and link issue/test evidence; update the issue and remove the resolved pending file and its index row.
2. Merge duplicates and related acceptance checks without losing unresolved evidence. For backlog-only entries, confirm the owning issue retains the action and evidence, then remove the duplicate file and index row without claiming completion. If the authorized product scope changed, preserve the superseding decision/evidence and retire obsolete files and rows without calling them verified fixes.
3. Keep open or blocked checks concise, with updated evidence, next check, owner and date. Update their index status. Do not repeatedly append the same blocker. Do not fail unrelated work for a historical blocker or close an issue while required checks remain.
4. Read back affected files and index rows: links resolve to existing files and real issues, no orphan/duplicate rows, no resolved files remain active. Report observed checks, consolidated files and outstanding blockers.

## Legacy migration

When an authorized memory task touches a monolithic PENDING.md, classify its records before splitting. Keep planned work in its owning issue; migrate only distinct errors and concrete missing required verification into the active domain's pending/ directory, grouping related checks. Verify/reuse owning issues, preserve evidence and current statuses, consolidate duplicates and route unresolved unlinked notes through the privacy-safe blocker rule above. Check file/index parity and historical anchors before replacing the old ledger with a short compatibility pointer. Do not write new records to a pointer, erase unresolved evidence, silently migrate unrelated repositories/domains, or claim migration fixed an unverified error. If blocked, retain original evidence and report which records could not be migrated.

Gitignored local memory survives sessions in that workspace, not a fresh clone. If filesystem access is blocked, report it; do not promise model memory.
