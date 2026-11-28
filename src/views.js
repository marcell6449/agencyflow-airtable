'use strict';

// Views and reports (Phase 5). Each function returns the same records that
// the matching Airtable view should show. Setup steps are in docs/views.md.

const { summarizeProjects, entriesForProject, round2 } = require('./calculations');

// Clients view: one client with its projects, their tasks, and their entries.
function clientView(data, clientId) {
  const client = (data.Clients || []).find((c) => c.id === clientId);
  if (!client) return null;
  const projects = (data.Projects || []).filter((p) => (p.Client || []).includes(clientId));
  const projectIds = new Set(projects.map((p) => p.id));
  const tasks = (data.Tasks || []).filter((t) => (t.Project || []).some((id) => projectIds.has(id)));
  const taskIds = new Set(tasks.map((t) => t.id));
  const entries = (data['Time Entries'] || []).filter((e) => (e.Task || []).some((id) => taskIds.has(id)));
  return { client, projects, tasks, entries };
}

// Projects view filtered by status. Pass no status to get every project.
function projectsByStatus(data, status) {
  const summaries = new Map(summarizeProjects(data).map((s) => [s.projectId, s]));
  return (data.Projects || [])
    .filter((p) => !status || p.Status === status)
    .map((p) => ({ ...p, summary: summaries.get(p.id) }));
}

// Monday of the week that contains the ISO date (YYYY-MM-DD), as YYYY-MM-DD.
function weekStart(isoDate) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  const offset = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - offset);
  return d.toISOString().slice(0, 10);
}

// Weekly hours per person: one row per (team member, week) with the hours.
// Sorted by week, then by member id.
function weeklyHoursByPerson(data) {
  const names = new Map((data['Team Members'] || []).map((m) => [m.id, m.Name]));
  const totals = new Map();
  for (const entry of data['Time Entries'] || []) {
    const memberId = (entry['Team Member'] || [])[0];
    if (!memberId || !entry.Date) continue;
    const key = `${weekStart(entry.Date)}|${memberId}`;
    totals.set(key, (totals.get(key) || 0) + (entry.Hours || 0));
  }
  return [...totals.entries()]
    .map(([key, hours]) => {
      const [week, memberId] = key.split('|');
      return { week, memberId, name: names.get(memberId) || memberId, hours: round2(hours) };
    })
    .sort((a, b) => (a.week === b.week ? a.memberId.localeCompare(b.memberId) : a.week.localeCompare(b.week)));
}

// Task board: tasks grouped by status, in the order given (default: schema order).
function taskBoardByStatus(data, statuses = ['To do', 'In progress', 'Done']) {
  const board = {};
  for (const status of statuses) board[status] = [];
  for (const task of data.Tasks || []) {
    if (!board[task.Status]) board[task.Status] = [];
    board[task.Status].push(task);
  }
  return board;
}

module.exports = {
  clientView,
  projectsByStatus,
  weekStart,
  weeklyHoursByPerson,
  taskBoardByStatus,
  entriesForProject,
};
