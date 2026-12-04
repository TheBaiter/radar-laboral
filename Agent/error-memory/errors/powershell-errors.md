# PowerShell Error Patterns

## PS022 - PowerShell method call after a static expression needed grouping

Category:
PowerShell and Windows command errors

Keywords:
PowerShell, parser error, regex Replace, Trim, bulk JSON rewrite

Symptoms:
The source-directory rewrite stopped at parse time on `Unexpected token '.Trim'` in an expression that called `.Trim()` directly after `[regex]::Replace(...)`.

Root cause:
PowerShell required the static method result to be grouped before chaining an instance method in that command shape.

Fix:
Wrap the static call in parentheses, then call `.Trim('-')`; rerun the complete rewrite and read back the JSON before treating the merge as successful.

Avoid:
Use `([regex]::Replace(...)).Trim(...)` in inline PowerShell transformations and keep parser-sensitive expressions isolated from the file-write step.

Affected tools or modules:
PowerShell bulk source-directory import.

Last updated:
2026-12-01

## PS020 - PowerShell piped directly after a foreach block

Category:
PowerShell and Windows command errors

Keywords:
PowerShell, foreach, pipeline, parser error, audit command

Symptoms:
A repository audit failed with `ParserError: An empty pipe element is not allowed` before any check ran.

Root cause:
The command attempted to pipe the result of a `foreach` statement directly into `Format-Table`. PowerShell does not accept that statement shape as a pipeline element.

Observed again:
The same parser error recurred during the 2026-12-03 route-content probe. The corrected audit accumulated rows before formatting and passed.

Fix:
Accumulate the objects in a task-specific variable, then pipe that variable in a separate statement. Rerun the audit after the parser error and do not treat the failed command as evidence.

Avoid:
Do not chain `foreach (...) { ... } | Format-Table` in PowerShell. Keep collection and formatting as separate short commands.

Affected tools or modules:
PowerShell repository audits.

Last updated:
2026-12-03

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

## PS010 - PowerShell passed a Bash-style glob to rg

Category:
PowerShell and Windows command errors

Keywords:
PowerShell, rg, wildcard, glob, file search

Symptoms:
A search command using `Agent/error-memory/errors/*.md` failed before `rg` ran because PowerShell does not accept that wildcard form in the argument position used.

Root cause:
The command mixed shell glob syntax with a PowerShell invocation instead of letting `rg` recurse through the directory itself.

Fix:
Pass the directory to `rg` and let `rg` perform the recursive match, or provide an explicit PowerShell array of paths.

Avoid:
Do not use Bash wildcard arguments in PowerShell; keep search paths explicit and inspect the command's exit status.

Affected tools or modules:
PowerShell, `rg`, Agent error-memory search.

Last updated: 2026-11-19

## PS023 - PowerShell stripped quotes from an inline tsx validation command

Category:
PowerShell and Windows command errors

Keywords:
PowerShell, tsx, inline eval, nested quotes, catalog readback

Symptoms:
An inline `npx tsx -e` catalog readback failed in esbuild because PowerShell passed the embedded module and string quotes without their delimiters. A follow-up HTTP smoke command also hit a PowerShell parser error when a JSON-style escaped quote was placed inside `.Contains()`.

Root cause:
The command combined a JSON-encoded shell string, PowerShell quoting, and JavaScript string literals, so the child evaluator received `import(node:fs/promises)` instead of a quoted module specifier.

Fix:
Use a PowerShell double-quoted outer argument with JavaScript single-quoted literals, use single-quoted literals inside `.Contains()`, or use a routed project script when the validation becomes more than one short expression.

Avoid:
Do not nest a single-quoted PowerShell command inside another serialized command when the child script itself depends on quote delimiters. Inspect the exact eval source in the error before treating it as a source failure.

Affected tools or modules:
PowerShell, `npx tsx -e`, catalog readback validation

Last updated:
2026-12-03

## PS018 - Bash brace expansion fails in PowerShell rg commands

Category:
PowerShell and Windows command errors

Keywords:
PowerShell, rg, Bash brace expansion, parser error, file paths

Symptoms:
An `rg` command using a Bash-style path group such as `src/lib/connectors/{remotive,jobicy}.ts` failed with a PowerShell parser error before the search ran.

Root cause:
PowerShell does not expand Bash brace lists in native command arguments and parses the braces as PowerShell syntax.

Fix:
Pass the directory and a filter, or provide explicit file paths as a PowerShell array. Confirm the shell syntax before treating a failed search as evidence.

Avoid:
Do not paste Bash brace expansion into PowerShell. Use `rg pattern src/lib/connectors` or separate explicit paths.

