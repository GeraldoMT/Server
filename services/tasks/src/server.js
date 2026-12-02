require('dotenv').config();

const { Pool } = require('pg');
const { createTasksApp, createTasksRepository } = require('./app');

const port = Number(process.env.TASKS_PORT || 3003);
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const app = createTasksApp(createTasksRepository(pool));

const server = app.listen(port, () => {
  console.log(`API de tareas disponible en http://localhost:${port}`);
});

function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
