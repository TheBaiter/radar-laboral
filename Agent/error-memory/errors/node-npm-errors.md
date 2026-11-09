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
