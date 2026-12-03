const express = require('express');
const { createApp } = require('../../../src/shared/create-app');
const { HttpError } = require('../../../src/shared/http-error');
const { createTasksRepository } = require('./repository');
const { validateTask, validateTaskFilters } = require('./validation');
const openApiDocument = require('../../../docs/openapi.json');

function parseId(value) {
  if (!/^[1-9]\d*$/.test(value)) {
    throw new HttpError(400, 'El ID debe ser un entero positivo.');
  }
  return value;
}

function createTasksRouter(repository) {
  const router = express.Router();

  router.post('/', async (req, res) => {
    res.status(201).json(await repository.create(validateTask(req.body)));
  });

  router.get('/', async (req, res) => {
    res.json(await repository.list(validateTaskFilters(req.query)));
  });

  router.get('/:id', async (req, res) => {
    const task = await repository.findById(parseId(req.params.id));
    if (!task) {
      throw new HttpError(404, 'No se encontró la tarea solicitada.');
    }
    res.json(task);
  });

  router.put('/:id', async (req, res) => {
    const task = await repository.update(parseId(req.params.id), validateTask(req.body));
    if (!task) {
      throw new HttpError(404, 'No se encontró la tarea solicitada.');
    }
    res.json(task);
  });

  router.delete('/:id', async (req, res) => {
    const deleted = await repository.delete(parseId(req.params.id));
    if (!deleted) {
      throw new HttpError(404, 'No se encontró la tarea solicitada.');
    }
    res.status(204).end();
  });

  return router;
}

function createTasksApp(repository) {
  return createApp({
    resourcePath: 'tasks',
    resourceName: 'tasks',
    openApiDocument,
    router: createTasksRouter(repository),
  });
}

module.exports = { createTasksApp, createTasksRepository };
