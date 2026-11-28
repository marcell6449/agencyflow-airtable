'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { renderSchemaMarkdown } = require('../scripts/export-schema');

const root = path.join(__dirname, '..');
const schema = JSON.parse(fs.readFileSync(path.join(root, 'schema', 'schema.json'), 'utf8'));

test('the rendered schema lists every table and field', () => {
  const md = renderSchemaMarkdown(schema);
  for (const tableName of Object.keys(schema.tables)) {
    assert.ok(md.includes(`## ${tableName}`), `missing table ${tableName}`);
  }
  for (const table of Object.values(schema.tables)) {
    for (const field of table.fields) {
      assert.ok(md.includes(`| ${field.name} |`), `missing field ${field.name}`);
    }
  }
});

test('docs/schema.md is up to date with schema/schema.json', () => {
  const committed = fs.readFileSync(path.join(root, 'docs', 'schema.md'), 'utf8');
  assert.equal(
    committed.replace(/\r\n/g, '\n'),
    renderSchemaMarkdown(schema).replace(/\r\n/g, '\n'),
    'run "npm run docs:schema" to regenerate docs/schema.md',
  );
});
