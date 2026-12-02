const { HttpError } = require('../../../src/shared/http-error');

const priorities = ['low', 'medium', 'high'];
const statuses = ['pending', 'in_progress', 'completed'];
const fieldLimits = {
  title: 150,
  description: 2000,
  assignedUser: 100,
};

function validateTask(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'El cuerpo de la solicitud debe ser un objeto JSON.');
  }

  const allowedFields = ['title', 'description', 'priority', 'status', 'assignedUser'];
  const errors = [];
  const result = {};

  for (const field of Object.keys(body)) {
    if (!allowedFields.includes(field)) {
      errors.push(`${field} no es un campo permitido.`);
    }
  }

  for (const [field, maxLength] of Object.entries(fieldLimits)) {
    const value = body[field];
    if (typeof value !== 'string' || value.trim() === '') {
      errors.push(`${field} es obligatorio y debe ser texto.`);
    } else if (value.trim().length > maxLength) {
      errors.push(`${field} no puede superar ${maxLength} caracteres.`);
    } else {
      result[field] = value.trim();
    }
  }

  if (!priorities.includes(body.priority)) {
    errors.push(`priority debe ser uno de: ${priorities.join(', ')}.`);
  } else {
    result.priority = body.priority;
  }

  if (!statuses.includes(body.status)) {
    errors.push(`status debe ser uno de: ${statuses.join(', ')}.`);
  } else {
    result.status = body.status;
  }

  if (errors.length > 0) {
    throw new HttpError(400, 'Los datos enviados no son válidos.', errors);
  }

  return result;
}

function validateTaskFilters(query) {
  const filters = {};
  const allowedFilters = ['assignedUser', 'status', 'priority'];
  const errors = [];

  for (const field of Object.keys(query)) {
    if (!allowedFilters.includes(field)) {
      errors.push(`${field} no es un filtro permitido.`);
    } else if (typeof query[field] !== 'string' || query[field].trim() === '') {
      errors.push(`${field} debe tener un valor válido.`);
    } else {
      filters[field] = query[field].trim();
    }
  }

  if (filters.status && !statuses.includes(filters.status)) {
    errors.push(`status debe ser uno de: ${statuses.join(', ')}.`);
  }
  if (filters.priority && !priorities.includes(filters.priority)) {
    errors.push(`priority debe ser uno de: ${priorities.join(', ')}.`);
  }
  if (filters.assignedUser && filters.assignedUser.length > fieldLimits.assignedUser) {
    errors.push(`assignedUser no puede superar ${fieldLimits.assignedUser} caracteres.`);
  }

  if (errors.length > 0) {
    throw new HttpError(400, 'Los filtros enviados no son válidos.', errors);
  }

  return filters;
}

module.exports = { validateTask, validateTaskFilters };
