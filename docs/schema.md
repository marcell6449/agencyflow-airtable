# Schema

> Generated from `schema/schema.json` by `scripts/export-schema.js`. Edit the JSON, then run `npm run docs:schema`.

Status: **planned**. Proposed design. Field names, types, and options are proposals until the user approves them (see docs/decision-log.md).

## Clients

Primary field: **Client Name**

| Field | Type | Required | Details |
| --- | --- | --- | --- |
| Client Name | text | Yes |  |
| Industry | singleSelect |  | Options: Technology, Retail, Healthcare, Education, Non-profit, Other |
| Contact Email | email |  |  |
| Status | singleSelect |  | Options: Active, Paused, Churned |
| Start Date | date |  |  |
| Projects | link |  | Links to Projects (inverse: Client) |

## Projects

Primary field: **Project Name**

| Field | Type | Required | Details |
| --- | --- | --- | --- |
| Project Name | text | Yes |  |
| Client | link | Yes | Links to Clients (inverse: Projects) |
| Status | singleSelect |  | Options: Not started, In progress, On hold, Completed |
| Budget Hours | number |  | Minimum 0 |
| Billable Rate | currency |  |  |
| Start Date | date |  |  |
| End Date | date |  |  |
| Tasks | link |  | Links to Tasks (inverse: Project) |
| Time Entries | link |  | Links to Time Entries (inverse: Project) |
| Total Hours | rollup |  | sum of Hours through Time Entries |
| Billable Hours | rollup |  | sum of Billable Hours through Time Entries |
| Remaining Hours | formula |  | `{Budget Hours} - {Total Hours}` |
| Over Budget | formula |  | `{Total Hours} > {Budget Hours}` |
| Budget Alert | checkbox |  |  |

## Tasks

Primary field: **Task Name**

| Field | Type | Required | Details |
| --- | --- | --- | --- |
| Task Name | text | Yes |  |
| Project | link | Yes | Links to Projects (inverse: Tasks) |
| Status | singleSelect |  | Options: To do, In progress, Done |
| Time Entries | link |  | Links to Time Entries (inverse: Task) |

## Team Members

Primary field: **Name**

| Field | Type | Required | Details |
| --- | --- | --- | --- |
| Name | text | Yes |  |
| Role | singleSelect |  | Options: Account Manager, Strategist, Designer, Developer, Copywriter |
| Email | email |  |  |
| Time Entries | link |  | Links to Time Entries (inverse: Team Member) |

## Time Entries

Primary field: **Description**

| Field | Type | Required | Details |
| --- | --- | --- | --- |
| Description | text | Yes |  |
| Task | link | Yes | Links to Tasks (inverse: Time Entries) |
| Project | link | Yes | Links to Projects (inverse: Time Entries) |
| Team Member | link | Yes | Links to Team Members (inverse: Time Entries) |
| Date | date | Yes |  |
| Hours | number | Yes | Minimum 0 (exclusive) |
| Billable | checkbox |  |  |
| Billable Hours | formula |  | `IF({Billable}, {Hours}, 0)` |
