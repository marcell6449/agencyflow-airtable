# Development plan: AgencyFlow Airtable base

Phased plan to build the base. Each phase has a checklist and a **done when** test. Decisions go to [decision-log.md](decision-log.md).

## Phase 1: Design

- [ ] Final field list for each table: Clients, Projects, Tasks, Team Members, Time Entries.
- [ ] Field types (single select vs. link, currency, number, date, formula).
- [ ] Naming conventions (singular or plural field names, status values).
- [ ] Billable-rate model: per project, per person, or per entry.
- [ ] Record each decision in the decision log.

**Done when:** every table has a written field list and the billable-rate model is decided.

## Phase 2: Tables and links

- [ ] Create the five tables.
- [ ] Link client → projects, project → tasks, task → time entries, team member → time entries.
- [ ] Check that links are bidirectional.

**Done when:** opening a client shows all its projects and, through them, all its tasks.

## Phase 3: Sample data

- [ ] Add about 5 clients, 10 projects, 30 tasks, 4 team members, and 100 time entries.
- [ ] Use realistic names, dates, and hours. Vary budgets so some projects are over budget.

**Done when:** every table has data and every link has at least one record.

## Phase 4: Calculations

- [ ] Rollup: total hours per project.
- [ ] Rollup: billable hours per project.
- [ ] Formula: remaining hours = budget − total hours.

**Done when:** a project's rollups match a manual sum of its time entries.

## Phase 5: Views

- [ ] Clients view filtered by client.
- [ ] Projects view filtered by status.
- [ ] Weekly hours per team member (grouped by person and week).
- [ ] Task board grouped by status.

**Done when:** each view shows the expected records for a chosen filter.

## Phase 6: Time-entry form and validation

- [ ] Form to register hours.
- [ ] Validation: hours must be greater than zero.
- [ ] Validation: a task link is required.
- [ ] Test with invalid input (zero, negative, empty task).

**Done when:** every invalid submission is rejected and a valid one creates a record.

## Phase 7: Automation

- [ ] Flag a project when logged hours exceed its budget.
- [ ] Test by adding an entry that pushes a project past its budget.

**Done when:** the flag turns on exactly when the total passes the budget, and turns off again after an entry is removed.

## Phase 8: Polish and portfolio

- [ ] Take screenshots of the views and the form.
- [ ] Export the schema (field list per table) and sample data (CSV) into the repo.
- [ ] Update the README status from "planned" to "built", one feature at a time, after confirmation.
- [ ] Review the Fiverr gig and portfolio text (3 tables and 2 revisions are proposals) before publishing.

**Done when:** the README, screenshots, and schema match the base as built.

## Risks

- **Airtable plan limits:** automations and some features depend on the plan. Check the limits before Phase 7.
- **Formula and rollup limits:** keep calculations simple to avoid performance or sync issues.
- **Scope creep:** stick to the listed features. Add new ones to the decision log first.

## Definition of done

- All phases above are checked and their "done when" tests pass.
- The README and this plan use the same status for every feature.
- Nothing is published (GitHub, Fiverr, Upwork) until the user approves it.
