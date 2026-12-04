# Agent Delegation Error Patterns

## AG029 - One-off search had no repeatable freshness/highlight contract

Category:
External operator workflow and catalog triage

Keywords:
recurrent search, freshness, highlights, new observations, run comparison

Symptoms:
The search could import or filter offers without a clear next-run comparison or a visible, objective top slice, making the result feel stale or poorly filtered.

Root cause:
The workflow described broad discovery and app-first delivery but did not explicitly require reading the previous catalog, comparing fresh observations, and exposing a deterministic dashboard triage view.

Fix:
Require every repeatable run to start from the prior catalog, execute the registered source/geography matrix, import and read back the new batch, report deltas, and use `getTechnicalHighlights` for the dashboard's public-signal ordering.

Avoid:
Call a run recurrent only when it can be re-executed through the delegated tool/import boundary. Keep personal fit outside Radar, do not schedule Radar implicitly, and never describe the deterministic top slice as a CV match score.

Affected modules or artifacts:
`Agent/core/external-job-search-coverage.md`, `src/lib/jobs/query.ts`, `src/components/radar-dashboard.tsx`

Last updated:
2026-12-03

## AG028 - Tool and format fallback rules were implicit

Category:
External operator tooling and delivery-format errors

Keywords:
authorized tools, installed skills, export format, PDF, fallback, app-first, manual reconstruction

Symptoms:
The project had an app-first delivery rule but did not explicitly state that discovery, profile reading, import, verification, and requested exports must use the authorized applications, installed skills, and repository scripts. It also did not define what to do when a requested exporter or the app is unavailable.

Root cause:
The delivery contract described the preferred destination but not the mandatory tool-selection gate or the fallback decision. That left room for an agent to improvise a chat list or an unverified file instead of checking the permitted tool path.

Fix:
Use the tool-first contract in `Agent/core/agent-tool-boundary.md`: verify the available app/skill/script path, keep Radar as the source of truth, use a matching exporter only after an explicit format request, and report a genuine blocker before proposing any fallback.

Avoid:
Do not hand-reconstruct offer records, claim a tool is unavailable without checking it, invent a PDF or spreadsheet when no format was requested, or silently downgrade app delivery to chat. If an export is needed, preserve provenance and validation evidence.

Affected modules or artifacts:
`AGENTS.md`, `Agent/core/agent-tool-boundary.md`, `Agent/error-memory/errors/INDEX.md`, requested export workflow

Last updated:
2026-12-03

## AG027 - A narrow shortlist was reported as broad market coverage

Category:
External job-search coverage errors

Keywords:
27 offers, shortlist, coverage matrix, pagination, Latin America, source families, incomplete search

Symptoms:
The operator presented 27 validated offers as if they represented the available Latin American market, even though only a narrow exact-stack and direct-ATS slice had been reviewed.

Root cause:
The search stopped after a small set of attractive results. It did not complete the country, role-family, source-family, synonym, pagination, duplicate, stale, and blocked-source inventory required for a broad search.

Fix:
Read `Agent/core/external-job-search-coverage.md`, build the search matrix before ranking, query all selected registered sources, preserve raw batch counts, separate duplicates and eligibility exclusions, import the versioned batches, and report fresh, persisted, technical-match, and remaining-gap counts independently.

Avoid:
Never use a recommendation count as a market count. Do not say `all`, `complete`, or equivalent until the coverage matrix and pagination checks are complete. If only a shortlist was inspected, label it a shortlist and continue or disclose the missing rows.

Affected modules or artifacts:
`Agent/core/external-job-search-coverage.md`, `Agent/data/job-source-catalog.json`, `scripts/collect.ts`, `data/local/catalog.json`, `test_case.md`

Last updated:
2026-12-03

## AG026 - Search results were duplicated in chat after app delivery

Category:
External operator delivery-channel errors

Keywords:
app-first, chat output, PDF, catalog UI, delivery receipt, job results

Symptoms:
The operator successfully updated the Radar catalog but still presented the offer results as a chat list, making the conversation appear to be the primary product surface.

Root cause:
The run had no final delivery-channel gate separating execution evidence from the user-facing catalog. The operator treated a useful summary as permission to duplicate the result set in chat even though the user had requested the application as the delivery surface.

