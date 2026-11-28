#!/usr/bin/env node
'use strict';

// Checks the links between the CSV tables in a folder.
// Usage: node scripts/check-links.js [folder]   (default: data/)

const fs = require('fs');
const path = require('path');
const { loadTables } = require('../src/data');
const { checkLinks } = require('../src/links');

const root = path.join(__dirname, '..');
const dir = path.resolve(process.argv[2] || path.join(root, 'data'));
const schema = JSON.parse(fs.readFileSync(path.join(root, 'schema', 'schema.json'), 'utf8'));

const data = loadTables(schema, dir);
const errors = checkLinks(schema, data);

if (errors.length) {
  console.error(`${errors.length} link problem(s) in ${dir}:`);
  console.error(errors.join('\n'));
  process.exit(1);
}
const counts = Object.entries(data).map(([t, rows]) => `${t}: ${rows.length}`).join(', ');
console.log(`OK: all links are valid in ${dir} (${counts})`);
