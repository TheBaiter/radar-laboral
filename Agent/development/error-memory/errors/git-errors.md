# Git Error Patterns

No reusable Git error pattern is currently recorded for this repository.

## GIT006 - Local branch already attached to another worktree

Category:
Git worktree errors

Keywords:
git switch, branch already used, worktree, detached HEAD

Symptoms:
Switching to the local `main` branch was refused because another worktree already had that branch checked out.

Root cause:
Git prevents two worktrees from simultaneously attaching the same branch ref.

Fix:
Keep the current worktree detached at the intended base commit, commit normally, and push the detached commit with an explicit non-force refspec such as `HEAD:main` after checking the remote.

Avoid:
Do not delete the other worktree or force-update a branch ref to bypass the ownership check; preserve the worktree topology and let a normal push reject remote divergence.

Affected tools or modules:
Git worktrees, `main`

Related files:
`test_case.md`

Last updated:
2026-11-18

When adding one, follow `TEMPLATE.md`, keep it concise, and update `INDEX.md` only if routing changes.

## 2026-11-10 - GitHub-only patch review errors (GIT001, GIT002)

- GIT001: An exact JSX string replacement failed because a class attribute differed from the assumed text. No file was modified by the failed command. Root cause: patching from a remembered fragment rather than the latest fetched source. Prevention: fetch the current file and inspect the exact surrounding substring before every replacement; verify the SHA before writing.
- GIT002: A multi-file Code Mode documentation patch failed at JavaScript parse time, before any file change. Root cause: malformed delimiter in a long edits array. Prevention: use small validated scoped edit batches and confirm successful repository responses after each batch.
- Status: both failed attempts were retried with narrower commands; repository contents were checked after successful writes. Full runtime validation remains pending.

## 2026-11-10 - Remote divergence and generated local artifacts (GIT003, GIT004)

- GIT003: `git push origin main` was rejected with `fetch first` because `origin/main` advanced after the initial pull. Root cause: remote documentation updates landed during local work. Prevention: fetch, inspect the remote commits, merge normally without force-push, resolve conflicts against the current scope contract, then rerun hooks before pushing.
- GIT004: Supabase CLI recreated `supabase/.temp/` after database verification. Root cause: generated local CLI state is not part of the repository contract. Prevention: check `git status` after Supabase commands and remove only the exact generated directory with `git clean -fd -- supabase/.temp`; never commit it.
- GIT005: `git clean -f -- data/agent-staging/validation-full.json` did not remove the ignored staging artifact, and a direct PowerShell delete was blocked by the execution policy. Root cause: the artifact is ignored and therefore requires the ignored-file cleanup mode. Prevention: verify the exact path, then use `git clean -fX -- data/agent-staging/validation-full.json` and confirm `Test-Path` is false; never broaden the cleanup target.
