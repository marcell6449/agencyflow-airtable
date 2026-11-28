'use strict';

// Budget alert rule (Phase 7). A project is flagged when its logged hours are
// strictly greater than its budget. The flag is recomputed from the current
// entries each time, so it turns off again when an entry is removed.

const { summarizeProjects } = require('./calculations');

// { projectId: true | false } for every project, from the current entries.
function budgetFlags(data) {
  return Object.fromEntries(summarizeProjects(data).map((s) => [s.projectId, s.overBudget]));
}

// Projects whose flag must change, given the flags currently stored in Airtable.
// Returns [{ projectId, flag: 'on' | 'off' }].
function flagChanges(data, currentFlags = {}) {
  return Object.entries(budgetFlags(data))
    .filter(([projectId, shouldFlag]) => Boolean(currentFlags[projectId]) !== shouldFlag)
    .map(([projectId, shouldFlag]) => ({ projectId, flag: shouldFlag ? 'on' : 'off' }));
}

module.exports = { budgetFlags, flagChanges };
