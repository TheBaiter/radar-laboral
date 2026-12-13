# Node And npm Error Patterns

## NPM009 - Windows CLI concurrency and forwarding (TC-CLI-PARALLEL)

Windows rename could replace a legacy lock file before detecting contention. Inspect lock type before publication, refuse links and files, confirm a dead PID before removing its unique marker, and read the disk snapshot under lock. Wait for pending writers in tests instead of assuming a startup delay. A PowerShell npm function also consumed the unquoted separator despite passing direct Node tests. Use npm run --silent radar "--" list with flags and verify the actual shell command. The same failure regenerated source pages during a check. Use npm run sources:index "--" --check and verify operation=check, not only exit code.

## NPM008 - Windows npm forwarding broke collector flag parsing

Category:
Windows script argument forwarding

Keywords:
npm 11, npx, tsx, collect flags, work mode enum

Symptoms:
Calling `npx tsx scripts/collect.ts --output ...` produced a duplicate/unknown-option parse error; calling the npm script with lowercase work modes reached Zod with invalid values.

Root cause:
The Windows npm wrapper rewrites script flags into positional arguments/environment values, and Radar's search contract uses the exact localized work-mode enum values.

Fix:
Use the repository `collect` script with task-scoped `RADAR_COLLECT_*` environment variables when a multi-flag run is needed, and pass the exact enum values `Remoto`/`Híbrido` when filters are supported. The broad runtime sources currently reject those filters and must report `filter_not_supported` rather than silently narrowing results.

Avoid:
Do not infer that direct `npx` flag forwarding matches the parser contract, and do not translate localized enum values to English without checking the schema.

Affected tools or modules:
`scripts/collect.ts`, `src/lib/jobs/collection-command.ts`, `src/lib/jobs/search-contract.ts`, npm 11 on Windows

Last updated:
2026-12-03

## NPM006 - `tsx -e` did not allow top-level await

Category:
Inline Node and tsx validation errors

Keywords:
tsx, eval, top-level await, CommonJS, catalog readback

Symptoms:
An inline `npx tsx -e` catalog check failed before reading data with `Top-level await is currently not supported with the \"cjs\" output format`.

Root cause:
The eval entry point compiled the inline module as CommonJS, so a top-level asynchronous read was not valid even though the repository itself uses ESM modules.

Fix:
Wrap asynchronous eval logic in `void (async () => { ... })()` or use a routed script, then inspect the process exit code and JSON readback.

Avoid:
Do not assume `tsx -e` inherits the package's ESM top-level-await behavior. Keep one-off checks synchronous or wrap them explicitly.

Affected tools or modules:
`npx tsx -e`, `src/lib/jobs/local-store.ts`, `src/lib/jobs/query.ts`

Last updated:
2026-12-03

## NPM007 - npm scripts unavailable before dependency bootstrap

Category:
Node and npm errors

Keywords:
npm ci, node_modules, Vitest, TypeScript, ESLint

Symptoms:
The repository quality commands could not start because local executables were not installed in the worktree.

Root cause:
The worktree had no usable `node_modules` installation after checkout.

Fix:
Run `npm ci` from the repository root, then rerun the command that first exposed the missing dependency.

Avoid:
Do not interpret a missing local executable as a source failure; bootstrap the locked dependency tree before diagnosing code.

Affected tools or modules:
npm, Vitest, TypeScript, ESLint

Related files:
package-lock.json, test_case.md

Last updated:
2026-11-18

## NPM008 - npm-forwarded list values were mistaken for a query

Category:
Node and npm errors

Keywords:
npm 11, collect, npm_config, sources, methods, positional arguments

Symptoms:
When npm forwarded list flags as `npm_config_* = true`, the first positional source value was also inferred as the search query.

Root cause:
The compatibility parser used a query/limit fallback for every forwarded invocation instead of only when npm had forwarded the corresponding query or limit flag.

Fix:
Track whether query and limit were actually configured, reconstruct all forwarded flags in their declared order, and test list-only, query/limit, and invalid combinations.

Avoid:
Do not infer a legacy positional query from arbitrary values when npm has forwarded a different named flag. Preserve the named flag order and validate the reconstructed contract before provider calls.

Affected tools or modules:
npm 11, `src/lib/jobs/collection-command.ts`

Related files:
`src/lib/jobs/collection-command.test.ts`, `Agent/core/env-scripts-quality.md`

Last updated:
2026-11-18

## NPM001 - Vitest peer dependency mismatch

Category:
Node and npm errors

Keywords:
npm install, vitest, peer dependency, types node

Symptoms:
Installing current Vitest tooling rejected the scaffold dependency tree.

Context:
Adding test tooling to the Next.js scaffold.

