'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { generateSampleData } = require('../scripts/generate-sample-data');
const views = require('../src/views');

const data = generateSampleData(42);

test('weekStart returns the Monday of the week, including Sundays', () => {
  assert.equal(views.weekStart('2026-01-05'), '2026-01-05'); // Monday
  assert.equal(views.weekStart('2026-01-04'), '2025-12-29'); // Sunday of the previous week
  assert.equal(views.weekStart('2026-01-11'), '2026-01-05'); // Sunday
  assert.equal(views.weekStart('2026-01-07'), '2026-01-05'); // Wednesday
});

test('client view returns the client, its projects, tasks, and entries only', () => {
  const view = views.clientView(data, 'C01');
  assert.equal(view.client['Client Name'], 'Atlas Health Clinic');
  assert.deepEqual(view.projects.map((p) => p.id), ['P01', 'P02']);
  assert.equal(view.tasks.length, 6);
  for (const t of view.tasks) {
    assert.ok(['P01', 'P02'].includes(t.Project[0]));
  }
  for (const e of view.entries) {
    assert.ok(view.tasks.some((t) => t.id === e.Task[0]));
  }
});

test('client view returns null for an unknown client', () => {
  assert.equal(views.clientView(data, 'C99'), null);
});

test('projects by status keeps only the matching projects', () => {
  const onHold = views.projectsByStatus(data, 'On hold');
  assert.ok(onHold.length > 0);
  assert.ok(onHold.every((p) => p.Status === 'On hold'));
  assert.equal(views.projectsByStatus(data).length, 10);
});

test('weekly hours: totals across weeks equal the total of all entries', () => {
  const rows = views.weeklyHoursByPerson(data);
  const fromRows = rows.reduce((sum, r) => sum + r.hours, 0);
  const fromEntries = data['Time Entries'].reduce((sum, e) => sum + e.Hours, 0);
  assert.ok(Math.abs(fromRows - fromEntries) < 0.01);
});

test('weekly hours rows are one per person per week, with names', () => {
  const rows = views.weeklyHoursByPerson(data);
  const keys = rows.map((r) => `${r.week}|${r.memberId}`);
  assert.equal(new Set(keys).size, keys.length);
  assert.ok(rows.every((r) => r.name && r.name !== r.memberId));
});

test('task board puts every task under exactly one status', () => {
  const board = views.taskBoardByStatus(data);
  assert.deepEqual(Object.keys(board), ['To do', 'In progress', 'Done']);
  const count = Object.values(board).reduce((sum, list) => sum + list.length, 0);
  assert.equal(count, data.Tasks.length);
});
