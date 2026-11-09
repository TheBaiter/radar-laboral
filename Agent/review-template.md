# Development Review Record

Use this template for every code, behavior, architecture, data-flow, or visible product development. Keep the completed record in the task document or in the relevant section of `test_case.md`.

## Change identity

- Date:
- Commit:
- Intended outcome:
- User or system problem:
- Changed scope:
- Owner module or layer:
- Inputs and outputs:
- Side effects:
- Public contract:
- Test case IDs:

## Existing capability check

- Existing files or patterns inspected:
- Why the capability was not reused:
- Why the addition is not repetitive, redundant, ambiguous, or ownerless:
- Alternative rejected and reason:
- Non-goals:

## Reviewer assignment

- Reviewer count: `1` or `2`
- Reviewer A scope: architecture, modularity, tests, failures, gaps, deficiencies, simplification, readability
- Reviewer B scope: intent, natural language, hierarchy, redundancy, ambiguity, comfort, UI or UX patterns
- Reviewer reports received:

## Findings and disposition

| ID | Severity | Finding | Disposition | Evidence |
| --- | --- | --- | --- | --- |
| R-001 | P0/P1/P2/P3 | <finding> | <fixed/deferred/waived> | <file, command, or report> |

## Validation

- Commands:
- Results:
- Intentionally skipped checks and reason:
- Visual evidence, if applicable:
- Known gaps:

## Final status

Use exactly one:

- `PASS`: reviewers completed, findings resolved or accepted with evidence, and required checks passed.
- `PARTIAL`: a non-blocking gap, waiver, or missing evidence remains.
- `BLOCKED`: required authority, environment, or external state is unavailable.