Root cause:
The scaffold used an older `@types/node` range than the active Vitest release accepted.

Fix:
Review peer requirements and update `@types/node` before repeating the install; run typecheck immediately afterward.

Avoid:
Do not add current tooling without checking peer ranges against the active Node and framework versions.

Affected tools or modules:
npm, Vitest, TypeScript

Related files:
package.json, package-lock.json

Last updated:
2026-11-09

## NPM003 - Concurrent Vitest suites contaminated local persistence tests

Category:
Node and npm errors

Keywords:
Vitest, coverage, local store, concurrency, npm flags

Symptoms:
Running unit and coverage suites concurrently produced inconsistent local-store and selection failures; npm also reported Vitest flags as unknown npm options when they were appended to `npm test`.

Root cause:
The tests share local persistence state, and npm did not forward the flags in the attempted invocation form.

Fix:
Run the suites sequentially with `npx vitest run --no-file-parallelism --maxWorkers=1` and invoke coverage separately with the same flags.

Avoid:
Do not run persistence suites concurrently or assume arbitrary Vitest flags were forwarded by npm; inspect the printed command and use `npx vitest` when needed.

Affected tools or modules:
Vitest, npm scripts, local catalog persistence tests.

Last updated:
2026-12-03

## NPM009 - npm 11 did not preserve collect flags on Windows

Category:
Node and npm errors

Keywords:
npm 11, collect, CLI flags, argument forwarding, Windows

Symptoms:
`npm run collect -- --sources ... --output ...` emitted npm option warnings and the collector received positional values instead of the intended named flags. The same wrapper behavior was reproduced on 2026-11-19 with `npm run selections:list -- --selection-state selected --limit 2 --json`: it returned exit 2, an invalid-input envelope, and an additional npm error envelope instead of one clean CLI JSON line.

Root cause:
The installed npm 11 Windows wrapper parsed the script arguments instead of forwarding the flag/value pairs intact.

Fix:
Use the direct local binary (`npx tsx scripts/collect.ts ...` or `npx tsx scripts/offer-cli.ts ...`) for this environment after confirming the package script itself remains covered by automated tests. Inspect the actual exit code and stdout before accepting the run as evidence. The direct offer CLI invocation returned one JSON line and the honest exit 6 (`PERSISTENCE_UNAVAILABLE`) when Supabase was not configured.

Avoid:
Do not infer a connector or collector defect from a wrapper invocation until the actual arguments received by the script and the output file are verified.

Affected tools or modules:
npm 11, PowerShell, `scripts/collect.ts`, `scripts/offer-cli.ts`

Related files:
package.json, Agent/core/env-scripts-quality.md, test_case.md

Last updated:
2026-11-19

## NPM010 - Parallel quality commands caused a transient Vitest timeout

Category:
Node and npm error patterns

Keywords:
Vitest, test timeout, parallel npm commands, CPU contention, Windows

Symptoms:
Running lint, typecheck, and the unit suite concurrently caused one existing `TC-051` test to exceed Vitest's 5-second timeout; the same suite passed when rerun alone.

Root cause:
Multiple Node worker pools and ESLint competed for local process/CPU resources. The failure was orchestration contention, not a source assertion failure.

Fix:
Rerun the failed suite serially from a clean command boundary. The isolated `npm test` and `npm run test:coverage` runs passed.

Avoid:
Do not treat a timeout under parallel quality-command load as a code regression until the failed command passes in isolation. Keep CPU-sensitive test and build gates serial when recording final evidence.

Affected tools or modules:
npm, Vitest, ESLint, PowerShell

Related files:
`test_case.md`, `Agent/core/env-scripts-quality.md`

Last updated:
2026-11-19

## NPM011 - Parallel suites shared the file-backed test catalog

Category:
Node and npm error patterns

Keywords:
Vitest, coverage, parallel, local-store, file-backed catalog, race

Symptoms:
Running `npm test` and `npm run test:coverage` at the same time caused unrelated local persistence tests to observe each other's temporary catalog state. One run reported a stale selection conflict and the other reported a missing offer.

Root cause:
Both Vitest processes used the same process-wide file-backed test fixture while mutating and resetting it concurrently. The product lock protects runtime writers, but it does not isolate two independent test processes that intentionally replace the same test file.

Fix:
Reran `npm test` and `npm run test:coverage` sequentially from clean command boundaries; both passed with 216 tests and coverage at 100%.

Avoid:
Do not parallelize test and coverage suites for this repository. Keep quality commands that write `.next`, `coverage`, or `data/local` serial when recording evidence.

Affected tools or modules:
Vitest, `src/lib/jobs/local-store.ts`, offer repository tests

