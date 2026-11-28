#!/usr/bin/env node
'use strict';

// Validates schema/schema.json: table/field structure, link symmetry,
// rollup targets, and formula references.
// Usage: node scripts/validate-schema.js [path/to/schema.json]

const fs = require('fs');
const path = require('path');

const ALLOWED_TYPES = new Set([
  'text', 'email', 'singleSelect', 'number', 'currency',
  'date', 'checkbox', 'link', 'rollup', 'formula',
]);
const ALLOWED_AGGREGATES = new Set(['sum', 'count', 'min', 'max']);

function validateSchema(schema) {
  const errors = [];
  if (!schema || typeof schema.tables !== 'object') {
    return ['schema has no "tables" object'];
  }

  const tables = schema.tables;

  for (const [tableName, table] of Object.entries(tables)) {
    const fields = table.fields || [];
    const names = fields.map((f) => f.name);
    const fieldByName = new Map(fields.map((f) => [f.name, f]));

    if (new Set(names).size !== names.length) {
      errors.push(`${tableName}: duplicate field names`);
    }
    if (!table.primary || names[0] !== table.primary) {
      errors.push(`${tableName}: primary field must be "${table.primary}" and be the first field`);
    }

    for (const field of fields) {
      const where = `${tableName}.${field.name}`;

      if (!ALLOWED_TYPES.has(field.type)) {
        errors.push(`${where}: unknown type "${field.type}"`);
        continue;
      }

      if (field.type === 'singleSelect') {
        if (!Array.isArray(field.options) || field.options.length === 0) {
          errors.push(`${where}: singleSelect needs a non-empty options list`);
        } else if (new Set(field.options).size !== field.options.length) {
          errors.push(`${where}: duplicate options`);
        }
      }

      if (field.type === 'link') {
        const target = tables[field.to];
        if (!target) {
          errors.push(`${where}: links to unknown table "${field.to}"`);
          continue;
        }
        const inverse = (target.fields || []).find((f) => f.name === field.inverse);
        if (!inverse) {
          errors.push(`${where}: inverse field "${field.inverse}" not found in ${field.to}`);
        } else if (inverse.type !== 'link' || inverse.to !== tableName || inverse.inverse !== field.name) {
          errors.push(`${where}: inverse ${field.to}.${field.inverse} does not link back to ${tableName}.${field.name}`);
        }
      }

      if (field.type === 'rollup') {
        const link = fieldByName.get(field.link);
        if (!link || link.type !== 'link') {
          errors.push(`${where}: rollup source "${field.link}" is not a link field in ${tableName}`);
        } else {
          const targetFields = (tables[link.to] && tables[link.to].fields) || [];
          if (!targetFields.some((f) => f.name === field.field)) {
            errors.push(`${where}: rollup field "${field.field}" not found in ${link.to}`);
          }
        }
        if (!ALLOWED_AGGREGATES.has(field.aggregate)) {
          errors.push(`${where}: unknown aggregate "${field.aggregate}"`);
        }
      }

      if (field.type === 'formula') {
        const refs = [...field.expression.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]);
        for (const ref of refs) {
          if (!fieldByName.has(ref)) {
            errors.push(`${where}: formula references unknown field "${ref}"`);
          }
        }
      }
    }
  }

  return errors;
}

module.exports = { validateSchema };

if (require.main === module) {
  const file = process.argv[2] || path.join(__dirname, '..', 'schema', 'schema.json');
  const schema = JSON.parse(fs.readFileSync(file, 'utf8'));
  const errors = validateSchema(schema);
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  console.log(`OK: ${Object.keys(schema.tables).length} tables valid in ${file}`);
}
