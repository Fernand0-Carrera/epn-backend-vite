# EPN - Aplicaciones Web: Backend con Node.js, Express 5, Vite y Vitest

Proyecto de laboratorio exclusivamente backend desarrollado con arquitectura por capas (rutas, servicios y repositorios en memoria). Incluye el gestor de **estudiantes universitarios** y el módulo autónomo de **cursos universitarios** (Paso 50).

## Requisitos

- Node.js 24 LTS o Node.js 22 (>= 22.12.0)
- npm

## Instalación

```bash
npm install
```

Para instalaciones reproducibles a partir de `package-lock.json`:

```bash
npm ci
```

## Ejecución

| Comando | Descripción |
| --- | --- |
| `npm run http` | Inicia el servidor HTTP nativo (`src/http-server.js`) en `http://127.0.0.1:3000`. |
| `npm run dev` | Inicia la API Express en modo observación (`node --watch src/server.js`). |
| `npm start` | Inicia la API Express en modo normal (`node src/server.js`). |
| `npm test` | Ejecuta toda la suite de pruebas con Vitest. |
| `npm run test:watch` | Ejecuta Vitest en modo observación. |
| `npm run coverage` | Ejecuta las pruebas y genera el reporte de cobertura (texto y `coverage/index.html`). |

## Estructura del proyecto

```text
epn-backend-vite/
├── src/
│   ├── http-server.js
│   ├── app.js
│   ├── server.js
│   ├── routes/
│   │   ├── estudiantes.routes.js
│   │   └── cursos.routes.js
│   ├── services/
│   │   ├── estudiantes.service.js
│   │   └── cursos.service.js
│   └── repositories/
│       ├── estudiantes.repository.js
│       └── cursos.repository.js
├── tests/
│   ├── estudiantes.unit.test.js
│   ├── estudiantes.api.test.js
│   ├── cursos.unit.test.js
│   └── cursos.api.test.js
├── vite.config.js
├── package.json
└── .gitignore
```

## Endpoints de la API

### Salud
- `GET /salud` → `200 OK` (`{"estado":"OK"}`)

### Estudiantes (`/api/estudiantes`)
- `GET /api/estudiantes` → `200 OK`
- `GET /api/estudiantes/:id` → `200 OK` | `400` | `404`
- `POST /api/estudiantes` → `201 Created` (`Location: /api/estudiantes/:id`) | `400` | `409`
- `PUT /api/estudiantes/:id` → `200 OK` | `400` | `404` | `409`
- `DELETE /api/estudiantes/:id` → `204 No Content` | `400` | `404`

### Cursos (`/api/cursos`)
- `GET /api/cursos` → `200 OK`
- `GET /api/cursos/:id` → `200 OK` | `400` | `404`
- `POST /api/cursos` → `201 Created` (`Location: /api/cursos/:id`) | `400` | `409`
- `PUT /api/cursos/:id` → `200 OK` | `400` | `404` | `409`
- `DELETE /api/cursos/:id` → `204 No Content` | `400` | `404`

**Reglas de negocio de cursos:**
- **RC01**: Código de curso único (normalizado a mayúsculas; duplicado responde `409`).
- **RC02**: Nombre mínimo de 5 caracteres (`400`).
- **RC03**: Créditos enteros de 1 a 6 (`400`).
- **RC04**: Cupo entero de 5 a 40 (`400`).
- **RC05 / RC06**: Actualizar o eliminar un curso inexistente responde `404`.

## Pruebas manuales de `/api/cursos`

Con el servidor ejecutándose (`npm run dev`):

```bash
# Crear curso (esperado: 201 Created, Location: /api/cursos/1)
curl -i -X POST http://127.0.0.1:3000/api/cursos \
  -H "Content-Type: application/json" \
  -d '{"codigo":"AW001","nombre":"Aplicaciones Web","creditos":3,"cupo":30}'

# Listar cursos (esperado: 200 OK)
curl -i http://127.0.0.1:3000/api/cursos

# Consultar curso por ID (esperado: 200 OK / 404 si no existe)
curl -i http://127.0.0.1:3000/api/cursos/1
curl -i http://127.0.0.1:3000/api/cursos/999

# Actualizar curso (esperado: 200 OK)
curl -i -X PUT http://127.0.0.1:3000/api/cursos/1 \
  -H "Content-Type: application/json" \
  -d '{"codigo":"AW001","nombre":"Arquitectura Web","creditos":4,"cupo":25}'

# Código duplicado (esperado: 409 Conflict)
curl -i -X POST http://127.0.0.1:3000/api/cursos \
  -H "Content-Type: application/json" \
  -d '{"codigo":"aw001","nombre":"Aplicaciones Web","creditos":3,"cupo":30}'

# Validación inválida (esperado: 400 Bad Request)
curl -i -X POST http://127.0.0.1:3000/api/cursos \
  -H "Content-Type: application/json" \
  -d '{"codigo":"BD01","nombre":"Web","creditos":7,"cupo":2}'

# Eliminar curso (esperado: 204 No Content; repetición: 404 Not Found)
curl -i -X DELETE http://127.0.0.1:3000/api/cursos/1
curl -i http://127.0.0.1:3000/api/cursos/1
```

## Evidencias de pruebas automatizadas y cobertura

Ejecución verificada de `npm run coverage`:

```text
 ✓ tests/estudiantes.unit.test.js (24 tests)
 ✓ tests/cursos.unit.test.js (33 tests)
 ✓ tests/cursos.api.test.js (12 tests)
 ✓ tests/estudiantes.api.test.js (16 tests)

 Test Files  4 passed (4)
      Tests  85 passed (85)

File                      | % Stmts | % Branch | % Funcs | % Lines
--------------------------|---------|----------|---------|--------
All files                 |    94.4 |    88.73 |     100 |   97.18
 src/app.js               |   78.26 |       50 |     100 |      80
 src/repositories/*       |   90.47 |       50 |     100 |     100
 src/routes/cursos.routes |     100 |      100 |     100 |     100
 src/routes/estudiantes.* |     100 |      100 |     100 |     100
 src/services/cursos.*    |     100 |      100 |     100 |     100
 src/services/estudiantes |     100 |      100 |     100 |     100
```
