# Development Context Index

Use only when improving or fixing the Radar client, CLI, storage, tests, architecture or development documentation. Mandatory: this complete index, error-memory/errors/INDEX.md, error-memory/pending/INDEX.md, and the relevant documents in the table below. Read actual affected code and apply engineering verification. Do not read Agent/job-search/INDEX.md, its history, the user's interview, or source registries for ordinary coding. Consult a named public contract/fixture only when needed by the change. Updating public URLs alone is not development.

| Task / required stage | Canonical document |
| --- | --- |
| Product scope and layout | [project-overview.md](project-overview.md) |
| Before design, implementation or review: architecture, required skills and modularity | [architecture-and-intent.md](architecture-and-intent.md) |
| UI and forms | [ui-and-forms.md](ui-and-forms.md), [UI plan](../ui-plan.md) |
| Before engineering changes, diagnosis and verification: environment, scripts and quality gates | [env-scripts-quality.md](env-scripts-quality.md), [test inventory](../../test_case.md) |
| Before implementation/affected closeout: security, responsibility gate and agent roles | [security-and-agent-roles.md](security-and-agent-roles.md) |
| Offline catalog import and batch validation | [collection-and-agent-ingestion.md](collection-and-agent-ingestion.md) |
| Local selection/status data | [selection-and-external-status-contract.md](selection-and-external-status-contract.md) |
| Reusable engineering procedures | [tools.md](tools.md) |
| Review and agent foundation | [review template](../review-template.md), [skill checklist](../skill-coverage-checklist.md), [Codex setup](../recommended-codex-customization.md) |

Read only relevant pending files; each must link a verified real owning issue. Error memory: [index](error-memory/errors/INDEX.md), [pending](error-memory/pending/INDEX.md). Keep implementation, Git, schemas, tests, UI and runtime errors here. If a task changes the public import contract, consult only the relevant job-search contract and update its reference; do not import the search history.
