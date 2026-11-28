#!/usr/bin/env node
'use strict';

// Generates the sample dataset as one CSV per table (Phase 3).
// Deterministic: the same seed always produces the same files.
// Usage: node scripts/generate-sample-data.js [outDir]   (default: data/)

const fs = require('fs');
const path = require('path');
const { toCsv } = require('../src/csv');

const CLIENTS = [
  { name: 'Atlas Health Clinic', industry: 'Healthcare' },
  { name: 'Brightline Retail Co', industry: 'Retail' },
  { name: 'Bluepeak Schools', industry: 'Education' },
  { name: 'Harbor Community Trust', industry: 'Non-profit' },
  { name: 'Summit Tech Labs', industry: 'Technology' },
];

const PROJECT_NAMES = [
  'Website redesign', 'Brand refresh', 'Email campaign Q1', 'Social media plan',
  'Product launch video', 'Store locator', 'Annual report design', 'Pricing page test',
  'Donor newsletter', 'Onboarding emails',
];

const PROJECT_STATUSES = ['In progress', 'Completed', 'On hold', 'In progress', 'Not started'];
const TASK_TYPES = ['Discovery', 'Wireframes', 'Copy draft', 'Design v1', 'Revisions', 'QA', 'Client review', 'Launch'];
const TASK_STATUSES = ['Done', 'In progress', 'To do'];
const MEMBERS = [
  { name: 'Lucia Ramos', role: 'Designer' },
  { name: 'Mateo Torres', role: 'Developer' },
  { name: 'Ana Ruiz', role: 'Account Manager' },
  { name: 'Diego Lopez', role: 'Strategist' },
];
const HOUR_CHOICES = [0.5, 1, 1.5, 2, 2.5, 3, 4, 6, 8];
const RATES = [65, 75, 85, 95];

// Small seeded PRNG (mulberry32), so the output does not change between runs.
function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pad(n, width = 2) {
  return String(n).padStart(width, '0');
}

function addDays(isoDate, days) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// Returns { Clients: [...], Projects: [...], ... } as plain objects keyed by
// the schema field names (link fields hold arrays of ids). Computed fields
// (rollups and formulas) are left empty; Airtable calculates them.
function generateSampleData(seed = 42) {
  const rng = makeRng(seed);
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const int = (min, max) => min + Math.floor(rng() * (max - min + 1));

  const clients = CLIENTS.map((c, i) => ({
    id: `C${pad(i + 1)}`,
    'Client Name': c.name,
    Industry: c.industry,
    'Contact Email': `contact@${c.name.toLowerCase().replace(/[^a-z]+/g, '')}.example.com`,
    Status: 'Active',
    'Start Date': addDays('2025-09-01', i * 19),
    Projects: [],
  }));

  const projects = PROJECT_NAMES.map((name, i) => {
    const client = clients[Math.floor(i / 2)];
    const project = {
      id: `P${pad(i + 1)}`,
      'Project Name': name,
      Client: [client.id],
      Status: PROJECT_STATUSES[i % PROJECT_STATUSES.length],
      'Budget Hours': 0,
      'Billable Rate': pick(RATES),
      'Start Date': addDays('2026-01-05', i * 14),
      'End Date': i % 3 === 0 ? '' : addDays('2026-01-05', i * 14 + 60),
      Tasks: [],
      'Time Entries': [],
    };
    client.Projects.push(project.id);
    return project;
  });

  const tasks = Array.from({ length: 30 }, (_, i) => {
    const project = projects[Math.floor(i / 3)];
    const task = {
      id: `T${pad(i + 1, 2)}`,
      'Task Name': `${TASK_TYPES[i % TASK_TYPES.length]} (${project['Project Name']})`,
      Project: [project.id],
      Status: TASK_STATUSES[i % TASK_STATUSES.length],
      'Time Entries': [],
    };
    project.Tasks.push(task.id);
    return task;
  });

  const members = MEMBERS.map((m, i) => ({
    id: `M${pad(i + 1)}`,
    Name: m.name,
    Role: m.role,
    Email: `${m.name.toLowerCase().replace(' ', '.')}@agency.example.com`,
    'Time Entries': [],
  }));

  // 100 entries. The first 30 cover every task once and the first 4 cover
  // every team member once, so no link is left empty.
  const entries = Array.from({ length: 100 }, (_, i) => {
    const task = i < 30 ? tasks[i] : pick(tasks);
    const project = projects.find((p) => p.id === task.Project[0]);
    const member = i < 4 ? members[i] : pick(members);
    const entry = {
      id: `E${pad(i + 1, 3)}`,
      Description: `${task['Task Name']}, session ${i + 1}`,
      Task: [task.id],
      Project: [project.id],
      'Team Member': [member.id],
      Date: addDays(project['Start Date'], int(0, 60)),
      Hours: pick(HOUR_CHOICES),
      Billable: rng() < 0.8,
      'Billable Hours': '',
    };
    task['Time Entries'].push(entry.id);
    project['Time Entries'].push(entry.id);
    member['Time Entries'].push(entry.id);
    return entry;
  });

  // Budgets: three projects get a budget below their logged hours (over
  // budget); the rest get a budget above them.
  for (const project of projects) {
    const logged = entries
      .filter((e) => e.Project[0] === project.id)
      .reduce((sum, e) => sum + e.Hours, 0);
    const overBudget = ['P01', 'P05', 'P08'].includes(project.id);
    project['Budget Hours'] = Math.max(1, Math.round(logged * (overBudget ? 0.8 : 1.25)));
  }

  return {
    Clients: clients,
    Projects: projects,
    Tasks: tasks,
    'Team Members': members,
    'Time Entries': entries,
  };
}

// Writes one CSV per table, with columns in the order of the schema.
function writeCsvs(dir, tables, schema) {
  fs.mkdirSync(dir, { recursive: true });
  for (const [tableName, table] of Object.entries(schema.tables)) {
    const headers = ['id', ...table.fields.map((f) => f.name)];
    const rows = tables[tableName].map((rec) => {
      const out = {};
      for (const field of table.fields) {
        const value = rec[field.name];
        if (field.type === 'link') out[field.name] = (value || []).join(';');
        else if (field.type === 'checkbox') out[field.name] = value ? 'TRUE' : '';
        else out[field.name] = value;
      }
      out.id = rec.id;
      return out;
    });
    fs.writeFileSync(path.join(dir, `${tableName}.csv`), toCsv(headers, rows), 'utf8');
  }
}

module.exports = { generateSampleData, writeCsvs };

if (require.main === module) {
  const root = path.join(__dirname, '..');
  const dir = path.resolve(process.argv[2] || path.join(root, 'data'));
  const schema = JSON.parse(fs.readFileSync(path.join(root, 'schema', 'schema.json'), 'utf8'));
  writeCsvs(dir, generateSampleData(42), schema);
  console.log(`Wrote sample data to ${dir}`);
}
