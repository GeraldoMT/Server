# Universidad Tecnológica XYZ — API académica

Implementación inicial de dos microservicios REST independientes con Node.js, Express y PostgreSQL:

- **Estudiantes**: `http://localhost:3001/api/v1/students`
- **Cursos**: `http://localhost:3002/api/v1/courses`

Cada servicio tiene su propio proceso, puerto, rutas y repositorio de acceso a datos. Comparten únicamente utilidades HTTP y validación. Los registros se guardan en PostgreSQL.

## Requisitos

- Node.js 18 o superior
- PostgreSQL

## Configuración

1. Instala dependencias con `npm install`.
2. Copia `.env.example` a `.env` y ajusta `DATABASE_URL` a tu servidor PostgreSQL.
3. Crea la base de datos indicada en `DATABASE_URL` (por defecto, `universidad_xyz`).
4. Crea las tablas: `npm run db:init`.
5. Inicia los servicios en terminales separadas:

   ```sh
   npm run dev:students
   npm run dev:courses
   ```

En Windows también puedes ejecutar los comandos con PowerShell. Para ejecución normal usa `npm run start:students` y `npm run start:courses`.

## API TaskFlow de tareas

El microservicio de tareas se ejecuta de forma independiente en el puerto `3003`:

```sh
npm run dev:tasks
```

Base URL: `http://localhost:3003/api/v1/tasks`. Cada tarea requiere `title`, `description`, `priority`, `status` y `assignedUser`. Las prioridades permitidas son `low`, `medium`, `high`; los estados son `pending`, `in_progress`, `completed`.

| Método | Ruta | Resultado |
|---|---|---|
| `POST` | `/api/v1/tasks` | Crea una tarea (`201`) |
| `GET` | `/api/v1/tasks` | Lista tareas |
| `GET` | `/api/v1/tasks/:id` | Consulta por ID |
| `PUT` | `/api/v1/tasks/:id` | Reemplaza todos los campos |
| `DELETE` | `/api/v1/tasks/:id` | Elimina (`204`) |

El listado acepta filtros combinables: `?assignedUser=ana&status=pending&priority=high`. El usuario asignado se representa como identificador o nombre de texto; no se incluye autenticación ni un servicio de usuarios en este alcance.

## Endpoints

Los dos microservicios ofrecen:

| Método | Ruta | Resultado |
|---|---|---|
| `POST` | `/api/v1/{students,courses}` | Crea un registro (`201`) |
| `GET` | `/api/v1/{students,courses}` | Lista registros |
| `GET` | `/api/v1/{students,courses}/:id` | Consulta por ID |
| `PUT` | `/api/v1/{students,courses}/:id` | Reemplaza todos los campos |
| `DELETE` | `/api/v1/{students,courses}/:id` | Elimina (`204`) |
| `GET` | `/health` | Comprueba que el servicio está activo |

Estudiantes: `code`, `names`, `surnames`, `email`, `career`.

Cursos: `code`, `name`, `credits` (entero de 1 a 30), `teacher`.

Los campos de `POST` y `PUT` son obligatorios. Los códigos son únicos; el correo también es único para estudiantes. La API responde `400` ante datos inválidos, `404` ante registros/rutas inexistentes y `409` ante conflictos de unicidad.

## Ejemplos

```json
{
  "code": "EST-001",
  "names": "Ana María",
  "surnames": "Pérez López",
  "email": "ana@example.com",
  "career": "Ingeniería de Software"
}
```

```json
{
  "code": "CUR-101",
  "name": "Introducción a la programación",
  "credits": 4,
  "teacher": "Luis Gómez"
}
```

## Pruebas

Ejecuta `npm test`. Las pruebas ejercitan ambos contratos HTTP sin requerir una instancia de PostgreSQL; para desarrollo y ejecución real sí se utiliza PostgreSQL.

Las pruebas unitarias se ejecutan con `npm run test:unit` y las pruebas de integración HTTP con `npm run test:integration`. La documentación OpenAPI/Swagger se encuentra en `docs/openapi.json`; al iniciar cualquiera de los servicios, abre `/docs` para explorar y probar los endpoints, o `/openapi.json` para consultar la especificación.

## Arquitectura

```text
Cliente
  ├── Servicio de estudiantes (Express :3001) ──┐
  ├── Servicio de cursos (Express :3002) ───────┼── PostgreSQL
  └── API de tareas (Express :3003) ────────────┘
```

La separación permite desplegar y escalar cada servicio por separado. Un API Gateway puede añadirse posteriormente como punto de entrada, sin cambiar los contratos de los servicios.
