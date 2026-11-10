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

## PS002 - Colon interpolation in PowerShell diagnostic output

Category:
PowerShell and Windows command errors

Keywords:
PowerShell, variable interpolation, colon, Select-String

Symptoms:
A read-only diagnostic command failed with `Variable reference is not valid` while formatting a file path and line number.

Context:
Printing `file:line` output from a `ForEach-Object` block during repository verification.

Root cause:
PowerShell parsed `$file:` as an invalid variable reference instead of a variable followed by a colon.

Fix:
Use `${file}:$($_.LineNumber)` when a variable is immediately followed by a colon.

Avoid:
Do not use `$file:` directly inside an interpolated string.

Affected tools or modules:
PowerShell diagnostic commands

Related files:
None

Last updated:
2026-11-10

## PS009 - PowerShell assignment executed outside the JavaScript shell call

Category:
PowerShell and Windows command errors

Keywords:
exec wrapper, JavaScript, PowerShell, ReferenceError, ErrorActionPreference

Symptoms:
The orchestration call failed with `ReferenceError` before any repository command started.

Root cause:
A PowerShell assignment was placed in the JavaScript tool source instead of inside the `exec_command` `cmd` string.

Fix:
Keep JavaScript orchestration statements inside the tool wrapper and put PowerShell statements only in the command argument sent to `exec_command`.

Avoid:
Do not paste shell setup lines above the JavaScript tool call; the wrapper evaluates them as JavaScript.

Affected tools or modules:
functions.exec, exec_command, PowerShell

Related files:
None

Last updated:
2026-11-10

## PS008 - Policy-blocked cleanup command for generated staging output

Category:
PowerShell and Windows command errors

Keywords:
Remove-Item, blocked by policy, staging cleanup, generated artifact

Symptoms:
A command that combined `Remove-Item` with follow-up verification was rejected before PowerShell executed it.

Context:
Removing the explicitly generated collection staging artifact after validating its contents.

Root cause:
The execution policy blocked the destructive shell command even though the target was a single known project file.

Fix:
Use the repository patch mechanism to delete a generated artifact, then verify with a separate read-only existence check.

Avoid:
Do not retry a policy-blocked deletion by broadening the path or composing more shell operations. Keep the target exact and use a recoverable, repository-aware edit path.

Affected tools or modules:
PowerShell, exec_command, apply_patch

Related files:
data/agent-staging/

Last updated:
2026-11-10

## PS006 - Empty pipeline after inline foreach diagnostics

Category:
PowerShell and Windows command errors

Keywords:
PowerShell, foreach, pipeline, parser

Symptoms:
A read-only route smoke command failed with `An empty pipe element is not allowed`.

Root cause:
An inline `foreach` block was piped directly after a nested command expression and PowerShell parsed the closing braces as an empty pipeline element.

Fix:
Accumulate objects in an array inside the loop, then pipe the completed array to `Format-Table` in a separate statement.

Avoid:
Keep multi-step PowerShell diagnostics explicit when a loop contains nested expressions or conditional assignments.

Affected tools or modules:
PowerShell, exec_command

Related files:
None

Last updated:
2026-11-10

## PS007 - Typo in absolute worktree path during patching

Category:
PowerShell and Windows command errors

Keywords:
absolute path, apply_patch, worktree

Symptoms:
An exact patch failed before changing a file because one directory name in the absolute path was misspelled.

Root cause:
The long Windows worktree path was retyped instead of reused from the task context.

Fix:
Reuse the canonical workspace path and verify the target with `rg --files` before applying a multi-file patch.

Avoid:
Do not abbreviate or reconstruct an absolute worktree path in a patch target.

Affected tools or modules:
apply_patch, Windows filesystem

Related files:
None

Last updated:
2026-11-10

## PS005 - Unix line-number utility unavailable in PowerShell

Category:
PowerShell and Windows command errors

Keywords:
PowerShell, nl, line numbers, source inspection

Symptoms:
A source-inspection command failed because `nl` was not installed or recognized.

Context:
Inspecting uncovered coverage lines in a Windows worktree.

Root cause:
The command used a Unix utility instead of a PowerShell-native line-numbering loop.

Fix:
Use `$line = 0; Get-Content path | ForEach-Object { $line++; "${line}: $_" }`.

Avoid:
Use PowerShell-native inspection when the shell is PowerShell; do not assume Unix helpers are available.

Affected tools or modules:
PowerShell, source inspection

Related files:
None

Last updated:
2026-11-10

## PS004 - Incorrect worktree path in a verification command

Category:
PowerShell and Windows command errors

Keywords:
workdir, repository path, CreateProcess, Windows path

Symptoms:
A read-only command failed before execution because the requested working directory did not exist.

Context:
Running a final documentation inspection against the active worktree.

Root cause:
The worktree path was typed with a missing path segment.

Fix:
Reuse the canonical workspace path from the task context and verify it before issuing the command.

Avoid:
Do not reconstruct a long Windows worktree path from memory during a multi-step verification pass.

Affected tools or modules:
PowerShell, exec_command

Related files:
None

Last updated:
2026-11-10

## PS003 - Patch context mismatch after a long documentation read

Category:
PowerShell and Windows command errors

Keywords:
apply_patch, context mismatch, documentation edit

Symptoms:
An otherwise valid multi-file patch was rejected because one expected documentation line did not exactly match the current file.

Context:
Updating Agent error memory and the test inventory in one patch after reading a truncated tail.

Root cause:
The patch used a paraphrased line instead of the exact source text.

Fix:
Read the exact local context, split unrelated edits into smaller patches, and apply against the verified text.

Avoid:
Do not infer a documentation line from a summary or truncated output when using an exact-context patch.

Affected tools or modules:
apply_patch, Agent documentation

Related files:
Agent/error-memory/errors/runtime-qa-errors.md

Last updated:
2026-11-10
