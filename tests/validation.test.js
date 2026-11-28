'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { generateSampleData } = require('../scripts/generate-sample-data');
const { validateTimeEntry, buildTimeEntry } = require('../src/validation');

const data = generateSampleData(42);
const valid = {
  description: 'Logo sketches',
  hours: 2.5,
  taskId: 'T01',
  teamMemberId: 'M01',
  date: '2026-02-10',
  billable: true,
};

test('a valid entry passes', () => {
  assert.deepEqual(validateTimeEntry(valid, data), { valid: true, errors: {} });
});

test('zero hours is rejected', () => {
  const r = validateTimeEntry({ ...valid, hours: 0 }, data);
  assert.equal(r.valid, false);
  assert.equal(r.errors.hours, 'Hours must be greater than zero.');
});

test('negative hours are rejected', () => {
  const r = validateTimeEntry({ ...valid, hours: -1 }, data);
  assert.equal(r.errors.hours, 'Hours must be greater than zero.');
});

test('hours as a numeric string are accepted when positive', () => {
  assert.equal(validateTimeEntry({ ...valid, hours: '1.5' }, data).valid, true);
  assert.equal(validateTimeEntry({ ...valid, hours: '0' }, data).valid, false);
});

test('empty or non-numeric hours are rejected', () => {
  assert.equal(validateTimeEntry({ ...valid, hours: '' }, data).errors.hours, 'Hours is required.');
  assert.equal(validateTimeEntry({ ...valid, hours: 'abc' }, data).errors.hours, 'Hours must be a number.');
  assert.equal(validateTimeEntry({ ...valid, hours: NaN }, data).errors.hours, 'Hours must be a number.');
});

test('a missing task is rejected', () => {
  const r = validateTimeEntry({ ...valid, taskId: '' }, data);
  assert.equal(r.errors.taskId, 'Task is required.');
});

test('a task that does not exist is rejected', () => {
  const r = validateTimeEntry({ ...valid, taskId: 'T99' }, data);
  assert.equal(r.errors.taskId, 'Task does not exist.');
});

test('several errors are reported at once', () => {
  const r = validateTimeEntry({ hours: 0, taskId: '' }, data);
  assert.equal(r.valid, false);
  assert.ok(r.errors.hours && r.errors.taskId && r.errors.description && r.errors.date);
});

test('buildTimeEntry stores the task project and rejects invalid input', () => {
  const record = buildTimeEntry(valid, data, 'E101');
  assert.equal(record.id, 'E101');
  assert.deepEqual(record.Task, ['T01']);
  assert.deepEqual(record.Project, [data.Tasks.find((t) => t.id === 'T01').Project[0]]);
  assert.equal(record.Hours, 2.5);
  assert.throws(() => buildTimeEntry({ ...valid, hours: 0 }, data, 'E102'), (err) => err.errors.hours === 'Hours must be greater than zero.');
});