Fix:
Use Radar Laboral as the default delivery channel. After import and readback, point the user to the relevant app view and report only completion, bounded counts, source coverage, and gaps. Produce a PDF only when the user explicitly requests one.

Avoid:
Never paste the offer list into chat by default. Never call a PDF or a chat response the catalog. If the app view is not verified, keep the run `PARTIAL` or `BLOCKED` instead of presenting an unpersisted result.

Affected modules or artifacts:
`Agent/core/agent-tool-boundary.md`, `Agent/core/external-job-search-coverage.md`, `data/local/catalog.json`, Radar catalog routes

Last updated:
2026-12-03

## AG025 - Local filter was presented as a completed fresh search

Category:
External discovery and catalog-delivery sequencing errors

Keywords:
fresh search, local filter, CV profile, new offers, catalog import, false completion

Symptoms:
The operator changed the dashboard and explorer to show a technical projection of the existing local catalog, then described the result as if new public offers had already been discovered and reviewed.

Root cause:
The presentation layer was implemented before executing the required discovery -> delegated batch -> import -> readback sequence. The local filter was treated as the task outcome instead of as a later catalog view. The operator also failed to state that the local snapshot was from 2026-11-20.

Fix:
Run fresh permitted source queries through the delegated collection tool, retain each versioned batch, import the batches with the project importer, read `data/local/catalog.json` back, and report raw, unique, persisted, and technical-match counts separately. Keep the dashboard filter as a projection over the imported catalog, not as evidence of discovery.

Avoid:
Never call a catalog projection a fresh search. Before presenting completion, verify the catalog `updatedAt`, the discovery source count, the imported batch diagnostics, and the fresh-record count. If the source matrix or pagination is incomplete, label the run partial and disclose the gaps.

Affected modules or artifacts:
`src/lib/jobs/query.ts`, `src/components/radar-dashboard.tsx`, `scripts/collect.ts`, `scripts/agent-ingest.ts`, `data/local/catalog.json`, `test_case.md`

Last updated:
2026-12-03

## AG024 - Search results were delivered in chat instead of the catalog UI

Category:
External operator handoff and catalog delivery errors

Keywords:
job search, catalog UI, batch import, data/local/catalog.json, chat handoff, delivery contract

Symptoms:
The external operator produced a filtered job list in the conversation, but the Radar Laboral project did not show that result as the primary catalog view.

Root cause:
The handoff stopped after external discovery and chat reporting instead of completing the delegated batch, explicit Radar import, local readback, and rendered UI verification.

Fix:
Treat the task as incomplete until the versioned batch is imported, `data/local/catalog.json` is read back successfully, the technical filter is visible in `/`, and `/jobs?view=technical` can reopen the same catalog projection. Keep personal CV fit assessment outside Radar and expose only explicit technical and published-location criteria in the UI.

Avoid:
Never present chat output as the delivery artifact. The chat may summarize counts and validation; the project UI is the delivery surface. Do not store the CV, private profile, personal score, or application state in Radar.

Affected modules or artifacts:
`src/lib/jobs/query.ts`, `src/components/radar-dashboard.tsx`, `src/components/job-explorer.tsx`, `src/app/jobs/page.tsx`, `data/local/catalog.json`

Last updated:
2026-12-03

## AG023 - Directory evidence was allowed on sources but not image candidates

Category:
Schema compatibility errors

Keywords:
Zod, strict object, candidate source, directory evidence, image lead

Symptoms:
The source-registry import failed with an unrecognized `directoryEvidence` key on the existing Fiverr image candidate after directory provenance was attached to normalized duplicates.

Root cause:
The new optional evidence field was added to verified source entries but not to the candidate entry schema, even though normalized duplicates can belong to either collection.

Fix:
Allow the same strict `directoryEvidence` shape on both source and candidate entries, while keeping directory-only required metadata enforced for `user-provided-directory` candidates.

Avoid:
When adding provenance shared by multiple registry collections, update every owning schema and add one fixture for each collection before importing the real catalog.

Affected modules or artifacts:
`src/lib/jobs/source-registry.ts`, `Agent/data/job-source-catalog.json`

Last updated:
2026-12-01

## AG022 - Zod metadata schema referenced a later URL schema

Category:
TypeScript module initialization errors

Keywords:
source registry, Zod, publicSourceUrlSchema, directory evidence, initialization order

