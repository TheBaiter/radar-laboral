# Documentation Error Patterns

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
