const { HttpError } = require('./http-error');

function validateFields(body, fields, rules) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'El cuerpo de la solicitud debe ser un objeto JSON.');
  }

  const errors = [];
  const result = {};

  for (const field of fields) {
    const value = body[field];
    const rule = rules[field];

    if (rule.type === 'integer') {
      if (!Number.isInteger(value) || value < rule.min || value > rule.max) {
        errors.push(`${field} debe ser un número entero entre ${rule.min} y ${rule.max}.`);
      } else {
        result[field] = value;
      }
      continue;
    }

    if (typeof value !== 'string' || value.trim() === '') {
      errors.push(`${field} es obligatorio y debe ser texto.`);
      continue;
    }

    const normalized = value.trim();
    if (normalized.length > rule.maxLength) {
      errors.push(`${field} no puede superar ${rule.maxLength} caracteres.`);
      continue;
    }

    result[field] = normalized;
  }

  for (const field of Object.keys(body)) {
    if (!fields.includes(field)) {
      errors.push(`${field} no es un campo permitido.`);
    }
  }

  if (rules.emailFormat && result.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.email)) {
    errors.push('email debe tener un formato válido.');
  }

  if (errors.length > 0) {
    throw new HttpError(400, 'Los datos enviados no son válidos.', errors);
  }

  return result;
}

module.exports = { validateFields };
