require('dotenv').config();

const { Pool } = require('pg');
const { createCoursesApp, createCoursesRepository } = require('./app');

const port = Number(process.env.COURSES_PORT || 3002);
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const app = createCoursesApp(createCoursesRepository(pool));

const server = app.listen(port, () => {
  console.log(`Microservicio de cursos disponible en http://localhost:${port}`);
});

function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
