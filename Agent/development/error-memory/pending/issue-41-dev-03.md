# DEV-03 - Real host routing and private workspace

- Issue: [#41](https://github.com/TheBaiter/radar-laboral/issues/41)
- Status: blocked
- Owner: #41 / development; #36 owns operational acceptance
- Last reviewed: 2026-12-12
- Blocker: access to a fresh local agent checkout.

## Evidence

documented development/search separation and privacy guard; eight synthetic privacy cases passed on Linux CI, not a fresh-host check. Current memory lifecycle changes are instruction-level only.

[Previous ledger](https://github.com/TheBaiter/radar-laboral/blob/75dd9f9c7ef46e8a13878c343cf240b41985dc26/Agent/development/error-memory/PENDING.md).

## Next check

on fresh host verify selected-domain reading, correct memory write/closeout, actual installed skills, ignored/untracked private workspace and configured Husky gates. Use synthetic private fixtures, never actual private contents. Verify current GUI/runtime only with isolated catalog. Do not claim host activation from GitHub files or CI.