Related files:
`Agent/core/env-scripts-quality.md`, `test_case.md`

Last updated:
2026-11-20

## NPM006 - tsx child spawn returned UNKNOWN after local browser/server churn

Category:
Node and npm errors

Keywords:
tsx, spawn UNKNOWN, validate:conventions, Windows, dev server, process pressure

Symptoms:
`npm run validate:conventions` printed a `node:internal/child_process` `spawn UNKNOWN` error after the local Next dev server and browser verification had been started and stopped. The npm wrapper still reported exit code 0, so the output was not treated as a pass.

Root cause:
The Windows process environment was under transient child-process pressure; the script had not yet been rerun from a clean server-free state.

Fix:
Stop the dev server and browser session, remove generated local Supabase temp artifacts, then rerun the command and inspect both output and exit code.

Avoid:
Do not trust an npm exit code when `tsx` prints a child-process exception. Repeat from a clean process state and record the first failing boundary.

Affected tools or modules:
Node 24, npm 11, tsx, validate:conventions

Last updated:
2026-11-10

## NPM004 - ESM named import from @next/env fails in standalone scripts

Category:
Node and npm errors

Keywords:
tsx, ESM, @next/env, loadEnvConfig, named export

Symptoms:
A standalone `tsx` script fails before its work starts with a missing named export from `@next/env`.

Root cause:
The package exposes the CommonJS-compatible loader through its default interop object in this ESM project.

Fix:
Use the default import and call `nextEnv.loadEnvConfig(process.cwd())` in standalone scripts and server-only modules.

Avoid:
Do not assume CommonJS named-export interop is stable across the Next.js and tsx versions in the repository.

Affected tools or modules:
Next.js 16, tsx, @next/env

Related files:
src/lib/supabase/admin.ts, src/lib/jobs/repository.ts, scripts/collect.ts, scripts/scrape-jobposting.ts

Last updated:
2026-11-10

## NPM005 - PowerShell npm wrapper hid a failing verification exit code

Category:
Node and npm errors

Keywords:
npm run, PowerShell, exit code, tsx, verification script

Symptoms:
`npm run verify:supabase` printed the structured failure event but the PowerShell invocation reported exit code 0 when the local Supabase configuration was absent.

Root cause:
The Windows PowerShell npm shim did not expose the child `tsx` exit status reliably in this session, even though the same script returned non-zero through `cmd.exe /d /c` or direct Node execution.

Fix:
Keep the script's explicit failure path and verify the exit status through `cmd.exe /d /c "npm run verify:supabase"` when validating Windows npm failure semantics. Preserve the structured failure event so the missing environment is still visible.

Avoid:
Do not treat a structured error log alone as a passing verification. Check the process exit code with a shell that propagates it and record environment-dependent checks as pending.

Affected tools or modules:
npm 11, PowerShell, tsx, `scripts/verify-supabase.ts`

Related files:
package.json, Agent/core/env-scripts-quality.md, test_case.md

Last updated:
2026-11-10

## NPM003 - Development audit fix requires a breaking downgrade

Category:
Node and npm errors

Keywords:
npm audit, minimatch, eslint-config-next, breaking change, dev dependency

Symptoms:
The full dependency audit reports moderate advisories in the development lint chain, while the production-only audit is clean.

Context:
Running dependency audit after adding Husky and Vitest coverage tooling to a Next.js 16 project.

Root cause:
The available automatic fix would downgrade `eslint-config-next` to 15.x instead of preserving the Next.js 16 compatibility baseline.

Fix:
Keep the current dependency graph, document the dev-only advisory, and plan a coordinated framework/tooling upgrade before applying a force fix.

Avoid:
Do not run `npm audit fix --force` as a routine cleanup when it changes the framework major version.

Affected tools or modules:
npm audit, eslint-config-next, minimatch, Next.js

Related files:
package.json, package-lock.json, Agent/core/env-scripts-quality.md

Last updated:
2026-11-09

## NPM002 - Husky option treated as hook directory

Category:
Node and npm errors

Keywords:
husky, npx, help, hook path, generated directory

Symptoms:
Running `npx husky --help` created a generated hook tree under a directory named `--help`.

Context:
Inspecting Husky v9 from a repository that uses the `prepare` script.

Root cause:
Husky v9 interprets an unrecognized argument as a custom hook directory instead of exposing a help command.

Fix:
Inspect the installed package source or use the repository `prepare` script. Remove only the generated directory after verifying its exact workspace path.

Avoid:
Do not pass `--help` to Husky v9 as a discovery command.

Affected tools or modules:
npx, Husky 9

Related files:
package.json, .husky/pre-commit, .husky/pre-push

Last updated:
2026-11-09
