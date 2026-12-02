const { validateFields } = require('../../../src/shared/validation');

const fields = ['code', 'names', 'surnames', 'email', 'career'];
const rules = {
  code: { maxLength: 30 },
  names: { maxLength: 120 },
  surnames: { maxLength: 120 },
  email: { maxLength: 254 },
  career: { maxLength: 150 },
  emailFormat: true,
};

function validateStudent(body) {
  return validateFields(body, fields, rules);
}

module.exports = { validateStudent };
