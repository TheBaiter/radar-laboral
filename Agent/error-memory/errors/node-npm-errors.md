# Node And npm Error Patterns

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
