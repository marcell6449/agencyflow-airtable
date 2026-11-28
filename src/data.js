'use strict';

// Loads one CSV per table from a folder, using schema/schema.json for types.
// Canonical format: first column "id", then one column per field. Link cells
// hold the ids of the linked records separated by ";".

const fs = require('fs');
const path = require('path');
const { toObjects } = require('./csv');

function coerce(field, raw) {
  const value = raw === undefined ? '' : raw;
  switch (field.type) {
    case 'link':
      return value
        ? value.split(';').map((s) => s.trim()).filter(Boolean)
        : [];
    case 'number':
    case 'currency':
    case 'rollup':
    case 'formula': {
      if (value === '') return null;
      const n = Number(value);
      return Number.isNaN(n) ? value : n;
    }
    case 'checkbox':
      return ['true', '1', 'yes'].includes(String(value).trim().toLowerCase());
    default:
      return value;
  }
}

function recordsFromRows(table, rows) {
  return rows.map((row) => {
    const rec = { id: row.id };
    for (const field of table.fields) {
      rec[field.name] = coerce(field, row[field.name]);
    }
    return rec;
  });
}

// Returns { [tableName]: record[] }. Throws if a table's CSV file is missing.
function loadTables(schema, dir) {
  const data = {};
  for (const [tableName, table] of Object.entries(schema.tables)) {
    const file = path.join(dir, `${tableName}.csv`);
    if (!fs.existsSync(file)) {
      throw new Error(`Missing CSV for table "${tableName}": ${file}`);
    }
    data[tableName] = recordsFromRows(table, toObjects(fs.readFileSync(file, 'utf8')));
  }
  return data;
}

module.exports = { loadTables, coerce };
