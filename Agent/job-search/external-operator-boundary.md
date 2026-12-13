# Retired External Application Procedures

Issues #28-#31 and the former external operator simulation are historical, not active Radar functionality. Radar stores and displays explicitly selected offers in local JSON. It has no SQL backend, CV/mailbox integration, submission, response monitoring or autonomous application tracking. Existing saved/selected/status metadata is retained only as local catalog data.

For the current CLI and search workflow, use the [operator skill](../../.agents/skills/job-search-operator/SKILL.md) and [tools](tools.md). Separate external actions require explicit authorization and actually available tools; never assume access to another host's local catalog.

[Historical playbook](https://github.com/TheBaiter/radar-laboral/blob/eb71e988798a6f62f6f819a517c196cdcaa1d972/Agent/job-search/external-operator-boundary.md). Do not follow its retired SQL or application commands.
