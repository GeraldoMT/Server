function createPostgresRepository(pool, tableName, fields) {
  const columns = fields.join(', ');
  const placeholders = fields.map((_, index) => `$${index + 1}`).join(', ');

  return {
    async create(data) {
      const values = fields.map((field) => data[field]);
      const result = await pool.query(
        `INSERT INTO ${tableName} (${columns}) VALUES (${placeholders}) RETURNING *`,
        values,
      );
      return result.rows[0];
    },

    async list() {
      const result = await pool.query(`SELECT * FROM ${tableName} ORDER BY id`);
      return result.rows;
    },

    async findById(id) {
      const result = await pool.query(`SELECT * FROM ${tableName} WHERE id = $1`, [id]);
      return result.rows[0] || null;
    },

    async update(id, data) {
      const assignments = fields.map((field, index) => `${field} = $${index + 1}`).join(', ');
      const values = fields.map((field) => data[field]);
      values.push(id);
      const result = await pool.query(
        `UPDATE ${tableName} SET ${assignments} WHERE id = $${values.length} RETURNING *`,
        values,
      );
      return result.rows[0] || null;
    },

    async delete(id) {
      const result = await pool.query(`DELETE FROM ${tableName} WHERE id = $1 RETURNING id`, [id]);
      return result.rowCount > 0;
    },
  };
}

module.exports = { createPostgresRepository };
