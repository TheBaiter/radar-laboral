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

## PS007 - `$host` cannot be used as a loop variable

Category:
PowerShell and Windows command errors

Keywords:
PowerShell, automatic variable, host, loop variable

Symptoms:
A loop assigning a board value to `$host` failed with `Cannot overwrite variable Host because it is read-only or constant`.

Root cause:
PowerShell variable names are case-insensitive and `$Host` is a built-in read-only automatic variable.

Fix:
Use a task-specific name such as `$leverHost` or `$boardName`.

Avoid:
Do not reuse automatic variable names for temporary values, even when the spelling or casing appears different.

Affected tools or modules:
PowerShell, web request validation loops

Last updated:
2026-11-19

## PS008 - Nested array expressions obscured a REST count assertion

Category:
PowerShell and Windows command errors

Keywords:
PowerShell, Invoke-RestMethod, nested arrays, count assertion, parser error

Symptoms:
A long one-line REST verification command failed with a parser error while combining `@(...)` expressions and `.Length`, and an earlier wrapper treated a nested response array as one row.

Root cause:
PowerShell array enumeration and expression grouping are easy to misread in a dense inline command; `Invoke-RestMethod` can return an array that becomes nested when wrapped again.

Fix:
Assign the REST response first, flatten it through the pipeline into a named array, and calculate distinct values in separate statements. Recheck both the parser exit code and the semantic counts.

Avoid:
Do not trust a single long expression or a `.Count` value from a doubly wrapped REST response as deduplication evidence.

Affected tools or modules:
PowerShell, `Invoke-RestMethod`, Supabase REST verification

Last updated:
2026-11-19

## PS005 - Inline Node regex escaping failed through the PowerShell wrapper

Category:
PowerShell and Node command errors

Keywords:
PowerShell, node -e, regex, escaping, validation command

Symptoms:
An inline Node validation command failed before execution with `SyntaxError: Invalid regular expression flags`.

Root cause:
Backslashes for a JavaScript regular expression were escaped once for the PowerShell/tool string and then interpreted again by Node.

Fix:
Replace the unnecessary regex with explicit string checks for the one-off validation, then rerun the command and inspect its exit status.

Avoid:
Do not embed multiline or regex-heavy JavaScript in a quoted `node -e` command. Use a project script or a simpler expression when the check is temporary.

Affected tools or modules:
PowerShell, Node.js, Chrome/Next validation commands

Last updated:
2026-11-11

## PS006 - npm 11 dropped scrape CLI flag names

Category:
PowerShell and Windows command errors

Keywords:
npm 11, scrape:jobposting, --url, --output, argument forwarding

Symptoms:
`npm run scrape:jobposting -- --url URL --output FILE` reached the script as two positional values, so the script rejected the invocation and no staging file was created.

Root cause:
The installed npm wrapper parsed the flag/value pairs as npm options instead of preserving the script's four expected arguments.

Fix:
The manual scraper now accepts both the documented `--url/--output` form and the two positional values produced by this npm wrapper. The corrected real Ashby probe generated and inspected the staging batch.

Avoid:
When validating an npm CLI on Windows, inspect the command printed under the script header and assert that the output file exists before reading it.

Affected tools or modules:
PowerShell, npm 11, `scripts/scrape-jobposting.ts`

Last updated:
2026-11-11

## PS003 - Bash brace expansion is not PowerShell file expansion

Category:
PowerShell and Windows command errors

Keywords:
PowerShell, Bash, brace expansion, rg, file list, quoting

Symptoms:
A search command using `Agent/error-memory/errors/{file-a,file-b}.md` failed with a PowerShell parser error before the search ran.

Root cause:
PowerShell does not expand Bash brace lists in command arguments.

Fix:
Pass explicit file paths or a PowerShell array, and use PowerShell-compatible quoting for the regular expression.

Avoid:
Do not paste Bash brace expansion into PowerShell. Confirm the shell syntax before treating a failed search as evidence.

Affected tools or modules:
PowerShell, rg, Agent error-memory search

Last updated:
2026-11-10

## PS004 - npm 11 forwards dev-server flags as a Next project path

Category:
PowerShell and Windows command errors

Keywords:
npm 11, next dev, hostname, forwarding, project directory

Symptoms:
`npm run dev -- --hostname 127.0.0.1` was received by Next as `next dev 127.0.0.1`, which failed with an invalid project directory.

Root cause:
The installed npm wrapper parsed the unknown option/value pair instead of preserving the intended Next.js flag.

Fix:
Use the repository's plain `npm run dev` command for the default local host, or invoke the framework command directly when a host override is necessary.

Avoid:
Do not assume npm 11 forwards arbitrary script flags on Windows. Check the actual command printed by npm before diagnosing Next.js.

Affected tools or modules:
PowerShell, npm 11, Next.js dev server

Last updated:
2026-11-10
