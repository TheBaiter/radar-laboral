# Environment Scripts And Quality

## Purpose

This document routes commands and verification evidence.

## When to read

- changing scripts, package configuration, environment behavior, tests, builds, demo ingestion, or runtime validation;
- diagnosing a command, build, API, or data-flow failure.

## When not to read

- a trivial known-file documentation edit with no command impact.

## Standard checks

```text
npm run lint
npm run typecheck
npm test
npm run test:coverage
npm run build
npm run demo:validate
```

## Husky workflow

- `prepare` runs `husky` and configures Git hooks under `.husky/`.
- `.husky/pre-commit` runs convention validation, lint, typecheck, and unit tests.
- `.husky/pre-push` runs convention validation, coverage, build, and demo validation.
- `npm run validate:conventions` rejects non-Radix Tooltip imports, non-approved toast imports, success toasts, and direct console calls outside the structured logging owner.
- Do not use `--no-verify` for routine work.

Read `test_case.md` for the exact cases covered and the next test additions.

For runtime smoke, start the app, check `/api/health`, check `/api/jobs?q=React`, and smoke the relevant UI path. Record actual results rather than intended results.

## Environment rules

- Copy `.env.example` to `.env.local` for local setup.
- `RADAR_DATA_MODE=demo` is the safe default.
- Supabase requires server-only variables and explicit mode selection.
- Supabase is local/private only for this project; Vercel, Netlify, and other public deployment targets are not part of the operating model.
- Never expose a service role key to the browser.
- Do not store env files or command output containing secrets in Git.

## Known verified baseline

The current baseline has passing lint, typecheck, tests, build, demo validation, runtime health, and React search smoke. Supabase CLI and Vercel CLI are not assumed to be installed.

## Dependency audit status

- `npm audit --omit=dev --audit-level=high`: 0 production vulnerabilities.
- The full audit currently reports 8 moderate `minimatch` advisories in the development ESLint and TypeScript chain.
- `npm audit fix --force` proposes a breaking downgrade of `eslint-config-next` to 15.x, which is incompatible with the current Next.js 16 baseline. Do not apply it without a separate dependency upgrade plan.
