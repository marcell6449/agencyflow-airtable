'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { loadTables } = require('../src/data');
const calc = require('../src/calculations');
const { summarizeProjects } = calc;

const schema = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'schema', 'schema.json'), 'utf8'));
const fixtures = path.join(__dirname, 'fixtures');

const entries = [
  { id: 'a', Project: ['P1'], Hours: 2.5, Billable: true },
  { id: 'b', Project: ['P1'], Hours: 1, Billable: false },
  { id: 'c', Project: ['P2'], Hours: 4, Billable: true },
];

test('total hours sums all entries of the project', () => {
  assert.equal(calc.totalHours(calc.entriesForProject(entries, 'P1')), 3.5);
});

test('billable hours only counts checked entries', () => {
  assert.equal(calc.billableHours(calc.entriesForProject(entries, 'P1')), 2.5);
});

test('remaining hours is budget minus total, and can be negative', () => {
  assert.equal(calc.remainingHours(10, 3.5), 6.5);
  assert.equal(calc.remainingHours(3, 4.5), -1.5);
});

test('over budget is strictly greater than the budget', () => {
  assert.equal(calc.isOverBudget(4, 4), false);
  assert.equal(calc.isOverBudget(4, 4.25), true);
});

test('rounding avoids floating-point noise', () => {
  const e = [{ Project: ['X'], Hours: 0.1 }, { Project: ['X'], Hours: 0.2 }];
  assert.equal(calc.totalHours(e), 0.3);
});

test('fixture project summaries match a manual sum', () => {
  const data = loadTables(schema, fixtures);
  const p1 = summarizeProjects(data).find((s) => s.projectId === 'P1');
  assert.equal(p1.totalHours, 2.5);
  assert.equal(p1.billableHours, 2.5);
  assert.equal(p1.remainingHours, 37.5);
  assert.equal(p1.overBudget, false);
});

test('a project with no entries has zero totals', () => {
  const data = loadTables(schema, fixtures);
  const p3 = summarizeProjects(data).find((s) => s.projectId === 'P3');
  assert.equal(p3.totalHours, 0);
  assert.equal(p3.remainingHours, 60);
});
