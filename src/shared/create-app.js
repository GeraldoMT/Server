const express = require('express');
const swaggerUi = require('swagger-ui-express');
const { HttpError } = require('./http-error');

function createApp({ resourcePath, router, resourceName, openApiDocument }) {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: resourceName });
  });

  app.get('/openapi.json', (_req, res) => {
    res.json(openApiDocument);
  });
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));

  app.use(`/api/v1/${resourcePath}`, router);

  app.use((_req, _res, next) => {
    next(new HttpError(404, 'La ruta solicitada no existe.'));
  });

  app.use((error, _req, res, _next) => {
    if (error instanceof HttpError) {
      return res.status(error.status).json({
        error: error.message,
        ...(error.details ? { details: error.details } : {}),
      });
    }

    if (error.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'El cuerpo JSON no tiene un formato válido.' });
    }

    if (error.code === '23505') {
      return res.status(409).json({ error: 'Ya existe un registro con ese código o correo.' });
    }

    if (error.code === '23514') {
      return res.status(400).json({ error: 'Un valor no cumple las restricciones de la base de datos.' });
    }

    console.error(`[${resourceName}] Error interno:`, error);
    return res.status(500).json({ error: 'Ocurrió un error interno.' });
  });

  return app;
}

module.exports = { createApp };