Symptoms:
The targeted source-registry test suite failed before running any test with `ReferenceError: Cannot access 'publicSourceUrlSchema' before initialization`.

Root cause:
The new directory evidence schema was declared before the exported URL schema it referenced.

Fix:
Move the dependent metadata schema below `publicSourceUrlSchema`, then rerun the module import and owning tests.

Avoid:
When adding schemas that depend on exported constants, keep declarations in dependency order and import the module immediately before continuing with data rewrites.

Affected modules or artifacts:
`src/lib/jobs/source-registry.ts`, `src/lib/jobs/source-registry.test.ts`

Last updated:
2026-12-01

## AG021 - PowerShell PSCustomObject rejected a new JSON property

Category:
Windows data-rewrite errors

Keywords:
PowerShell, PSCustomObject, Add-Member, ConvertTo-Json, candidate metadata

Symptoms:
A bulk metadata rewrite changed existing properties but emitted repeated `property cannot be found` errors when assigning a new `eligibilityStatus` property to parsed JSON objects.

Root cause:
PowerShell's parsed `PSCustomObject` does not permit direct assignment of a property that was absent from the original JSON object.

Fix:
Use `Add-Member -MemberType NoteProperty` for missing fields, then parse the rewritten JSON and assert the new property count and values.

Avoid:
Do not assume a parsed JSON object accepts new properties by assignment. Check property existence, add missing fields explicitly, and keep the readback assertion in the same command.

Affected modules or artifacts:
`Agent/data/job-source-catalog.json`

Last updated:
2026-12-01

## AG020 - Large JSON lead patch omitted required object keys

Category:
Source-memory data editing errors

Keywords:
JSON, candidate sources, missing id, image transcription, parser validation

Symptoms:
An image-derived candidate-source patch inserted three objects without the required `id` property, so JSON parsing and the source-registry test failed before the data could be loaded.

Root cause:
The large hand-authored patch was not parser-checked immediately after each chunk.

Fix:
Restore the missing keys, parse the JSON, run the source-registry tests, and add duplicate/metadata audits before staging.

Avoid:
Do not treat a large manual JSON patch as valid from visual inspection alone. Apply in bounded chunks and run `ConvertFrom-Json` or the owning schema test after every chunk.

Affected modules or artifacts:
`Agent/data/job-source-catalog.json`, `src/lib/jobs/source-registry.ts`, `src/lib/jobs/source-registry.test.ts`

Last updated:
2026-11-30

## AG018 - External operator was mistaken for an embedded product dependency

Category:
Agent responsibility and scope errors

Keywords:
OpenAI SDK, LLM, embedded agent, external operator, ChatGPT, Codex, scope correction

Symptoms:
Product discussion risks turning ChatGPT/Codex into an application dependency even though the user only wants the external agent to access the repository and authorized tools.

Root cause:
The orchestration role of the agent was not stated separately from the runtime responsibilities of Radar Laboral.

Fix:
Keep ChatGPT/Codex outside the application. The agent may invoke authorized project tools, but Radar must not include an OpenAI SDK, another model-provider SDK, a prompt pipeline, or an autonomous agent runtime. Radar accepts structured catalog data and displays it.

Avoid:
Do not add model dependencies or agent bridges to solve collection, formatting, or presentation. Delegate deterministic processing to a tool and keep the project dependency list model-free.

Affected modules or artifacts:
`AGENTS.md`, `README.md`, `Agent/core/agent-tool-boundary.md`, `package.json`

Last updated:
2026-11-30

## AG019 - Tool wrapper quotes prevented a Git commit command

Category:
Agent tool orchestration errors

Keywords:
functions.exec, JavaScript wrapper, quoting, Git commit, command dispatch

Symptoms:
A commit command was rejected by the JavaScript wrapper with a syntax error before `git` started.

Root cause:
The command was placed in a double-quoted JavaScript string while the commit message also contained unescaped double quotes.

Fix:
Use a single-quoted JavaScript command string when the shell command contains double quotes, or escape nested quotes. Verify the returned process result before treating the command as executed.

Avoid:
Do not mix unescaped shell quoting with the outer `functions.exec` JavaScript string. Keep wrapper payloads minimal.

Affected tools or modules:
`functions.exec`, Git commit workflow.

Last updated:
2026-11-30

## AG008 - Product responsibility scope drift

Category:
Agent responsibility and scope errors

