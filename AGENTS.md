# AGENTS.md - Radar Laboral

P0 = non-negotiable safety, scope and permission gates. P1 = mandatory startup and memory. P2 = mandatory rules when the relevant task/stage applies. Priority is read order and risk, not optional compliance. Higher-priority instructions and explicit user scope still govern.

## P0 - Product mission and scope

Radar Laboral is a passive, private, local, CLI-first toolkit for external agents. It is not an agent, job-search engine, or provider integration platform.

- The external agent interprets the request, asks necessary questions, uses its own authorized web/API tools, verifies evidence, and decides which offers to save. Radar never decides relevance or fetches offers.
- Radar supplies concise operational knowledge (source URLs, purpose, location, filters, access restrictions and interview guidance), deterministic offline validation/import/read tools, local JSON persistence and a frontend that displays the stored catalog.
- No network acquisition from Radar runtime, HTTP routes or CLI; no provider clients, scrapers, internal search runners, model SDKs, embedded agents, scheduler, workflow engine or automatic import of discovered offers. Local catalog filtering is allowed.
- Keep the smallest functional implementation. Reuse the existing batch, validation, deduplication and local-store owners; do not add a second store or unnecessary abstractions.
- The retired collectors, provider SDKs and SQL storage are outside the product. The only persisted catalog is local JSON. Preserve catalog data, source provenance and existing metadata. Historical issues or docs do not override this mission.
- Before proposing or implementing any feature, ask whether it directly helps an external agent find source knowledge, store explicitly approved offers, or display them. If not, do not build it. Changes to this boundary require explicit user direction.

This is the canonical product scope. The details in Agent/ are subordinate. Record recurrence of internal collection or automatic persistence in Agent/development/error-memory/pending/ and add a verified regression guard when implementation changes.

- No public deployment, marketing, analytics, billing, hosted-service assumptions, accounts, login/sign-up, password recovery, user sessions, role management or authentication UI. No CV storage, identity profiles, personal career profiles or AI reviewer; technical criteria contain only catalog filters and source/method choices. No periodic acquisition/polling, scheduled tasks or GitHub Actions-based collection. Apify is reference-only; no Actors or spending. Local catalog filtering and explicit verified metadata are allowed only within the existing compatibility contract.

## P0 - Privacy and private data

`usuario/` at the checkout root is a local, Git-ignored directory for the external agent, not part of the Radar runtime or shared Agent instructions. It is absent from a fresh clone and must not be committed, even as an empty placeholder. The agent may create it when an authorized personalized task needs it. One checkout and its local catalog belong to one user's working context; different people must use isolated checkouts/workspaces and catalogs. Never reuse another person's interview or search results.

- Shared Git: generic instructions, reusable anonymized engineering/search lessons, synthetic fixtures, public source URLs and objective source metadata, code and tests. No named user, personal career facts, actual interview answers, personal role/salary/location defaults, search history, private file paths, or personal results in tracked files, issue text or commit messages.
- Local only: `usuario/Entrevista-laboral.md` (confirmed current interview), `usuario/Pre-entrevista.md` (draft), `usuario/memoria.md` (optional private preferences/corrections), `usuario/historial/` (optional private revisions and search notes). Existing ignored `data/local/`, `data/agent-staging/` and `data/agent-runs/` hold the catalog, staging and run evidence. CVs may remain at an authorized external location or be supplied privately; do not copy CVs without a need. Never store credentials in Markdown.
- Before a personalized search, inspect the authorized current checkout's `usuario/` and read only relevant existing files. Recover confirmed interview criteria before asking questions; if missing, consult authorized context or interview. Create the minimal needed file, read it back, and reuse it next time. Existing authorized external interview files may be used or migrated locally without deleting originals. Do not read personal files for engineering or public-source research.
- Before any private write, confirm the destination is inside the ignored private directory (or an authorized external private directory), is not a symlink escape, and is not tracked. On a local Git checkout use `git check-ignore --no-index -- usuario/Entrevista-laboral.md` and `git ls-files -- usuario/`; the latter must return no paths. Before every commit inspect staged paths and diff, including new files and sensitive content; never force-add ignored data. If the check fails, stop the private write/commit and report the blocker. Git ignore is not encryption, access control, or a retroactive purge of Git history.
- Regional registries and role tags describe objective coverage and examples, never the active user's preferences. Do not infer a person's goals from public source metadata, previous example searches, or the checkout owner's identity. Personal search evidence stays local; only generalized prevention and verified public source facts may be shared.

