const request = require('supertest');
const { createCoursesApp } = require('../services/courses/src/app');
const { createMemoryRepository } = require('./helpers/memory-repository');

describe('Microservicio de cursos', () => {
  let app;

  beforeEach(() => {
    app = createCoursesApp(createMemoryRepository());
  });

  const course = {
    code: 'CUR-101',
    name: 'Introducción a la programación',
    credits: 4,
    teacher: 'Luis Gómez',
  };

  test('realiza el ciclo de crear, consultar, actualizar, listar y eliminar', async () => {
    const created = await request(app).post('/api/v1/courses').send(course).expect(201);
    expect(created.body).toMatchObject(course);

    await request(app).get(`/api/v1/courses/${created.body.id}`).expect(200, created.body);
    await request(app).get('/api/v1/courses').expect(200, [created.body]);

    const updated = { ...course, credits: 5 };
    await request(app)
      .put(`/api/v1/courses/${created.body.id}`)
      .send(updated)
      .expect(200)
      .then(({ body }) => expect(body.credits).toBe(updated.credits));

    await request(app).delete(`/api/v1/courses/${created.body.id}`).expect(204);
    await request(app).get(`/api/v1/courses/${created.body.id}`).expect(404);
  });

  test('rechaza créditos fuera del rango permitido', async () => {
    await request(app)
      .post('/api/v1/courses')
      .send({ ...course, credits: 0 })
      .expect(400);
  });
});
