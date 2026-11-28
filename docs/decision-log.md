# Decision log

| Date | Decision | Reason | Decided by |
| --- | --- | --- | --- |
| 2026-11-27 | Project name: AgencyFlow Airtable (repo: `agencyflow-airtable`) | Matches the portfolio title | User |
| 2026-11-27 | Repo description written as "planned" scope, not as built | Base is not built yet | User, with Claude's draft |
| 2026-11-27 | Docs folder created in `agencyflow-airtable/docs/` | Keep working notes in one place | User request |
| 2026-11-27 | README with project context pushed to `main` (c2d8eb6) | Public description of the planned base | User |
| 2026-11-27 | `docs/` committed to `main` together with the development plan | All documentation lives in the repo | User request |
| 2026-11-27 | Commits authored as `marcell6449`; no extra branches; no co-author lines | Keep the GitHub identity and a simple history | User request |

## Open decisions

- Final table field list. Proposal in `schema/schema.json` (Phase 1), pending user review.
- Time Entries stores both a Task link and a Project link, so project rollups can run directly over entries. `scripts/` checks that both point to the same project. Alternative: roll up through tasks, which Airtable does not support in one step.
- Billable-rate model: proposed as one rate per project (`Billable Rate` field). Not yet approved.
- Billable-rate model.
- Fiverr package values (3 tables, 2 revisions) to be reviewed before publishing.
