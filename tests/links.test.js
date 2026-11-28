'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { loadTables } = require('../src/data');
const { checkLinks, projectsOfClient, tasksOfClient } = require('../src/links');
const { parseCsv, toCsv, toObjects } = require('../src/csv');

const schema = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'schema', 'schema.json'), 'utf8'));
const fixtures = path.join(__dirname, 'fixtures');

test('CSV reader handles quotes, commas, and escaped quotes', () => {
  const rows = parseCsv('a,b\n"x, y","say ""hi"""\n');
  assert.deepEqual(rows, [['a', 'b'], ['x, y', 'say "hi"']]);
});

test('CSV writer round-trips special characters', () => {
  const text = toCsv(['id', 'note'], [{ id: '1', note: 'a,"b"\nc' }]);
  assert.deepEqual(toObjects(text), [{ id: '1', note: 'a,"b"\nc' }]);
});

test('fixtures load with link cells turned into arrays', () => {
  const data = loadTables(schema, fixtures);
  const client = data.Clients.find((c) => c.id === 'C1');
  assert.deepEqual(client.Projects, ['P1', 'P2']);
  assert.equal(data['Time Entries'][0].Billable, true);
  assert.equal(data['Time Entries'][0].Hours, 2.5);
});

test('the fixture set has no link problems', () => {
  const data = loadTables(schema, fixtures);
  assert.deepEqual(checkLinks(schema, data), []);
});

test('client traversal: a client shows its projects and, through them, its tasks', () => {
  const data = loadTables(schema, fixtures);
  assert.deepEqual(projectsOfClient(data, 'C1').map((p) => p.id), ['P1', 'P2']);
  assert.deepEqual(tasksOfClient(data, 'C1').map((t) => t.id), ['T1', 'T2']);
  assert.deepEqual(tasksOfClient(data, 'C2').map((t) => t.id), ['T3']);
});

test('detects a link to an id that does not exist', () => {
  const data = loadTables(schema, fixtures);
  data.Tasks.find((t) => t.id === 'T2').Project = ['P9'];
  const errors = checkLinks(schema, data);
  assert.ok(errors.some((e) => e.includes('unknown Projects id P9')));
});

test('detects a one-sided link (no back-link)', () => {
  const data = loadTables(schema, fixtures);
  data.Clients.find((c) => c.id === 'C2').Projects = [];
  const errors = checkLinks(schema, data);
  assert.ok(errors.some((e) => e.includes('does not link back')));
});

test('detects an empty required link', () => {
  const data = loadTables(schema, fixtures);
  data.Projects.find((p) => p.id === 'P3').Client = [];
  const errors = checkLinks(schema, data);
  assert.ok(errors.some((e) => e.includes('required link "Client" is empty')));
});

test('detects a time entry whose project differs from its task project', () => {
  const data = loadTables(schema, fixtures);
  data['Time Entries'][0].Project = ['P2'];
  const errors = checkLinks(schema, data);
  assert.ok(errors.some((e) => e.includes('does not match the Project of Task T1')));
});

test('loadTables throws when a table file is missing', () => {
  assert.throws(() => loadTables(schema, path.join(fixtures, 'nope')), /Missing CSV/);
});
