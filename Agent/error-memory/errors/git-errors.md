# Git Error Patterns

No reusable Git error pattern is currently recorded for this repository.

When adding one, follow `TEMPLATE.md`, keep it concise, and update `INDEX.md` only if routing changes.

## 2026-11-10 - GitHub-only patch review errors (GIT001, GIT002)

- GIT001: An exact JSX string replacement failed because a class attribute differed from the assumed text. No file was modified by the failed command. Root cause: patching from a remembered fragment rather than the latest fetched source. Prevention: fetch the current file and inspect the exact surrounding substring before every replacement; verify the SHA before writing.
- GIT002: A multi-file Code Mode documentation patch failed at JavaScript parse time, before any file change. Root cause: malformed delimiter in a long edits array. Prevention: use small validated scoped edit batches and confirm successful repository responses after each batch.
- Status: both failed attempts were retried with narrower commands; repository contents were checked after successful writes. Full runtime validation remains pending.
