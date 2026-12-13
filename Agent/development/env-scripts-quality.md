# Environment Scripts And Quality

## Purpose

Route commands and verification evidence for scripts, environment behavior, tests, builds, and runtime validation.

## Standard checks

```text
npm run validate:privacy
npm run test:privacy
npm run validate:conventions
npm run lint
npm run typecheck
npm test
npm run test:coverage
npm run build
npm run demo:validate
```

## Staged privacy gate

The existing Husky pre-commit runs the dependency-free Node script `scripts/validate-privacy.mjs` before all other checks. It inspects indexed paths and staged changed blobs, not the current working tree, rejects recognizable private files and labeled personal fields, and exits nonzero on detection or Git inspection failure. It never prints private content. `scripts/validate-privacy.test.mjs` uses synthetic repositories inside ignored .privacy-test-* directories, removes them in finally blocks and verifies forced adds, tracked-path removal, staged-versus-unstaged content, public metadata/placeholders, local registry audit metadata, private filenames, the actual pre-commit command order, and fail-closed behavior. Run `npm run test:privacy` separately. Binary/free-text content classification is incomplete; manual staged-diff review remains required. Remote API/web commits do not execute local hooks. No additional dependency or runtime feature.

## Local verification

Use npm run build then npm run qa:visual with Chrome. The QA command launches an isolated loopback server with a random local catalog, checks save, refresh, close, read-only browsing, modal scroll and source counts, and captures evidence in evidence/qa41/. Production and development must share .env.local or .env catalog settings. See README.md. Removed collect and scrape commands are not compatibility tools.

## Debugging path

Trace delegated tool output -> Radar batch import -> storage-integrity counts -> local JSON persistence -> repository origin -> route render. Use structured events from src/lib/logging.ts.

## Test and Git hook contract

- Husky is required for repository changes. Do not bypass hooks with `--no-verify` unless the user explicitly authorizes it and the reason is recorded.
- `pre-commit` runs `npm run validate:privacy`, `npm run test:privacy`, `npm run validate:conventions`, `npm run lint`, `npm run typecheck`, and `npm test`, in that order. A failing privacy guard aborts immediately.
- `pre-push` runs `npm run validate:conventions`, `npm run test:coverage`, `npm run build`, and `npm run demo:validate`.
- `npm run validate:conventions` is a mandatory executable check for Radix-only Tooltip imports, the toast policy, and structured logging ownership.
- Every new behavior must have a unit test or a documented reason why it requires an integration, browser, or external-system test.
- Every new function or component must document its purpose and test intent in the nearest routed document or test case inventory.
- Keep `test_case.md` updated with covered cases, commands, evidence, and the next coverage gaps.
- The quality target is 100% coverage for every module included in the coverage gate. Expand that gate deliberately as new stable tests are added; never claim whole-repository 100% without evidence.
- Documentation alone cannot replace an automated test. If automation is genuinely impossible, record a waiver with reason, owner, follow-up case, and expiration date; delivery remains `PARTIAL` until resolved.

## Debugging contract

Every functional flow must be inspectable by layer: UI input, request, handler/API, imported batch, storage-integrity validation, persistence, response, and render. Prefer reproducible commands and preserve evidence in the routed Agent document.

## Verification gate - development changes only

For an actual development change, before delivery, read the relevant Agent documents, inspect the diff, create the review record from `Agent/review-template.md`, and run checks by change type:

- Every development repository change: lint, typecheck, and unit tests. Operational updates to the public source registry use relevant data/schema validation; existing commit hooks still apply when committing tracked changes. Do not load unrelated engineering history solely for the hooks.
- Source, API, repository, connector, or script change: coverage.
- Build, dependency, configuration, or route change: build.
- Demo data or ingestion change: demo validation.
- Visible UI change: runtime smoke and visual QA at the supported desktop size; mobile/responsive work and QA are blocked for this delivery.

Record the command, result, date, commit, and intentionally skipped checks in `test_case.md`. Previous evidence cannot be reused after source changes.

```text
npm run validate:privacy
npm run test:privacy
npm run lint
npm run typecheck
npm test
npm run validate:conventions
npm run test:coverage
npm run build
npm run demo:validate
```

When UI is changed, run the local server, smoke the relevant interaction, and perform visual QA at the supported desktop viewport `1366x768`. Do not add or validate mobile/responsive behavior unless the user explicitly reopens that scope. Check desktop overlap, clipping, stale images, hidden text, console errors, and false data claims.

## Demo-specific verification

- The canonical demo snapshot is `data/demo/jobs.json`.
- Use `npm run demo:validate` to validate the snapshot.
- Use `npm run demo:ingest -- path/to/batch.json` only for demo-only import; it does not claim database persistence.
