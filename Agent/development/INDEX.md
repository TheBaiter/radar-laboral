# Development Context Index

Use only when improving or fixing the Radar client, CLI, storage, tests, architecture or development documentation. Mandatory: this complete index, error-memory/errors/INDEX.md, error-memory/pending/INDEX.md, and the relevant documents in the table below. Before implementation name the owner, purpose and out-of-scope check. Read actual affected code and apply engineering verification. Do not read Agent/job-search/INDEX.md, its history, the user's interview, or source registries for ordinary coding. Consult a named public contract/fixture only when needed by the change. Updating public URLs alone is not development.

| Task / required stage | Canonical document |
| --- | --- |
| Scope / diagnosis: product scope and layout | [project-overview.md](project-overview.md) |
| Before design, implementation or review: architecture, required skills and modularity | [architecture-and-intent.md](architecture-and-intent.md) |
| Before UI, UX, accessibility, responsive, copy or visual verification: UI and forms | [ui-and-forms.md](ui-and-forms.md), [UI plan](../ui-plan.md) |
| Before engineering changes, diagnosis and verification: environment, scripts and quality gates | [env-scripts-quality.md](env-scripts-quality.md), [test inventory](../../test_case.md) |
| Before implementation, issues or affected closeout: security, responsibility gate and agent roles | [security-and-agent-roles.md](security-and-agent-roles.md) |
| Before import/data changes: offline catalog import and batch validation | [collection-and-agent-ingestion.md](collection-and-agent-ingestion.md) |
| Before local metadata changes: selection/status data | [selection-and-external-status-contract.md](selection-and-external-status-contract.md) |
| Reusable engineering procedures | [tools.md](tools.md) |
| Before affected review or context maintenance: review and agent foundation | [review template](../review-template.md), [skill checklist](../skill-coverage-checklist.md), [Codex setup](../recommended-codex-customization.md) |

For demo/catalog contract changes consult the specific [local workflow](../job-search/local-agent-workflow.md) and demo-specific verification in env-scripts-quality.md before editing/testing; do not load job-search history. Read only relevant pending files; each must link a verified real owning issue. Error memory: [index](error-memory/errors/INDEX.md), [pending](error-memory/pending/INDEX.md). Keep implementation, Git, schemas, tests, UI and runtime errors here. If a task changes the public import contract, consult only the relevant job-search contract and update its reference; do not import the search history.
