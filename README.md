# agencyflow-airtable

Airtable base for a marketing agency: clients, projects, tasks, team members, and billable time entries, with linked records, rollup hours, a weekly hours view, and a time-entry form with validation.

> **Status: planned.** The base is not built yet. This README describes the planned design. It will be updated to "built" feature by feature, after each one is confirmed working in Airtable.

## Purpose

This project is a portfolio piece. It shows how to set up a relational Airtable base for a service business, modeling a marketing agency that tracks clients, projects, tasks, and billable hours in one place.

## Planned data model

| Table | Purpose | Relationships |
| --- | --- | --- |
| Clients | Agency clients | One client has many projects |
| Projects | Work for a client | Belongs to one client; has many tasks; has a budgeted hours value |
| Tasks | Units of work | Belongs to one project; has many time entries |
| Team Members | People who log time | Has many time entries |
| Time Entries | Hours logged against a task | Belongs to one task and one team member |

## Planned features

- **Views:** filtered by client and by status.
- **Rollups:** total and billable hours per project.
- **Weekly view:** hours per team member per week.
- **Time-entry form:** hours must be greater than zero, and every entry must link to a task.
- **Automation:** flags a project when its logged hours exceed its budgeted hours.

## Repository contents

| Path | What it is |
| --- | --- |
| `schema/schema.json` | Field list, types, links, rollups, and formulas for each table (source of truth) |
| `docs/schema.md` | Generated from the schema above |
| `data/*.csv` | Sample data: 5 clients, 10 projects, 30 tasks, 4 team members, 100 time entries |
| `src/` | Calculations, views, validation, budget rule, and the CSV loader |
| `scripts/` | Schema validation, sample-data generator, link and rollup checks, schema export |
| `automations/` | Airtable Scripting block for the budget alert |
| `tests/` | Automated tests for all of the above |

## Running the code

Requires Node.js 18 or later. No dependencies to install.

```sh
npm test                 # run all tests
npm run validate         # check schema/schema.json
npm run generate:data    # regenerate data/*.csv (fixed seed)
npm run check:links      # check the links between the CSV tables
npm run check:rollups    # compare rollup columns in an Airtable export
npm run docs:schema      # regenerate docs/schema.md
```

The Airtable base itself is not stored as code. The schema and sample data
describe it, and the screenshots will show the views once they are built.

## Documentation

Working notes and the development plan live in [`docs/`](docs/README.md).