The first Husky pre-commit gate is `npm run validate:privacy` (Node/Git only), followed by `npm run test:privacy`. The guard inspects all indexed paths and staged contents, rejects forced private files, recognized personal fields, selected credential assignments and private run metadata in Agent/data/, and fails closed if Git inspection fails. Do not disable hooks, use HUSKY=0 or --no-verify, or force-add personal files. No private values are printed. Content detection is heuristic, not a complete DLP system: review staged diffs for free-form personal details and renamed binary documents. Local hooks do not run on direct GitHub API/web commits or retroactively purge history. Remote writers must enforce the same privacy policy independently.

Never commit .env.local, secrets, API/service-role keys or credentials.

## P0 - Git, authorization and verification gates

Work directly on main only; no secondary branches, PRs or force pushes. GitHub Actions is not normal testing policy; only explicit user authorization permits a bounded synthetic QA run on main, never collection or a substitute for local checks. Husky is required; never bypass hooks without explicit user authorization and a recorded reason. Privacy gates first. Ordinary operational work does not require unrelated engineering tests; tracked changes still require existing hooks.

### Destructive-action gate

No worker deletion, automatic or unapproved purge. Age is not closure. Only the lead may preview cleanup (read-only). Apply only after explicit approval of the exact preview, local backup, and verified local runtime tests. Keep identity suppression and protect bookmarks, selections, statuses and ambiguous rows. Do not use old writers that drop the suppression metadata.

### Ownership and scope check

Before any implementation or issue, name the owner, purpose and out-of-scope check. Radar must not acquire, enrich, rank or interpret external offers; a dedicated tool prepares versioned batches. No CV/application/email/Drive integration, personal scoring, remote persistence, agent-to-localhost bridge, paid Actors, or autonomous tracking. Explicit selections/statuses remain compatibility-only. Work stays in #41/#36/#37; historical issues cannot authorize scope. Read the full responsibility table and preflight/closeout contract in `Agent/development/security-and-agent-roles.md` before implementation, or consult that specific cross-domain contract when an operational scope decision requires it. No destructive migration or user-data loss. Before closeout check affected diff, routes, JSON schema, UI text and tests for scope drift; legacy evaluation/application fields remain inert compatibility only. Do not claim a listing is a submitted application.

## P1 - Required startup and domain routing

Read AGENTS.md and [Agent/INDEX.md](Agent/INDEX.md) in full. Select one domain by the current action, including on resume, delegation and handoff. Follow its installed skill, complete domain index, error-memory/errors/INDEX.md and error-memory/pending/INDEX.md once; open only matching cases. Read required owners in full before their stage unless a route names self-contained sections. No recursive scan. The public README is reference only.

- Operations (interview, search, revalidation, catalog reads/writes, public source knowledge): use only `.agents/skills/job-search-operator/SKILL.md` and the job-search route. Before each new personalized run ask once for individual or external subagent mode unless already selected. Respect access limits. No applications, messages or employer contact. Use CLI help/schema, never inspect implementation to operate it. No engineering workflow for existing tools or public registry updates. Tracked commits still require hooks.
- Engineering (implementation, review, tests, instructions): use `.agents/skills/agent-context-foundation/SKILL.md` and the development route even when unnamed. Use the repository installation (source TheBaiter/agent-context-foundation). If missing or stale reinstall when authorized or disclose the blocker.
- For mixed work checkpoint and explicitly switch before an authorized change, then return. A needed named cross-domain contract never authorizes the other history or private data. Never silently skip applicable rules. Missing required guidance or skill blocks affected work; follow standing safeguards, report PARTIAL/BLOCKED with evidence, continue independent work. Never claim unobserved activation.

## P2 - Required stages

- Before verification and closeout re-read changed rules, check results and adjacent regressions. Follow [Agent/README.md](Agent/README.md) before recording or reconciling memory and at closeout. Keep planned work in its issue. Immediately record meaningful mistakes, user corrections and concrete missing verification in the active domain's issue-linked pending memory. Verify and consolidate before delivery. Private corrections stay local. Never create competing instruction files.
- For engineering read the development index's required owners before diagnosis, design, implementation and verification. Require one or two read-only reviewers for code, behavior, architecture, data flow and UI changes. Missing evidence is PARTIAL. Apply required skills, review template, test_case.md evidence, 100% configured coverage and desktop 1366x768 QA for visible changes; mobile blocked unless reopened.
- Keep disposable files inside the ignored project workspace and remove them at closeout. Do not change other repositories, global instructions, ignore rules or hook trust without authorization. Shared agent docs are short, English ASCII-only. Apply Foundation growth and migration gates before editing instructions. Keep mandatory rules and canonical owners.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
