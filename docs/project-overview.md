# Project overview

## What it is

**AgencyFlow Airtable** is an Airtable base that simulates a marketing agency. It tracks clients, projects, tasks, team members, and billable hours in one place.

## Why it exists

It is a portfolio piece. It serves as proof for the Upwork and Fiverr profiles, which sell the same service: setting up relational Airtable bases for startups and agencies.

## Status

**Not built yet.** Everything below is planned.

Until the base is finished, every public text (portfolio, Fiverr gig, README) must say "planned," not "built" or "set up."

## Planned data model

| Table | Purpose | Key relationships |
| --- | --- | --- |
| Clients | Agency clients | One client has many projects |
| Projects | Work for a client | Belongs to one client; has many tasks; has a budgeted hours value |
| Tasks | Units of work | Belongs to one project; has many time entries |
| Team Members | People who log time | Has many time entries |
| Time Entries | Hours logged against a task | Belongs to one task and one team member |

## Planned views and reports

- Views filtered by client and by status.
- Rollup fields for total hours and billable hours per project.
- A weekly view of hours per team member.

## Planned form and automation

- A time-entry form with validation: hours must be greater than zero, and every entry must link to a task.
- An automation that flags a project when its logged hours exceed its budgeted hours.

## Open questions

- Confirm the sample data volume (number of clients, projects, and entries).
- Confirm the billable-rate model (per project, per person, or per entry).
- Confirm the Fiverr package values: 3 tables and 2 revisions were proposals and need review.