Keywords:
product boundary, scope drift, CV, job application, personal ranking, ChatGPT, Radar Laboral

Symptoms:
The project backlog and instructions expanded from collecting and showing job advertisements into CV selection, personalized AI fit analysis, Gmail/Drive integration, and submitting or tracking applications. This confused the responsibilities of the catalog and external conversational assistance.

Root cause:
The agent treated related user workflow steps as software requirements without first verifying the explicit owner of each step. Earlier broad planning was copied into issues and documentation despite the user's intended separation.

Fix:
Treat `AGENTS.md` canonical ownership gate and epic #1 as authoritative. For every new task record `Owner: Radar Laboral`, a concrete collect/store/display purpose, and an out-of-scope check. Close out-of-scope issues as not planned. Use issue #15 to audit legacy routes, schema, UI and tests; preserve data during cleanup.

Avoid:
Never infer that the application must access the user's CV, Gmail/Drive, personalized AI scoring, or application submission because ChatGPT may perform those actions externally. Do not equate a job listing with a submitted application. Require explicit scope change before adding these features.

Affected modules or artifacts:
AGENTS.md, README.md, Agent/core/local-agent-workflow.md, GitHub epic #1, issue #15, legacy evaluation/application fields

Last updated:
2026-11-10

## AG001 - Subagent thread capacity reached

Category:
Agent delegation errors

Keywords:
subagent, thread limit, delegation, review coverage, partial

Symptoms:
Creating a follow-up review agent was rejected because the environment thread limit had been reached.

Context:
The initial one or two required reviewers had already completed, but a later re-review was requested after additional documentation changes.

Root cause:
The current session limits the number of active or retained subagent threads.

Fix:
Use the completed concrete reports, apply their findings, run local validation, and mark any missing follow-up review coverage as `PARTIAL`. Do not claim the unavailable review as approval.

Avoid:
Do not retry blindly or treat a failed spawn as a successful audit.

Affected tools or modules:
multi_agent_v1, Agent/review-template.md

Related files:
test_case.md, AGENTS.md

Last updated:
2026-11-09

## AG016 - tsx eval top-level await and default @next/env interop

Category:
Standalone TypeScript verification errors

Keywords:
tsx eval, top-level await, @next/env, loadEnvConfig

Symptoms:
An inline `npx tsx -e` verification failed first because top-level await was compiled as CommonJS, then repository loading failed because the default `@next/env` import was undefined in that standalone transform.

Root cause:
The inline command did not wrap asynchronous work in an async function, and the application used default interop for a package that exposes `loadEnvConfig` as a named export.

Fix:
Wrap inline async checks in `(async () => { ... })()` and import `loadEnvConfig` by name from `@next/env`.

Avoid:
Do not use top-level await in `tsx -e` checks on this project, and do not rely on default interop for `@next/env` in standalone scripts.

Affected tools or modules:
tsx, @next/env, repository smoke checks

Last updated:
2026-11-20

## AG017 - Windows cmd quoting broke a cleanup one-liner

Category:
Windows cleanup command errors

Keywords:
cmd.exe, node -e, recursive cleanup, quoting

Symptoms:
A `node -e` cleanup command launched through `cmd.exe` received a malformed quoted script and failed with an unterminated string error.

Root cause:
PowerShell/JSON escaping was combined with `cmd.exe` quoting, so the command wrapper passed a literal leading quote into the Node evaluator.

Fix:
Run the exact Node cleanup script from PowerShell using a single-quoted `-e` argument, and verify the named temporary directories are gone afterward.

Avoid:
Do not mix PowerShell quote escaping with a `cmd.exe` wrapper for destructive cleanup commands.

Affected tools or modules:
PowerShell, cmd.exe, Node.js temporary QA cleanup

Last updated:
2026-11-20

## AG013 - Markdown backticks broke a GitHub comment wrapper

Category:
Agent tool orchestration errors

Keywords:
JavaScript template literal, Markdown, GitHub issue comment, escaping

Symptoms:
The first attempt to prepare the issue comments failed with a JavaScript syntax error because Markdown backticks were embedded directly inside a template literal.

Root cause:
The tool payload was assembled as JavaScript source without escaping the Markdown delimiters.

Fix:
Reran the comment operation with plain text labels and no embedded template-literal backticks; all three comments were then created successfully.

