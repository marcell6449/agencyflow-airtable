// Airtable Scripting block: "Flag projects over budget".
//
// Paste into an Airtable Scripting block, or run it from an automation with the
// action "Run a script" on a schedule (for example, every hour). Scheduling is
// needed because Airtable automations have no trigger for a deleted record, so
// a project only turns its flag off on the next run after an entry is removed.
//
// Rule (same as src/budget.js): Budget Alert is checked when the logged Hours
// of a project are strictly greater than its Budget Hours.
//
// Not tested against a live base from this repo. Check it in your base first.

let projectsTable = base.getTable('Projects');
let entriesTable = base.getTable('Time Entries');

let [projects, entries] = await Promise.all([
  projectsTable.selectRecordsAsync({ fields: ['Budget Hours', 'Budget Alert'] }),
  entriesTable.selectRecordsAsync({ fields: ['Hours', 'Project'] }),
]);

// Sum the logged hours per project.
let totals = {};
for (let entry of entries.records) {
  let linked = entry.getCellValue('Project') || [];
  if (linked.length === 0) continue;
  let projectId = linked[0].id;
  let hours = entry.getCellValue('Hours') || 0;
  totals[projectId] = (totals[projectId] || 0) + hours;
}

// Work out which Budget Alert checkboxes need to change.
let updates = [];
for (let project of projects.records) {
  let total = Math.round((totals[project.id] || 0) * 100) / 100;
  let budget = project.getCellValue('Budget Hours') || 0;
  let shouldFlag = total > budget;
  let isFlagged = Boolean(project.getCellValue('Budget Alert'));
  if (shouldFlag !== isFlagged) {
    updates.push({ id: project.id, fields: { 'Budget Alert': shouldFlag } });
  }
}

// Airtable accepts at most 50 records per update call.
for (let i = 0; i < updates.length; i += 50) {
  await projectsTable.updateRecordsAsync(updates.slice(i, i + 50));
}

output.text(`Checked ${projects.records.length} projects. Updated ${updates.length}.`);
