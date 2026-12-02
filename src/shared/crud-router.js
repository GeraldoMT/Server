const express = require('express');
const { HttpError } = require('./http-error');

function parseId(value) {
  if (!/^[1-9]\d*$/.test(value)) {
    throw new HttpError(400, 'El ID debe ser un entero positivo.');
  }
  return value;
}

function createCrudRouter({ repository, validate }) {
  const router = express.Router();

  router.post('/', async (req, res) => {
    const item = await repository.create(validate(req.body));
    res.status(201).json(item);
  });

  router.get('/', async (_req, res) => {
    res.json(await repository.list());
  });

  router.get('/:id', async (req, res) => {
    const item = await repository.findById(parseId(req.params.id));
    if (!item) {
      throw new HttpError(404, 'No se encontró el registro solicitado.');
    }
    res.json(item);
  });

  router.put('/:id', async (req, res) => {
    const item = await repository.update(parseId(req.params.id), validate(req.body));
    if (!item) {
      throw new HttpError(404, 'No se encontró el registro solicitado.');
    }
    res.json(item);
  });

  router.delete('/:id', async (req, res) => {
    const deleted = await repository.delete(parseId(req.params.id));
    if (!deleted) {
      throw new HttpError(404, 'No se encontró el registro solicitado.');
    }
    res.status(204).end();
  });

  return router;
}

module.exports = { createCrudRouter };