Avoid:
When building long Markdown payloads in a JavaScript tool wrapper, either escape delimiter characters or use a string representation that cannot collide with the payload markup.

Affected tools or modules:
functions.exec JavaScript wrapper, GitHub issue comments.

Last updated: 2026-11-19

## AG005 - npm 11 consumes custom script flags as config

Category:
PowerShell and Node command errors

Keywords:
npm, script arguments, collect, output, npm_config

Symptoms:
`npm run collect -- --output path` emitted an npm unknown-config warning and the script received no positional arguments.

Root cause:
The installed npm 11 runtime converted the custom flag into `npm_config_output` instead of forwarding it in `process.argv`. Unknown flags can behave the same way.

Fix:
The collector accepts direct arguments, `npm_config_output`, and the explicit `RADAR_COLLECT_OUTPUT` environment variable. It validates the effective option before contacting providers.

Avoid:
Do not assume custom npm flags are present in `process.argv` on this Windows setup. Check the actual script output and preserve a no-network failure for invalid arguments.

Affected tools or modules:
npm 11, scripts/collect.ts, src/lib/jobs/collection-command.ts

Related files:
Agent/core/collection-and-agent-ingestion.md, test_case.md

Last updated:
2026-11-10

## AG009 - Issue closure used a stale acceptance body

Category:
GitHub issue coordination error

Keywords:
issue update, close, acceptance criteria, stale body, evidence

Symptoms:
An issue was briefly closed because an earlier fetched summary appeared complete, while the current issue body still required PostgreSQL integration evidence.

Root cause:
The issue body had changed between the initial fetch and the state update; the close decision was not rechecked against the authoritative response returned by the mutation.

Fix:
Reopen the issue immediately, add a correction comment, and keep it open until every current acceptance checkbox has evidence.

Avoid:
Before closing an issue, fetch or inspect the current body and acceptance criteria immediately before the mutation, then verify the returned state. Close only when environment-dependent checks are also satisfied.

Affected tools or modules:
GitHub issue tools, review records, `test_case.md`

Last updated:
2026-11-10

## AG010 - GitHub issue comment lookup used the wrong repository key

Category:
GitHub connector usage errors

Keywords:
GitHub, issue comments, connector schema, repository_full_name, repo_full_name

Symptoms:
Fetching an issue succeeded, but the follow-up comments request failed schema validation because the connector expected `repo_full_name` and the call supplied `repository_full_name`.

Root cause:
The issue-fetch and issue-comments tools expose different repository selector names. The caller reused the parameter from the issue-fetch tool without checking the comments tool schema.

Fix:
Inspect the exact tool contract before each GitHub operation and use `repo_full_name` for issue-comment reads. Treat the failed lookup as no evidence; retry with the corrected selector before reporting comment coverage.

Avoid:
Do not assume similarly named GitHub tools share argument names. Validate the returned `isError`/schema response and record connector failures instead of silently ignoring them.

Affected tools or modules:
GitHub MCP issue and comment tools

Related files:
test_case.md, Agent/review-template.md

Last updated:
2026-11-10

## AG011 - Read-only reviewer exceeded bounded waits

Category:
Agent delegation errors

Keywords:
subagent, reviewer, timeout, bounded wait, partial review, no approval

Symptoms:
A requested documentation/scope reviewer stayed in `running` state through two bounded waits and returned no report, so it had to be closed without a finding or approval.

Root cause:
The delegated read-only audit did not reach a terminal response within the available wait windows. The missing report is an evidence gap, not evidence that the audit passed.

Fix:
Close the still-running reviewer, record the missing report as `PARTIAL`, and continue only with local source inspection, executable checks, and any separate reviewer report that actually returns.

Avoid:
Do not claim reviewer approval from a timeout, reuse an older report as current, or keep polling indefinitely. Keep the bounded-wait evidence in `test_case.md` and leave the final status honest.

Affected tools or modules:
multi_agent_v1, Agent/review-template.md

Related files:
test_case.md, Agent/ui-plan.md

Last updated:
2026-11-10

## AG008 - npm 11 boolean placeholders hide forwarded option values

Category:
PowerShell and Node command errors

Keywords:
npm 11, npm_config_query, npm_config_limit, boolean placeholder, collect

