'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { validateSchema } = require('../scripts/validate-schema');

const schemaPath = path.join(__dirname, '..', 'schema', 'schema.json');
const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));

test('the proposed schema is valid', () => {
  assert.deepEqual(validateSchema(schema), []);
});

test('the schema defines the five planned tables', () => {
  assert.deepEqual(
    Object.keys(schema.tables).sort(),
    ['Clients', 'Projects', 'Tasks', 'Team Members', 'Time Entries'],
  );
});

test('detects a link without an inverse', () => {
  const broken = structuredClone(schema);
  broken.tables.Clients.fields = broken.tables.Clients.fields.filter((f) => f.name !== 'Projects');
  const errors = validateSchema(broken);
  assert.ok(errors.some((e) => e.includes('inverse field "Projects" not found')));
});

test('detects an inverse that does not link back', () => {
  const broken = structuredClone(schema);
  broken.tables.Projects.fields.find((f) => f.name === 'Client').inverse = 'Tasks';
  const errors = validateSchema(broken);
  assert.ok(errors.some((e) => e.includes('does not link back')));
});

test('detects a formula that references a missing field', () => {
  const broken = structuredClone(schema);
  broken.tables.Projects.fields.find((f) => f.name === 'Remaining Hours').expression = '{Budget} - {Total Hours}';
  const errors = validateSchema(broken);
  assert.ok(errors.some((e) => e.includes('unknown field "Budget"')));
});

test('detects a rollup that points at a missing field', () => {
  const broken = structuredClone(schema);
  broken.tables.Projects.fields.find((f) => f.name === 'Total Hours').field = 'Minutes';
  const errors = validateSchema(broken);
  assert.ok(errors.some((e) => e.includes('rollup field "Minutes" not found')));
});

test('detects an unknown field type and an empty select', () => {
  const broken = structuredClone(schema);
  broken.tables.Tasks.fields.push({ name: 'Priority', type: 'rating' });
  broken.tables.Tasks.fields.push({ name: 'Size', type: 'singleSelect', options: [] });
  const errors = validateSchema(broken);
  assert.ok(errors.some((e) => e.includes('unknown type "rating"')));
  assert.ok(errors.some((e) => e.includes('non-empty options')));
});
