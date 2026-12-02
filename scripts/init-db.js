require('dotenv').config();

const fs = require('node:fs/promises');
const path = require('node:path');
const { Pool } = require('pg');

async function initializeDatabase() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL no está configurada. Copia .env.example a .env y configura la conexión.');
  }

  const schema = await fs.readFile(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8');
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });

  try {
    await pool.query(schema);
    console.log('Esquema de estudiantes y cursos creado correctamente.');
  } finally {
    await pool.end();
  }
}

initializeDatabase().catch((error) => {
  console.error('No se pudo inicializar la base de datos:', error.message);
  process.exitCode = 1;
});
