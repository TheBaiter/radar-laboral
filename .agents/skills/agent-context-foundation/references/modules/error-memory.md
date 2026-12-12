# Project-Owned Error Memory

Read for a meaningful mistake, user correction or memory maintenance. Memory belongs to the project, not model chat. Respect its Git-tracked/local-only choice and privacy; never change ignore rules automatically.

## Layout

```text
Agent/error-memory/
  INDEX.md                  # verified lessons
  pending/
    INDEX.md                # one short row per active pending
    issue-<number>-<slug>.md # one actionable cause/check
```

Use the active domain's equivalent paths. Create pending/ only when needed. The index contains only file link, issue link and status; open matching files, never load the whole folder by default. No empty categories or duplicate ledgers.

## Capture and traceability

- Before creating a pending, confirm its owning issue exists in the correct repository; reuse it or create a focused issue when authorized. Each pending file and its index row must link the real issue URL. Multiple independent checks may share one issue; use distinct short slugs. Do not invent an issue number or create a ticket for each harmless retry.
- If issue access or privacy-safe issue creation is blocked, capture the minimum in an authorized private task note outside the formal pending queue; disclose the blocker and link a real issue before promoting it. Never publish private material merely to satisfy traceability. A private tracker is acceptable if authorized.
- Update existing files for recurring causes; check why the prior prevention failed. Use one concise Markdown file per cause, with a title, issue link, status (open / unverified / blocked), owner, last review date, evidence, known cause or unknown, and concrete next check/blocker. Aim for a short page, not a full history. Keep detailed chronology and test outputs in the authorized issue or existing evidence owner. Split only genuinely distinct checks.
- Capture during work; keep working safely. Add or update the corresponding index row. Do not log harmless transient retries or secrets.

## Review and closeout

At startup skim the verified index and pending index. At closeout review all current-task files and up to five relevant or oldest actionable inherited files. For an explicit audit reconcile the entire active queue in bounded batches. Roughly 20 active entries is a maintenance trigger, not a cap.

1. Verify the actual repair and adjacent regressions. Preserve verified prevention in the routed error index/case and link issue/test evidence; update the issue and remove the resolved pending file and its index row.
2. Merge duplicates without losing unresolved evidence. If the authorized product scope changed, preserve the superseding decision/evidence and retire obsolete files and rows without calling them verified fixes.
3. Keep open or blocked checks concise, with updated evidence, next check, owner and date. Update their index status. Do not repeatedly append the same blocker. Do not fail unrelated work for a historical blocker or close an issue while required checks remain.
4. Read back affected files and index rows: links resolve to existing files and real issues, no orphan/duplicate rows, no resolved files remain active. Report observed checks, consolidated files and outstanding blockers.

## Legacy migration

When an authorized memory task touches a monolithic PENDING.md, migrate its meaningful records in batches into the active domain's pending/ directory. Verify/reuse owning issues, preserve evidence and current statuses, consolidate duplicates and route unresolved unlinked notes through the privacy-safe blocker rule above. Check file/index parity and historical anchors before replacing the old ledger with a short compatibility pointer. Do not write new records to a pointer, erase unresolved evidence, silently migrate unrelated repositories/domains, or claim migration fixed an unverified error. If blocked, retain original evidence and report which records could not be migrated.

Gitignored local memory survives sessions in that workspace, not a fresh clone. If filesystem access is blocked, report it; do not promise model memory.