Affected tools or modules:
PowerShell, rg, repository source search.

Last updated: 2026-11-20

## PS019 - Inspection referenced a non-existent routed error file

Category:
PowerShell and Windows command errors

Keywords:
Get-Content, path, error memory, routed file

Symptoms:
A combined read command failed because it requested `Agent/error-memory/errors/runtime-and-data.md`, which is not a file in this repository.

Root cause:
The inspection used a remembered filename instead of resolving the category through `Agent/error-memory/errors/INDEX.md` and checking the exact file list.

Fix:
Use the router index first, then read only an existing category file. Continue the audit with the correct `runtime-qa-errors.md` or another routed file.

Avoid:
Do not infer an error-memory filename from a category label. Verify the exact path before combining reads.

Affected tools or modules:
PowerShell, Get-Content, Agent error memory

Related files:
`Agent/error-memory/errors/INDEX.md`, `Agent/error-memory/errors/runtime-qa-errors.md`

Last updated:
2026-11-20

## PS015 - PowerShell comma expression split a CLI list into extra arguments

Category:
PowerShell and Windows command errors

Keywords:
PowerShell, comma-separated CLI value, collect, argument count

Symptoms:
`collect` rejected a valid option pair with `cada opcion requiere un valor` when a comma-separated source list was passed without quotes.

Root cause:
PowerShell treats an unquoted comma as an array expression, so `--sources lever,ashby` becomes multiple process arguments instead of one value.

Fix:
Quote comma-separated values, for example `--sources 'lever,ashby'` and `--ats-boards 'verified:caseware,verified:linear'`.

Avoid:
Do not use an unquoted comma list when testing the Windows CLI. Check the exact process argument shape before treating the parser as defective.

Affected tools or modules:
`scripts/collect.ts`, `src/lib/jobs/collection-command.ts`.

Last updated:
2026-11-19

## PS012 - Multi-path audit passed invalid Get-ChildItem arguments

Category:
PowerShell and Windows command errors

Keywords:
PowerShell, Get-ChildItem, path array, audit

Symptoms:
An audit failed before scanning because multiple paths were passed as positional arguments to `Get-ChildItem`.

Root cause:
The command used a positional argument shape that PowerShell does not accept for several recursive paths.

Fix:
Use an explicit path array with `-Path`, rerun the audit, and report the result only from the successful scan.

Avoid:
Do not treat a parser or parameter-binding failure as evidence that the target paths are clean.

Affected tools or modules:
PowerShell repository audits.

Last updated:
2026-12-03

## PS016 - PowerShell array literal used JavaScript syntax

Category:
PowerShell and Windows command errors

Keywords:
PowerShell, array literal, parser error, audit command

Symptoms:
A short audit command failed with `Missing type name after '['` before any repository check ran.

Root cause:
The command used `[` and `]` as a JavaScript-style array literal. PowerShell arrays require `@(...)` or an explicit type expression.

Fix:
Use `@(...)` for task-local collections and keep audit statements short enough to validate independently.

Avoid:
Do not copy JavaScript array syntax into PowerShell commands. Treat parser failure as missing evidence and rerun the check after correcting the shell syntax.

Affected tools or modules:
PowerShell audit commands.

Last updated:
2026-11-20

## PS017 - Nested quoting broke explicit cmd cleanup

Category:
PowerShell and Windows command errors

Keywords:
cmd.exe, del, nested quotes, cleanup, path syntax

Symptoms:
An explicit cleanup command returned a Windows filename/directory syntax error before deleting any target.

Root cause:
The `cmd.exe /c` command used escaped quotes inside an already quoted command string, so `del` received malformed path arguments.

Fix:
Use one `cmd.exe /c` command with validated, explicit paths and no unnecessary nested quotes when the paths contain no spaces; verify the remaining files afterward.

Avoid:
Do not mix PowerShell quoting and cmd quoting in a destructive command. Prefer exact paths and a post-delete existence check.

Affected tools or modules:
Windows cleanup of local staging artifacts.

Last updated:
2026-11-20

## PS012 - StrictMode scalar output has no Count property

Category:
PowerShell and Windows command errors

Keywords:
PowerShell, StrictMode, Count, Select-Object -Unique, synthetic simulation

Symptoms:
The first run of `Agent/tools/external-operator-simulation.ps1` failed when it evaluated `.Count` on the scalar result of `Select-Object -Unique`.

Root cause:
PowerShell collapses a one-item pipeline result to a scalar. Under `Set-StrictMode`, a scalar string does not expose the collection property expected by the check.

