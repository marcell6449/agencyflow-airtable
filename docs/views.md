# Views and reports (Phase 5)

Setup for each view in Airtable. The matching code is in `src/views.js`.

| View | Table | Setup | Code check |
| --- | --- | --- | --- |
| Clients by client | Clients | Filter: `Client Name` is the chosen client. Expand `Projects` to see the projects. | `clientView(data, id)` |
| Projects by status | Projects | Group by `Status`. Filter: `Status` is the chosen value. | `projectsByStatus(data, status)` |
| Weekly hours per person | Time Entries | Group by `Team Member`, then by week of `Date` (week starts Monday). Sum `Hours`. | `weeklyHoursByPerson(data)` |
| Task board | Tasks | Kanban layout, stacked by `Status`. | `taskBoardByStatus(data)` |

## Notes

- Airtable's week grouping must start on Monday to match `weekStart()`.
- The weekly view groups entries by the week of their date, not by when they
  were logged.
- Filter by client through the Projects link, because Tasks and Time Entries
  do not link to a client directly.
