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

Use npm run build then npm run qa:visual with Chrome. The QA command launches an isolated loopback server with a random local catalog, checks save, refresh, close, markers and source counts, and captures evidence in evidence/qa41/. Production and development must share .env.local or .env catalog settings. See README.md. Removed collect and scrape commands are not compatibility tools.

## Debugging path

Trace delegated tool output -> Radar batch import -> storage-integrity counts -> local JSON persistence -> repository origin -> route render. Use structured events from src/lib/logging.ts.

