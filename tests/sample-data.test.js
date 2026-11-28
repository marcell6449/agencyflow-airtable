'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { generateSampleData, writeCsvs } = require('../scripts/generate-sample-data');
const { loadTables } = require('../src/data');
const { checkLinks } = require('../src/links');

const schema = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'schema', 'schema.json'), 'utf8'));

test('row counts match the plan: 5 clients, 10 projects, 30 tasks, 4 people, 100 entries', () => {
  const data = generateSampleData(42);
  assert.equal(data.Clients.length, 5);
  assert.equal(data.Projects.length, 10);
  assert.equal(data.Tasks.length, 30);
  assert.equal(data['Team Members'].length, 4);
  assert.equal(data['Time Entries'].length, 100);
});

test('every table has data and every link has at least one record', () => {
  const data = generateSampleData(42);
  for (const [tableName, table] of Object.entries(schema.tables)) {
    assert.ok(data[tableName].length > 0, `${tableName} is empty`);
    for (const field of table.fields.filter((f) => f.type === 'link')) {
      const linked = data[tableName].filter((r) => (r[field.name] || []).length > 0);
      assert.ok(linked.length > 0, `${tableName}.${field.name} has no links`);
    }
  }
});

test('every time entry has hours greater than zero', () => {
  const data = generateSampleData(42);
  for (const entry of data['Time Entries']) {
    assert.ok(entry.Hours > 0, `${entry.id} has hours ${entry.Hours}`);
  }
});

test('some projects are over budget and some are not', () => {
  const data = generateSampleData(42);
  const over = data.Projects.filter((p) => {
    const logged = data['Time Entries']
      .filter((e) => e.Project[0] === p.id)
      .reduce((sum, e) => sum + e.Hours, 0);
    return logged > p['Budget Hours'];
  });
  assert.ok(over.length >= 2, `only ${over.length} projects over budget`);
  assert.ok(over.length < data.Projects.length, 'every project is over budget');
});

test('the same seed always produces the same data', () => {
  assert.deepEqual(generateSampleData(42), generateSampleData(42));
});

test('written CSVs load back and pass the link check', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agencyflow-'));
  try {
    writeCsvs(dir, generateSampleData(42), schema);
    const data = loadTables(schema, dir);
    assert.equal(data['Time Entries'].length, 100);
    assert.deepEqual(checkLinks(schema, data), []);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
