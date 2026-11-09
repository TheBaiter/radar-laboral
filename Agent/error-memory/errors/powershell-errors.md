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
