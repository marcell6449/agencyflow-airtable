# Budget alert automation (Phase 7)

Flags a project when its logged hours exceed its budget. The rule is in
`src/budget.js`. The Airtable script is `automations/flag-over-budget.js`.

## Setup in Airtable

1. Add a checkbox field `Budget Alert` to Projects (see `schema/schema.json`).
2. Create an automation with the trigger **At a scheduled time** (for example,
   every hour, or daily).
3. Add the action **Run a script** and paste the contents of
   `automations/flag-over-budget.js`.
4. Run it once by hand. Then add a time entry that pushes a project past its
   budget, run it again, and check that `Budget Alert` is checked. Remove that
   entry, run again, and check that it is unchecked.

## Why a schedule and not "when a record changes"

- Airtable automations have triggers for records created or updated, but not
  for records deleted. A script that runs only when an entry is created would
  never turn the flag off after a removal.
- A scheduled run recomputes every project, so the flag is correct after
  creates, updates, and deletes, within the schedule interval.
- Trade-off: the flag can lag by up to the interval. The `Over Budget` formula
  field in Projects is always current, if you need the live value.

## Limits to check against your plan

- Scheduled automations and scripts depend on the Airtable plan. Check the
  limits before you rely on them (see the Risks section of the development plan).

## Test status

The rule is covered by `tests/budget.test.js`. The Airtable script itself has
not been run against a live base from this repo; run step 4 above before
calling this feature built.
