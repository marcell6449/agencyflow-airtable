'use strict';

// Project calculations (Phase 4). Each function mirrors one Airtable field;
// the Airtable expression is listed in docs/formulas.md.

function round2(n) {
  return Math.round(n * 100) / 100;
}

// Time entries that belong to a project (by the entry's Project link).
function entriesForProject(entries, projectId) {
  return entries.filter((e) => (e.Project || [])[0] === projectId);
}

// Total Hours: sum of Hours over the project's time entries.
function totalHours(entries) {
  return round2(entries.reduce((sum, e) => sum + (e.Hours || 0), 0));
}

// Billable Hours: sum of Hours where Billable is checked.
// (Airtable: IF({Billable}, {Hours}, 0) in each entry, then a rollup sum.)
function billableHours(entries) {
  return round2(entries.reduce((sum, e) => sum + (e.Billable ? e.Hours || 0 : 0), 0));
}

// Remaining Hours: budget minus total hours. Negative when over budget.
function remainingHours(budgetHours, total) {
  return round2((budgetHours || 0) - total);
}

// Over Budget: true when logged hours are strictly greater than the budget.
function isOverBudget(budgetHours, total) {
  return total > (budgetHours || 0);
}

function summarizeProject(project, entries) {
  const mine = entriesForProject(entries, project.id);
  const total = totalHours(mine);
  return {
    projectId: project.id,
    name: project['Project Name'],
    budgetHours: project['Budget Hours'],
    totalHours: total,
    billableHours: billableHours(mine),
    remainingHours: remainingHours(project['Budget Hours'], total),
    overBudget: isOverBudget(project['Budget Hours'], total),
  };
}

function summarizeProjects(data) {
  return (data.Projects || []).map((p) => summarizeProject(p, data['Time Entries'] || []));
}

module.exports = {
  round2,
  entriesForProject,
  totalHours,
  billableHours,
  remainingHours,
  isOverBudget,
  summarizeProject,
  summarizeProjects,
};
