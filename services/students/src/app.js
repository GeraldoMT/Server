const { createApp } = require('../../../src/shared/create-app');
const { createCrudRouter } = require('../../../src/shared/crud-router');
const { createPostgresRepository } = require('../../../src/shared/postgres-repository');
const { validateStudent } = require('./validation');

function createStudentsApp(repository) {
  return createApp({
    resourcePath: 'students',
    resourceName: 'students',
    router: createCrudRouter({ repository, validate: validateStudent }),
  });
}

function createStudentsRepository(pool) {
  return createPostgresRepository(
    pool,
    'students',
    ['code', 'names', 'surnames', 'email', 'career'],
  );
}

module.exports = { createStudentsApp, createStudentsRepository };