Symptoms:
`npm run collect -- --query Backend --limit 3` can reach the script as positional values plus `npm_config_query=true` and `npm_config_limit=true`; blindly trusting the environment runs the wrong query.

Root cause:
npm 11 rewrites unknown script flags differently depending on whether a value is attached or separated, and may leave boolean placeholders alongside the positional values.

Fix:
When every forwarded argument is positional, treat empty, boolean, numeric, or invalid named values as placeholders and recover the query and limit from positional values. Keep explicit `RADAR_COLLECT_*` variables supported.

Avoid:
Do not treat any non-empty `npm_config_*` value as authoritative without checking the actual child process arguments.

Affected tools or modules:
npm 11, scripts/collect.ts, src/lib/jobs/collection-command.ts

Related files:
Agent/core/collection-and-agent-ingestion.md, test_case.md

Last updated:
2026-11-10

## AG007 - Next 16 uncached local ledger read blocked instant navigation

Category:
Next.js runtime and visual QA errors

Keywords:
Cache Components, connection, instant navigation, fs/promises, /runs, /providers

Symptoms:
The `/runs` and `/providers` pages rendered in development but emitted a `blocking-prerender-dynamic` error when the local Apify ledger was read after `connection()` without an instant-navigation boundary.

Root cause:
Next 16 Cache Components requires uncached request-time work to be inside a Suspense boundary or an explicitly blocking route segment. A successful production build did not replace the development navigation evidence.

Fix:
Keep `connection()` immediately before the request-time local reads and declare `export const instant = false` on the route. Reopen the route in a fresh browser tab and confirm a clean console before calling the visual check PASS.

Avoid:
Do not treat a green build as sufficient evidence for a Cache Components route. Do not move the ledger read into the static shell or silently fall back to zero usage when the local file cannot be read.

Affected tools or modules:
Next.js 16, `src/app/runs/page.tsx`, `src/app/providers/page.tsx`, CUA visual QA

Related files:
Agent/core/apify-and-usage.md, Agent/ui-plan.md, test_case.md

Last updated:
2026-11-10

## AG006 - Next type generation raced with typecheck

Category:
PowerShell and Node command errors

Keywords:
Next.js build, typecheck, .next/types, parallel validation, race

Symptoms:
`npm run typecheck` reported a missing generated `.next/types` module while `next build` was running at the same time.

Root cause:
The build and typecheck commands were launched concurrently and both touched the generated Next.js type directory.

Fix:
Run `npm run typecheck` and `npm run build` sequentially when the same working tree is being validated.

Observed again on 2026-11-19: a concurrent run produced a transient missing `.next/types/routes.js` error. The serial rerun passed.

Avoid:
Do not parallelize commands that write or regenerate `.next`, coverage, or other shared build artifacts. Treat the first concurrent failure as invalid evidence and rerun sequentially.

Affected tools or modules:
Next.js 16, `.next/types`, validation orchestration

Related files:
Agent/core/env-scripts-quality.md, test_case.md

Last updated:
2026-11-19

## AG015 - Tool wrapper syntax prevented a read-only HTTP probe

Category:
Agent tool orchestration errors

Keywords:
functions.exec, JavaScript wrapper, syntax error, HTTP probe

Symptoms:
A read-only `curl` probe was not dispatched because the JavaScript wrapper rejected its object literal before execution.

Root cause:
The wrapper payload was assembled in an invalid form while combining command polling and tool options.

Fix:
Retry with a minimal single tool call, then add polling only after the initial call has returned a valid process result.

Avoid:
Do not treat a wrapper parse failure as application or server evidence. Keep nested tool calls simple and validate the wrapper syntax before relying on the result.

Affected tools or modules:
functions.exec, local HTTP verification.

Last updated:
2026-11-20

## AG014 - Synthetic write counter was confused with a real side effect

Category:
Simulation contract and product-boundary errors

Keywords:
external operator simulation, radarWrites, modeled persistence, side effects, synthetic fixture

Symptoms:
The recovery case for a catalog-write retry incremented the emitted `radarWrites` counter, contradicting the simulator contract that all external and Radar side effects remain zero.

Root cause:
The fixture used one counter for both a modeled recovery decision and a real Radar persistence operation.

Fix:
Track modeled catalog writes in a separate `simulatedCatalogWrites` counter and keep `radarWrites` reserved for actual persistence. The simulator has no actual persistence call, so its emitted counter stays zero.

