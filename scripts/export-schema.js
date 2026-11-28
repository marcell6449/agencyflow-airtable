#!/usr/bin/env node
'use strict';

// Writes docs/schema.md from schema/schema.json (Phase 8).
// Usage: node scripts/export-schema.js   (or: npm run docs:schema)

const fs = require('fs');
const path = require('path');

function describe(field) {
  switch (field.type) {
    case 'singleSelect':
      return `Options: ${field.options.join(', ')}`;
    case 'link':
      return `Links to ${field.to} (inverse: ${field.inverse})`;
    case 'rollup':
      return `${field.aggregate} of ${field.field} through ${field.link}`;
    case 'formula':
      return `\`${field.expression}\``;
    case 'number':
    case 'currency':
      return field.min !== undefined
        ? `Minimum ${field.min}${field.exclusiveMin ? ' (exclusive)' : ''}`
        : '';
    default:
      return '';
  }
}

function renderSchemaMarkdown(schema) {
  const lines = [
    '# Schema',
    '',
    '> Generated from `schema/schema.json` by `scripts/export-schema.js`. Edit the JSON, then run `npm run docs:schema`.',
    '',
    `Status: **${schema.status}**. ${schema.note || ''}`.trim(),
    '',
  ];

  for (const [tableName, table] of Object.entries(schema.tables)) {
    lines.push(`## ${tableName}`, '', `Primary field: **${table.primary}**`, '');
    lines.push('| Field | Type | Required | Details |', '| --- | --- | --- | --- |');
    for (const field of table.fields) {
      const required = field.required ? 'Yes' : '';
      const details = describe(field).replace(/\|/g, '\\|');
      lines.push(`| ${field.name} | ${field.type} | ${required} | ${details} |`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

module.exports = { renderSchemaMarkdown };

if (require.main === module) {
  const root = path.join(__dirname, '..');
  const schema = JSON.parse(fs.readFileSync(path.join(root, 'schema', 'schema.json'), 'utf8'));
  const out = path.join(root, 'docs', 'schema.md');
  fs.writeFileSync(out, renderSchemaMarkdown(schema), 'utf8');
  console.log(`Wrote ${out}`);
}
