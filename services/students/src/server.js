require('dotenv').config();

const { Pool } = require('pg');
const { createStudentsApp, createStudentsRepository } = require('./app');

const port = Number(process.env.STUDENTS_PORT || 3001);
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const app = createStudentsApp(createStudentsRepository(pool));

const server = app.listen(port, () => {
  console.log(`Microservicio de estudiantes disponible en http://localhost:${port}`);
});

function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
