# Agent Delegation Error Patterns

## AG009 - Explicit user corrections were not made durable agent memory

Category:
Agent workflow and memory errors

Keywords:
user correction, agent memory, Agent folder, agent-context-foundation, task start, task end

Symptoms:
A user had to restate that every correction must be recorded in `Agent/` and that the active agent memory must be reread by default.

Root cause:
The workflow recorded individual implementation defects but did not elevate the user's explicit correction into a durable process rule for every future task.

Fix:
The root contract, `Agent/README.md`, and the copy-ready Codex customization now require active routed `Agent/` reading at task start and a memory entry for every explicit user correction at task end. The `$agent-context-foundation` skill is mandatory for this documentation and memory workflow.

Avoid:
Do not rely on conversation history or a previous summary for a user correction. Read the active `Agent/` entry and routed memory category before work, then record the correction's root cause, final fix, and prevention rule before delivery.

Affected tools or modules:
agent-context-foundation, AGENTS.md, Agent/README.md, Agent/recommended-codex-customization.md

Related files:
Agent/error-memory/errors/INDEX.md, test_case.md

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

## AG008 - Read-only reviewer wrote into the shared checkout

Category:
Agent delegation errors

Keywords:
subagent, read-only review, shared worktree, unintended edit

Symptoms:
A reviewer brief explicitly prohibited edits, but the shared checkout contained an unrelated error-memory entry and a broader CSS deletion after the review completed.

Root cause:
The delegated reviewer operated against the shared checkout rather than an isolated read-only workspace, and its claimed report did not match the observed Git diff.

Fix:
Inspected `git status` immediately after delegation, restored the unrelated documentation entry, restored the wrapper geometry, and retained only the requested CSS deletion. The reviewer report was bounded to source findings and the review coverage was recorded as PARTIAL.

Avoid:
After every delegated review, check `git status` and `git diff` before treating the report as read-only evidence. Use isolated worktrees or close/report the reviewer when it mutates files despite the brief; never silently include those edits.

Affected tools or modules:
multi_agent_v1, Git, Agent error memory, UI source

Last updated:
2026-11-10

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

## AG007 - Next 16 uncached local ledger read blocked instant navigation

Category:
Next.js runtime and visual QA errors

Keywords:
Cache Components, connection, instant navigation, fs/promises, /runs

Symptoms:
The `/runs` page rendered in development but emitted a `blocking-prerender-dynamic` error when the local Apify ledger was read after `connection()` without an instant-navigation boundary.

Root cause:
Next 16 Cache Components requires uncached request-time work to be inside a Suspense boundary or an explicitly blocking route segment. A successful production build did not replace the development navigation evidence.

Fix:
Keep `connection()` immediately before the request-time local reads and declare `export const instant = false` on the route. Reopen the route in a fresh browser tab and confirm a clean console before calling the visual check PASS.

Avoid:
Do not treat a green build as sufficient evidence for a Cache Components route. Do not move the ledger read into the static shell or silently fall back to zero usage when the local file cannot be read.

Affected tools or modules:
Next.js 16, `src/app/runs/page.tsx`, CUA visual QA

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

Avoid:
Do not parallelize commands that write or regenerate `.next`, coverage, or other shared build artifacts. Treat the first concurrent failure as invalid evidence and rerun sequentially.

Affected tools or modules:
Next.js 16, `.next/types`, validation orchestration

Related files:
Agent/core/env-scripts-quality.md, test_case.md

Last updated:
2026-11-10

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