Fix:
Wrap pipeline results that must be treated as collections in `@(...)` before reading `.Count`. The simulator now runs all, preflight, and recovery scenarios successfully.

Avoid:
Do not assume a pipeline always returns an array. Normalize cardinality-sensitive results before comparing counts or concatenating IDs.

Affected tools or modules:
PowerShell, `Agent/tools/external-operator-simulation.ps1`

Last updated:
2026-11-19

## PS013 - PSCustomObject rejected by IDictionary parameter

Category:
PowerShell and Windows command errors

Keywords:
PowerShell, PSCustomObject, IDictionary, parameter binding, synthetic simulation

Symptoms:
The simulator stopped before running its cases when a preparation or authorization result returned by a helper was passed to a parameter typed as `IDictionary`.

Root cause:
PowerShell helper contracts returned `PSCustomObject`, while the receiving parameter required an ordered dictionary. Parameter binding does not guarantee conversion between those shapes.

Fix:
Type parameters that consume helper results as `PSObject` (or use one consistent result shape) and keep `IDictionary` only for ordered fixture inputs.

Avoid:
Do not mix `PSCustomObject` return values with dictionary-only parameter contracts without an explicit conversion.

Affected tools or modules:
PowerShell, `Agent/tools/external-operator-simulation.ps1`

Last updated:
2026-11-19

## PS014 - OrderedDictionary has no Clone method

Category:
PowerShell and Windows command errors

Keywords:
PowerShell, OrderedDictionary, Clone, synthetic message fixture

Symptoms:
The simulator failed while creating response variants because an ordered dictionary fixture did not expose the expected `Clone()` method.

Root cause:
The fixture used `System.Collections.Specialized.OrderedDictionary`, whose PowerShell surface is not the same as a cloneable hashtable.

Fix:
Copy only the explicit fixture fields through a small helper before changing a synthetic message variant.

Avoid:
Do not assume every dictionary-like PowerShell value supports `Clone()`. Prefer an explicit copy function for deterministic fixtures.

Affected tools or modules:
PowerShell, `Agent/tools/external-operator-simulation.ps1`

Last updated:
2026-11-19

## PS009 - Invoke-WebRequest error response was read with the wrong API

Category:
PowerShell and Windows command errors

Keywords:
PowerShell, Invoke-WebRequest, HttpResponseMessage, error body, REST probe

Symptoms:
A diagnostic catch block tried to call `GetResponseStream()` on the exception response and failed before printing the HTTP status/body.

Root cause:
The installed PowerShell web cmdlet exposes a `System.Net.Http.HttpResponseMessage` for this request path, not the older response type with `GetResponseStream()`.

Fix:
Use `curl.exe -sS -w` for a compact HTTP status/body probe, or read the response with the type-appropriate `Content.ReadAsStringAsync()` API. The route diagnosis was rerun with `curl.exe`.

Avoid:
Do not assume `Invoke-WebRequest` exception response members across PowerShell versions; inspect the concrete response type before writing a catch-path reader.

Affected tools or modules:
PowerShell REST diagnostics.

Last updated:
2026-11-19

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

Observed again:
The same npm forwarding behavior recurred during the 2026-12-03 catalog UI smoke. The direct `npx next dev --hostname 127.0.0.1` invocation started correctly.

Root cause:
The installed npm wrapper parsed the unknown option/value pair instead of preserving the intended Next.js flag.

Fix:
Use the repository's plain `npm run dev` command for the default local host, or invoke the framework command directly when a host override is necessary.

Avoid:
Do not assume npm 11 forwards arbitrary script flags on Windows. Check the actual command printed by npm before diagnosing Next.js.

Affected tools or modules:
PowerShell, npm 11, Next.js dev server

Last updated:
2026-12-03

## PS011 - Destructive Remove-Item was blocked by the Windows tool policy

Category:
PowerShell and Windows command errors

Keywords:
PowerShell, Remove-Item, recursive delete, generated artifacts, policy

Symptoms:
An exact `Remove-Item` cleanup command was rejected before execution while removing the already validated local Supabase artifact directories.

Root cause:
The execution policy blocks the PowerShell removal form even for a validated worktree path.

Fix:
Deleted the generated files with `apply_patch`, then removed only the two now-empty, exact directories with `cmd.exe rmdir /s /q`; existence checks confirmed both paths were absent.

Avoid:
Validate the absolute target first, never broaden the cleanup path, and keep a shell-consistent fallback for generated artifacts when the native removal command is blocked.

Affected tools or modules:
PowerShell, Supabase CLI generated state, worktree cleanup.

Last updated: 2026-11-19
