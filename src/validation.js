'use strict';

// Validation for the time-entry form (Phase 6). Rules:
// - Hours: required, a number, greater than zero.
// - Task: required, and it must exist in the Tasks table.
// - Description, Date, and Team Member: required (as in schema/schema.json).

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function validateTimeEntry(input, data = {}) {
  const errors = {};
  const value = input || {};

  if (!value.description || !String(value.description).trim()) {
    errors.description = 'Description is required.';
  }

  const rawHours = value.hours;
  const hours = typeof rawHours === 'string' && rawHours.trim() !== '' ? Number(rawHours) : rawHours;
  if (rawHours === undefined || rawHours === null || rawHours === '') {
    errors.hours = 'Hours is required.';
  } else if (typeof hours !== 'number' || !Number.isFinite(hours)) {
    errors.hours = 'Hours must be a number.';
  } else if (hours <= 0) {
    errors.hours = 'Hours must be greater than zero.';
  }

  if (!value.taskId) {
    errors.taskId = 'Task is required.';
  } else if (Array.isArray(data.Tasks) && !data.Tasks.some((t) => t.id === value.taskId)) {
    errors.taskId = 'Task does not exist.';
  }

  if (!value.teamMemberId) {
    errors.teamMemberId = 'Team member is required.';
  }

  if (!value.date || !ISO_DATE.test(value.date)) {
    errors.date = 'Date is required (YYYY-MM-DD).';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

// Returns the record to store, or throws with the validation errors.
function buildTimeEntry(input, data, id) {
  const result = validateTimeEntry(input, data);
  if (!result.valid) {
    const err = new Error(`Invalid time entry: ${Object.values(result.errors).join(' ')}`);
    err.errors = result.errors;
    throw err;
  }
  const task = data.Tasks.find((t) => t.id === input.taskId);
  return {
    id,
    Description: String(input.description).trim(),
    Task: [input.taskId],
    Project: [task.Project[0]],
    'Team Member': [input.teamMemberId],
    Date: input.date,
    Hours: Number(input.hours),
    Billable: Boolean(input.billable),
    'Billable Hours': '',
  };
}

module.exports = { validateTimeEntry, buildTimeEntry };
