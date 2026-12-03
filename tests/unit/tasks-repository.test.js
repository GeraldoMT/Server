const { createTasksRepository } = require('../../services/tasks/src/repository');

describe('Repositorio unitario de tareas', () => {
  test('crea filtros combinados usando parámetros SQL', async () => {
    const pool = {
      query: jest.fn().mockResolvedValue({ rows: [] }),
    };
    const repository = createTasksRepository(pool);

    await repository.list({
      assignedUser: "ana' OR 1=1 --",
      status: 'pending',
      priority: 'high',
    });

    expect(pool.query).toHaveBeenCalledWith(
      expect.stringContaining('WHERE assigned_user = $1 AND status = $2 AND priority = $3'),
      ["ana' OR 1=1 --", 'pending', 'high'],
    );
  });

  test('usa valores parametrizados al crear una tarea', async () => {
    const pool = {
      query: jest.fn().mockResolvedValue({ rows: [{ id: 1 }] }),
    };
    const repository = createTasksRepository(pool);

    await repository.create({
      title: 'Tarea',
      description: 'Detalle',
      priority: 'low',
      status: 'pending',
      assignedUser: 'ana',
    });

    expect(pool.query).toHaveBeenCalledWith(
      expect.stringContaining('VALUES ($1, $2, $3, $4, $5)'),
      ['Tarea', 'Detalle', 'low', 'pending', 'ana'],
    );
  });
});
