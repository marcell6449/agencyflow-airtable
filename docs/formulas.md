# Formulas and rollups (Phase 4)

These are the Airtable fields that calculate project totals. The same logic is
in `src/calculations.js`, and `scripts/verify-rollups.js` checks an Airtable
export against it. Field names match `schema/schema.json`.

## Time Entries

| Field | Type | Airtable expression |
| --- | --- | --- |
| Billable Hours | Formula | `IF({Billable}, {Hours}, 0)` |

## Projects

| Field | Type | Airtable setting or expression |
| --- | --- | --- |
| Total Hours | Rollup | Link: Time Entries. Field: Hours. Aggregate: sum |
| Billable Hours | Rollup | Link: Time Entries. Field: Billable Hours. Aggregate: sum |
| Remaining Hours | Formula | `{Budget Hours} - {Total Hours}` |
| Over Budget | Formula | `{Total Hours} > {Budget Hours}` |

## Notes

- Rounding: the code rounds to 2 decimals. Airtable's number field should use
  the same precision so that the two sides match.
- "Over budget" is strictly greater than. A project at exactly its budget is
  not flagged.
- Airtable does not roll up through two links in one step (Task → Project), so
  Time Entries also links directly to Project. The link check in Phase 2 makes
  sure the two agree.
