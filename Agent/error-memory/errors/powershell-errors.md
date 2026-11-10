# PowerShell Error Patterns

## PS001 - Windows path escaping in agent documentation

Category:
PowerShell and Windows command errors

Keywords:
windows path, backslash, escaping, documentation

Symptoms:
A rendered documentation path contained duplicated separators after an automated patch.

Context:
Editing agent documentation from an escaped JavaScript string on Windows.

Root cause:
The path was escaped twice before being written to the file.

Fix:
Use forward slashes in agent-facing documentation or verify the rendered Windows path with `rg` after the patch.

Avoid:
Do not assume a doubly escaped string will render as one separator.

Affected tools or modules:
PowerShell, apply_patch, JavaScript tool wrapper

Related files:
AGENTS.md, Agent/README.md

Last updated:
2026-11-09

## PS002 - `$HOME` is a reserved PowerShell variable name

Category:
PowerShell and Windows command errors

Keywords:
PowerShell, reserved variable, HOME, variable assignment

Symptoms:
Assigning a temporary response variable named `$home` or `$HOME` failed because PowerShell treats names case-insensitively and reserves `$HOME` as a read-only automatic variable.

Root cause:
A task-local variable reused the common system variable name.

Fix:
Use a task-specific name such as `$homeResponse` or `$pageResponse` and avoid `$HOME`, `$home`, and `$CODEX_HOME` for all scripts.

Avoid:
Do not use common system option names for temporary variables, even with different casing.

Affected tools or modules:
PowerShell, `Invoke-WebRequest`

Last updated:
2026-11-10
