'use strict';

// Checks relationships between records and provides the traversal used by the
// "done when" test of Phase 2: client -> projects -> tasks.

function checkLinks(schema, data) {
  const errors = [];
  const index = {};

  for (const tableName of Object.keys(schema.tables)) {
    const map = new Map();
    for (const rec of data[tableName] || []) {
      if (!rec.id) {
        errors.push(`${tableName}: record without id`);
        continue;
      }
      if (map.has(rec.id)) {
        errors.push(`${tableName}: duplicate id ${rec.id}`);
      }
      map.set(rec.id, rec);
    }
    index[tableName] = map;
  }

  for (const [tableName, table] of Object.entries(schema.tables)) {
    for (const rec of data[tableName] || []) {
      for (const field of table.fields) {
        if (field.type !== 'link') continue;
        const ids = rec[field.name] || [];
        if (field.required && ids.length === 0) {
          errors.push(`${tableName} ${rec.id}: required link "${field.name}" is empty`);
        }
        for (const id of ids) {
          const target = index[field.to].get(id);
          if (!target) {
            errors.push(`${tableName} ${rec.id}: "${field.name}" points to unknown ${field.to} id ${id}`);
            continue;
          }
          if (!(target[field.inverse] || []).includes(rec.id)) {
            errors.push(`${tableName} ${rec.id}: ${field.to} ${id} does not link back via "${field.inverse}"`);
          }
        }
      }
    }
  }

  // Design rule: a time entry's Project must be the project of its Task.
  for (const entry of data['Time Entries'] || []) {
    const taskId = (entry.Task || [])[0];
    const projectId = (entry.Project || [])[0];
    const task = index.Tasks && index.Tasks.get(taskId);
    if (task && (task.Project || [])[0] !== projectId) {
      errors.push(`Time Entries ${entry.id}: Project ${projectId} does not match the Project of Task ${taskId}`);
    }
  }

  return errors;
}

function projectsOfClient(data, clientId) {
  return (data.Projects || []).filter((p) => (p.Client || []).includes(clientId));
}

function tasksOfClient(data, clientId) {
  const projectIds = new Set(projectsOfClient(data, clientId).map((p) => p.id));
  return (data.Tasks || []).filter((t) => (t.Project || []).some((id) => projectIds.has(id)));
}

module.exports = { checkLinks, projectsOfClient, tasksOfClient };
