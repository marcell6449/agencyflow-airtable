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

## Documentation

Working notes and the development plan live in [`docs/`](docs/README.md).
