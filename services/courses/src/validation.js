const { validateFields } = require('../../../src/shared/validation');

const fields = ['code', 'name', 'credits', 'teacher'];
const rules = {
  code: { maxLength: 30 },
  name: { maxLength: 150 },
  teacher: { maxLength: 150 },
  credits: { type: 'integer', min: 1, max: 30 },
};

function validateCourse(body) {
  return validateFields(body, fields, rules);
}

module.exports = { validateCourse };
