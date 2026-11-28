# Time-entry form (Phase 6)

The form records hours against a task. The rules are in `src/validation.js`,
and `tests/validation.test.js` covers the invalid cases from the plan (zero,
negative, empty task).

## Fields on the form

| Field | Required | Rule |
| --- | --- | --- |
| Description | Yes | Not blank |
| Task | Yes | Must be a task that exists |
| Team Member | Yes | Pick from Team Members |
| Date | Yes | Date, YYYY-MM-DD |
| Hours | Yes | Number greater than zero |
| Billable | No | Checkbox, default checked |

## Setup in Airtable

1. Create a form view on Time Entries with the fields above. Mark Description,
   Task, Team Member, Date, and Hours as required.
2. Check the Hours rule in Airtable. Airtable forms do not reliably enforce a
   minimum for number fields, so confirm this in your base. If it does not
   enforce it, add a formula field `Valid Hours` with `{Hours} > 0`, and an
   automation that flags or removes entries where it is false. Record the choice
   in the decision log.
3. Test with the invalid cases in the plan: zero hours, negative hours, and an
   empty task. Each must be rejected. Then submit one valid entry.

## Notes

- `buildTimeEntry()` stores the task's project automatically, so the form never
  asks for the project.
- Airtable forms are a separate interface. The validation in `src/validation.js`
  is the reference for the rules; the form is the place where they are enforced
  for people.
