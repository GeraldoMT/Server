const request = require('supertest');
const { createTasksApp } = require('../services/tasks/src/app');
const { createMemoryTaskRepository } = require('./helpers/memory-task-repository');

describe('API de tareas', () => {
  let app;
  const task = {
    title: 'Preparar informe',
    description: 'Reunir los resultados del sprint.',
    priority: 'high',
    status: 'pending',
    assignedUser: 'ana',
  };

  beforeEach(() => {
    app = createTasksApp(createMemoryTaskRepository());
  });

  test('permite crear, consultar, actualizar, listar y eliminar tareas', async () => {
    const created = await request(app).post('/api/v1/tasks').send(task).expect(201);
    await request(app).get(`/api/v1/tasks/${created.body.id}`).expect(200, created.body);
    await request(app).get('/api/v1/tasks').expect(200, [created.body]);

    const update = { ...task, status: 'in_progress' };
    await request(app)
      .put(`/api/v1/tasks/${created.body.id}`)
      .send(update)
      .expect(200)
      .then(({ body }) => expect(body.status).toBe('in_progress'));

    await request(app).delete(`/api/v1/tasks/${created.body.id}`).expect(204);
    await request(app).get(`/api/v1/tasks/${created.body.id}`).expect(404);
  });

  test('combina filtros por usuario, estado y prioridad', async () => {
    await request(app).post('/api/v1/tasks').send(task).expect(201);
    await request(app)
      .post('/api/v1/tasks')
      .send({ ...task, title: 'Otra tarea', assignedUser: 'luis', priority: 'low' })
      .expect(201);

    await request(app)
      .get('/api/v1/tasks')
      .query({ assignedUser: 'ana', status: 'pending', priority: 'high' })
      .expect(200)
      .then(({ body }) => {
        expect(body).toHaveLength(1);
        expect(body[0].assignedUser).toBe('ana');
      });
  });

  test('rechaza valores de prioridad, estado y filtros no soportados', async () => {
    await request(app)
      .post('/api/v1/tasks')
      .send({ ...task, priority: 'urgent' })
      .expect(400);

    await request(app)
      .get('/api/v1/tasks')
      .query({ status: 'blocked' })
      .expect(400);

    await request(app)
      .get('/api/v1/tasks')
      .query({ unknown: 'value' })
      .expect(400);
  });

  test('expone Swagger UI y el documento OpenAPI', async () => {
    await request(app)
      .get('/openapi.json')
      .expect(200)
      .then(({ body }) => {
        expect(body.openapi).toBe('3.0.3');
        expect(body.paths['/api/v1/tasks']).toBeDefined();
      });

    await request(app).get('/docs/').expect(200).expect('Content-Type', /html/);
  });
});
