const { createApp } = require('../../../src/shared/create-app');
const { createCrudRouter } = require('../../../src/shared/crud-router');
const { createPostgresRepository } = require('../../../src/shared/postgres-repository');
const { validateCourse } = require('./validation');
const openApiDocument = require('../../../docs/openapi.json');

function createCoursesApp(repository) {
  return createApp({
    resourcePath: 'courses',
    resourceName: 'courses',
    openApiDocument,
    router: createCrudRouter({ repository, validate: validateCourse }),
  });
}

function createCoursesRepository(pool) {
  return createPostgresRepository(pool, 'courses', ['code', 'name', 'credits', 'teacher']);
}

module.exports = { createCoursesApp, createCoursesRepository };
