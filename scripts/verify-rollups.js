#!/usr/bin/env node
'use strict';

// Compares the computed project totals with the rollup values in a CSV folder.
// Use it after exporting the base from Airtable: the rollup columns hold
// Airtable's numbers, and this script checks them against the time entries.
// Columns that are empty are skipped.
// Usage: node scripts/verify-rollups.js [folder]   (default: data/)

const fs = require('fs');
const path = require('path');
const { loadTables } = require('../src/data');
const { summarizeProjects } = require('../src/calculations');

const root = path.join(__dirname, '..');
const dir = path.resolve(process.argv[2] || path.join(root, 'data'));
const schema = JSON.parse(fs.readFileSync(path.join(root, 'schema', 'schema.json'), 'utf8'));
const data = loadTables(schema, dir);

const COMPARE = [
  ['Total Hours', 'totalHours'],
  ['Billable Hours', 'billableHours'],
  ['Remaining Hours', 'remainingHours'],
];

const problems = [];
const summaries = summarizeProjects(data);
const byId = new Map(summaries.map((s) => [s.projectId, s]));

for (const project of data.Projects) {
  const summary = byId.get(project.id);
  for (const [column, key] of COMPARE) {
    const actual = project[column];
    if (actual === null || actual === undefined || actual === '') continue;
    if (Math.abs(actual - summary[key]) > 0.005) {
      problems.push(`${project.id} ${column}: sheet ${actual}, computed ${summary[key]}`);
    }
  }
  const overFlag = project['Over Budget'];
  if (overFlag !== null && overFlag !== undefined && overFlag !== '') {
    const flagged = overFlag === true || String(overFlag).toLowerCase() === 'true';
    if (flagged !== summary.overBudget) {
      problems.push(`${project.id} Over Budget: sheet ${overFlag}, computed ${summary.overBudget}`);
    }
  }
}

if (problems.length) {
  console.error(`${problems.length} rollup mismatch(es):`);
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`OK: computed totals for ${summaries.length} projects match every filled rollup column in ${dir}`);