Avoid:
Keep simulation observations separate from side-effect counters and assert both independently.

Affected tools or modules:
PowerShell, `Agent/tools/external-operator-simulation.ps1`

Last updated:
2026-11-19

## AG012 - Supabase integration environment leaked into demo tests

Category:
PowerShell and Node command errors

Keywords:
RADAR_DATA_MODE, Supabase, Vitest, demo tests, environment isolation

Symptoms:
When the real Supabase integration command and `npm run test:coverage` were chained in one PowerShell process, six demo-mode tests failed because they observed `RADAR_DATA_MODE=supabase` and local Supabase credentials.

Root cause:
The integration verification intentionally exported Supabase environment variables for its child process, then reused the same shell for the demo test suite.

Fix:
Run integration verification and demo/static validation in separate processes. Set `RADAR_DATA_MODE=demo` explicitly for the demo suite and do not carry Supabase credentials into it.

Avoid:
Do not chain real-mode integration and demo-mode tests after mutating process environment variables. Treat inherited environment as part of test state.

Proof:
The isolated integration passed; the same coverage command passes when rerun in a clean demo environment.

Affected tools or modules:
PowerShell, Vitest, `RADAR_DATA_MODE`, `scripts/verify-offer-selections-supabase.ts`.

Last updated:
2026-11-19

## AG004 - Native Chrome capture blocked by browser URL-confidence policy

Category:
Visual QA environment limitations

Keywords:
Chrome, native browser, screenshot, URL confidence, CUA

Symptoms:
The native Chrome window could not be captured because the computer-use layer could not determine its current URL with enough confidence.

Root cause:
The browser inventory exposed the in-app browser but did not expose a controllable full-size Chrome browser session.

Fix:
Use the available in-app browser for verified DOM, focus, interaction, and screenshot evidence; report its actual capture dimensions and do not claim unavailable viewport dimensions.

Avoid:
Do not force native window control or claim 1366x768 evidence without a measured capture.

Affected tools or modules:
CUA browser QA

Last updated:
2026-11-09

## AG003 - Radix Tooltip provider identity split by import specifier

Category:
UI primitive integration errors

Keywords:
Radix Tooltip, TooltipProvider, alias, relative import, Next.js client boundary

Symptoms:
The rendered page entered the error boundary with ``Tooltip must be used within TooltipProvider`` even though the root layout rendered a provider.

Root cause:
The shared client wrapper was imported through both the `@/components/tooltip` alias and relative `./tooltip` paths across server/client boundaries, which made the provider/consumer identity unreliable during the development build.

Fix:
Use the canonical `@/components/tooltip` import for every consumer and reserve the direct Radix import for the wrapper itself. The convention validator now accepts only that canonical local source.

Avoid:
Do not mix relative and alias imports for a context-owning client primitive.

Affected tools or modules:
Next.js App Router, Radix UI Tooltip

Last updated:
2026-11-09

## AG002 - npm dev hostname argument parsed as project directory

Category:
Runtime smoke errors

Keywords:
next dev, npm run dev, hostname, local server

Symptoms:
`npm run dev -- --hostname 127.0.0.1` passed the hostname as the Next project directory.

Root cause:
The repository script is `dev: next dev`, and this npm invocation forwarded the argument in a form that was parsed as a positional directory by the local npm runtime.

Fix:
Use `npx next dev --hostname 127.0.0.1` for a controlled local smoke server, or use the repository script without a hostname override when the default binding is acceptable.

Avoid:
Do not assume npm argument forwarding preserves the intended Next CLI option form on this machine.

Affected tools or modules:
npm, Next.js dev server

Last updated:
2026-11-09


## Adaptive intake - Reference bank mistaken for interview length

Symptoms: user clarified that 53 general questions would be excessive and requested occupation-specific depth with a question-design helper.

Root cause: the previous protocol provided a broad reference bank but did not explicitly prioritize adaptive question selection or define the helper's question-design responsibility before follow-ups.

Fix/prevention: use the reference bank only to resolve missing material criteria; invoke an authorized lightweight read-only helper after occupation context is known, use targeted multiple choice, avoid repeats, and use lead fallback if delegation is unavailable. Do not equate question count with completeness. See `Agent/core/search-profile-questionnaire.md`.

Last updated: 2026-12-02
