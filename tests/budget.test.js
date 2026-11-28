'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { generateSampleData } = require('../scripts/generate-sample-data');
const { budgetFlags, flagChanges } = require('../src/budget');

// Returns a copy of the sample data with `hours` added to project P02.
function withExtraHours(data, hours) {
  const copy = structuredClone(data);
  copy['Time Entries'].push({
    id: 'EXTRA', Description: 'extra', Task: ['T04'], Project: ['P02'],
    'Team Member': ['M01'], Date: '2026-03-01', Hours: hours, Billable: true,
  });
  return copy;
}

test('the sample data has some projects flagged and some not', () => {
  const flags = budgetFlags(generateSampleData(42));
  const on = Object.values(flags).filter(Boolean).length;
  assert.ok(on >= 2 && on < 10, `flagged projects: ${on}`);
});

test('from an empty state, only over-budget projects are switched on', () => {
  const data = generateSampleData(42);
  const flags = budgetFlags(data);
  const changes = flagChanges(data, {});
  assert.deepEqual(
    changes.map((c) => c.projectId).sort(),
    Object.keys(flags).filter((id) => flags[id]).sort(),
  );
  assert.ok(changes.every((c) => c.flag === 'on'));
});

test('no change is needed when the stored flags already match', () => {
  const data = generateSampleData(42);
  assert.deepEqual(flagChanges(data, budgetFlags(data)), []);
});

test('the flag turns on when an entry pushes a project past its budget', () => {
  const data = generateSampleData(42);
  const p02 = data.Projects.find((p) => p.id === 'P02');
  const logged = data['Time Entries']
    .filter((e) => e.Project[0] === 'P02')
    .reduce((sum, e) => sum + e.Hours, 0);
  const overBy = p02['Budget Hours'] - logged + 1;
  const after = withExtraHours(data, overBy);
  const stored = { ...budgetFlags(data), P02: false };
  assert.deepEqual(flagChanges(after, stored), [{ projectId: 'P02', flag: 'on' }]);
});

test('the flag turns off again when the extra entry is removed', () => {
  const data = generateSampleData(42);
  const p02 = data.Projects.find((p) => p.id === 'P02');
  const logged = data['Time Entries']
    .filter((e) => e.Project[0] === 'P02')
    .reduce((sum, e) => sum + e.Hours, 0);
  const over = withExtraHours(data, p02['Budget Hours'] - logged + 1);
  const removed = structuredClone(over);
  removed['Time Entries'] = removed['Time Entries'].filter((e) => e.id !== 'EXTRA');
  const stored = { ...budgetFlags(over) };
  assert.equal(stored.P02, true);
  assert.deepEqual(flagChanges(removed, stored), [{ projectId: 'P02', flag: 'off' }]);
});

test('exactly at the budget is not flagged', () => {
  const data = generateSampleData(42);
  const p02 = data.Projects.find((p) => p.id === 'P02');
  const logged = data['Time Entries']
    .filter((e) => e.Project[0] === 'P02')
    .reduce((sum, e) => sum + e.Hours, 0);
  const atLimit = withExtraHours(data, p02['Budget Hours'] - logged);
  assert.equal(budgetFlags(atLimit).P02, false);
});
