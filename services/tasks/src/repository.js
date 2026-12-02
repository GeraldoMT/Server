const taskColumns = 'id, title, description, priority, status, assigned_user AS "assignedUser"';

function createTasksRepository(pool) {
  return {
    async create(task) {
      const result = await pool.query(
        `INSERT INTO tasks (title, description, priority, status, assigned_user)
         VALUES ($1, $2, $3, $4, $5) RETURNING ${taskColumns}`,
        [task.title, task.description, task.priority, task.status, task.assignedUser],
      );
      return result.rows[0];
    },

    async list(filters) {
      const clauses = [];
      const values = [];
      const columns = {
        assignedUser: 'assigned_user',
        status: 'status',
        priority: 'priority',
      };

      for (const [field, column] of Object.entries(columns)) {
        if (filters[field] !== undefined) {
          values.push(filters[field]);
          clauses.push(`${column} = $${values.length}`);
        }
      }

      const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
      const result = await pool.query(
        `SELECT ${taskColumns} FROM tasks ${where} ORDER BY id`,
        values,
      );
      return result.rows;
    },

    async findById(id) {
      const result = await pool.query(`SELECT ${taskColumns} FROM tasks WHERE id = $1`, [id]);
      return result.rows[0] || null;
    },

    async update(id, task) {
      const result = await pool.query(
        `UPDATE tasks
         SET title = $1, description = $2, priority = $3, status = $4, assigned_user = $5
         WHERE id = $6
         RETURNING ${taskColumns}`,
        [task.title, task.description, task.priority, task.status, task.assignedUser, id],
      );
      return result.rows[0] || null;
    },

    async delete(id) {
      const result = await pool.query('DELETE FROM tasks WHERE id = $1 RETURNING id', [id]);
      return result.rowCount > 0;
    },
  };
}

module.exports = { createTasksRepository };
