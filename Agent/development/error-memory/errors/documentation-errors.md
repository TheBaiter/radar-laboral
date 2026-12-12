# Documentation Error Patterns

## DOC003 - CLI onboarding and recovery

Fixed dates in example batches age out. Use the current synthetic help example and validate it through the real subprocess. A generic path hint for malformed JSON initially obscured the syntax problem. Match hints to staging reasons and assert that failed imports and validation leave the isolated catalog absent. See TC-CLI-HELP.

## DOC002 - Error-memory path was selected without reading the router

Category:
Documentation routing errors

Keywords:
Agent INDEX, error memory, routed path, nonexistent index, context maintenance

Symptoms:
A closeout readback attempted to open `Agent/error-memory/INDEX.md`, but this repository routes error memory through `Agent/error-memory/errors/INDEX.md` and `PENDING.md`.

Root cause:
The project router was not consulted before selecting a path from the upstream skill's generic layout.

Fix:
Read `Agent/INDEX.md` first and use the repository's existing equivalent route. Do not create an empty parallel index to satisfy a generic skill path.

Avoid:
Never infer project-owned context paths from a vendored skill tree; verify the local routing document before opening or adding files.

Affected modules or artifacts:
`Agent/INDEX.md`, `Agent/error-memory/errors/INDEX.md`, `Agent/error-memory/PENDING.md`

Last updated:
2026-12-03

## DOC001 - Markdown fence left open during a routed-doc update

Category:
Documentation errors

Keywords:
Markdown, fenced code block, Agent docs, apply_patch

Symptoms:
A command example and its explanatory prose were accidentally written inside one fenced code block after inserting a second example.

Root cause:
The patch added a new fenced block before closing the existing command block.

Fix:
Close each code block before prose and reopen a separate block for later commands; inspect the rendered surrounding section after every documentation patch.

Avoid:
Do not insert a new fenced example inside an open fence. Keep each example self-contained and run a focused text inspection before committing.

Affected modules or artifacts:
`Agent/core/env-scripts-quality.md`

Related files:
`test_case.md`, `Agent/README.md`

Last updated:
2026-11-18
