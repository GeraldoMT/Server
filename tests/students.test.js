const request = require('supertest');
const { createStudentsApp } = require('../services/students/src/app');
const { createMemoryRepository } = require('./helpers/memory-repository');

describe('Microservicio de estudiantes', () => {
  let app;

  beforeEach(() => {
    app = createStudentsApp(createMemoryRepository());
  });

  const student = {
    code: 'EST-001',
    names: 'Ana María',
    surnames: 'Pérez López',
    email: 'ana@example.com',
    career: 'Ingeniería de Software',
  };

  test('realiza el ciclo de crear, consultar, actualizar, listar y eliminar', async () => {
    const created = await request(app).post('/api/v1/students').send(student).expect(201);
    expect(created.body).toMatchObject(student);

    await request(app).get(`/api/v1/students/${created.body.id}`).expect(200, created.body);
    await request(app).get('/api/v1/students').expect(200, [created.body]);

    const updated = { ...student, career: 'Ciencia de Datos' };
    await request(app)
      .put(`/api/v1/students/${created.body.id}`)
      .send(updated)
      .expect(200)
      .then(({ body }) => expect(body.career).toBe(updated.career));

    await request(app).delete(`/api/v1/students/${created.body.id}`).expect(204);
    await request(app).get(`/api/v1/students/${created.body.id}`).expect(404);
  });

  test('rechaza correo inválido y campos no permitidos', async () => {
    await request(app)
      .post('/api/v1/students')
      .send({ ...student, email: 'correo-invalido', admin: true })
      .expect(400);
  });
});
