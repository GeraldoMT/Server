const { HttpError } = require('../../src/shared/http-error');
const {
  validateTask,
  validateTaskFilters,
} = require('../../services/tasks/src/validation');

describe('Validación unitaria de tareas', () => {
  test('normaliza campos de texto y permite campos requeridos válidos', () => {
    expect(validateTask({
      title: '  Preparar informe ',
      description: ' Resumen del sprint ',
      priority: 'high',
      status: 'pending',
      assignedUser: ' ana ',
    })).toEqual({
      title: 'Preparar informe',
      description: 'Resumen del sprint',
      priority: 'high',
      status: 'pending',
      assignedUser: 'ana',
    });
  });

  test('lanza error de validación para una prioridad no permitida', () => {
    expect(() => validateTask({
      title: 'Tarea',
      description: 'Descripción',
      priority: 'urgent',
      status: 'pending',
      assignedUser: 'ana',
    })).toThrow(HttpError);
  });

  test('acepta filtros combinables y rechaza filtros desconocidos', () => {
    expect(validateTaskFilters({
      assignedUser: 'ana',
      status: 'in_progress',
      priority: 'medium',
    })).toEqual({
      assignedUser: 'ana',
      status: 'in_progress',
      priority: 'medium',
    });

    expect(() => validateTaskFilters({ owner: 'ana' })).toThrow(HttpError);
  });
});
