# Backend Castilfac

API REST del SaaS multiempresa Castilfac. Documentación general del proyecto en el [README principal](../README.md).

## Stack

- **Node.js 22** (ES modules) y **Express 5**
- **Sequelize 6** sobre **MariaDB 10.11** (driver `mysql2`)
- Autenticación con **JWT** (access token de 15 min + refresh token de 7 días, con claves distintas) y login con Google
- Validación con `express-validator`, `helmet`, CORS con lista blanca y rate limit en los endpoints sensibles
- **Stripe** (Checkout + webhook firmado) y **Nodemailer** para los correos
- Tests con **Vitest + Supertest**, lint con **ESLint 9**

## Estructura

```
src/
  app.js            construye la app Express (sin listen ni conexión a BD: se puede importar en tests)
  server.js         punto de entrada: valida config, conecta a la BD, DB_SYNC opcional y listen
  config.js         variables de entorno (.env)
  data/             conexión Sequelize (db.js) y creación del esquema (schema.js)
  models/           modelos y asociaciones
  routes/ controllers/ validators/ middlewares/ utils/
scripts/
  init-db.js        npm run db:init: crea tablas y siembra los datos demo
  seed-demo.js      dataset de demostración (idempotente)
tests/              tests de integración (ver tests/README.md)
```

## Puesta en marcha en local

Necesitas una MariaDB. Si no tienes una, levanta solo la base de datos con Docker:

```bash
docker run -d --name castilfac-db -e MARIADB_ROOT_PASSWORD=cambia-esta-clave \
  -e MARIADB_DATABASE=castilfac -e MARIADB_USER=castilfac -e MARIADB_PASSWORD=cambia-esta-clave \
  -p 3306:3306 mariadb:10.11

cd backend
cp ../.env.example .env      # ajusta DB_HOST/DB_PORT y las claves
npm ci
npm run db:init              # crea las tablas y carga los datos demo
npm run dev                  # http://localhost:3000
```

Con `docker compose up -d --build` desde la raíz se levanta el stack completo (MariaDB + API + frontend); allí `DB_SYNC=true` en el `.env` crea las tablas en el primer arranque y `docker compose exec backend npm run db:init` carga la demo (con otra contraseña: `docker compose exec -e SEED_DEMO_PASSWORD=... backend npm run db:init`).

### Datos demo (`npm run db:init`)

Sincroniza el esquema (solo crea las tablas que faltan: nunca altera ni borra) y siembra, de forma **idempotente**, la empresa *Aluminios y Cristales Demo* con suscripción activa, dos usuarios, catálogo de materiales con precios y mermas, dos clientes, un presupuesto aprobado y un pedido en fabricación asignado al operario.

| Usuario | Rol | Contraseña |
|---------|-----|------------|
| `admin@demo.com` | admin | `SEED_DEMO_PASSWORD` (por defecto `Demo1234!`) |
| `operario@demo.com` | operario | `SEED_DEMO_PASSWORD` (por defecto `Demo1234!`) |

Estas dos cuentas quedan protegidas contra edición y borrado mientras estén en `DEMO_EMAILS`.

## Variables de entorno

Plantilla completa en [`../.env.example`](../.env.example). Las marcadas como obligatorias se validan al arrancar (`validarConfig` en `src/config.js`): si falta alguna el proceso termina con un mensaje claro.

| Variable | Obligatoria | Por defecto | Descripción |
|----------|:-----------:|-------------|-------------|
| `PORT` | no | `3000` | Puerto HTTP de la API |
| `DB_HOST` | sí | | Host de MariaDB (en compose lo fija el servicio `mariadb`) |
| `DB_PORT` | no | `3306` | Puerto de MariaDB |
| `DB_USER` | sí | | Usuario de la BD |
| `DB_PASSWORD` | sí | | Contraseña de la BD |
| `DB_DATABASE` | sí | | Nombre de la base de datos |
| `DB_SYNC` | no | `false` | `true` crea las tablas que falten al arrancar (`sequelize.sync()` plano, nunca `alter`/`force`) |
| `URL` | no | | URL pública de la API (se usa en el enlace de verificación del email) |
| `FRONTEND_URL` | sí | | Origen permitido por CORS y base de los enlaces de los correos |
| `SECRET_KEY` | sí | | Clave para firmar los access tokens |
| `REFRESH_SECRET_KEY` | sí | | Clave de los refresh tokens; **debe ser distinta** de `SECRET_KEY` |
| `GOOGLE_CLIENT_ID` | sí | | Client ID de Google Identity Services (login con Google) |
| `EMAIL_USER` / `EMAIL_PASS` | no | | Cuenta SMTP para verificación y recuperación de contraseña |
| `STRIPE_SECRET_KEY` | sí | | Clave secreta de Stripe (`sk_test_...`) |
| `STRIPE_WEBHOOK_SECRET` | no | | Secreto de firma del webhook (`whsec_...`); sin él el webhook rechaza todo |
| `DEMO_EMAILS` | no | `admin@demo.com,operario@demo.com` | Cuentas protegidas contra edición, borrado y recuperación de contraseña |
| `MODO_DEMO` | no | `false` (`true` en `docker-compose.yml`) | Demo pública: cierra el registro, la recuperación de contraseña y el reenvío de verificación con 403 `DEMO_DESACTIVADO`, así que no se envía ningún correo |
| `SEED_DEMO_PASSWORD` | no | `Demo1234!` | Contraseña de las cuentas demo (solo `db:init`); debe cumplir la política fuerte |

## Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor con recarga (nodemon) |
| `npm start` | Servidor (`node src/server.js`) |
| `npm run db:init` | Crea las tablas que falten y siembra los datos demo |
| `npm test` | Tests de integración (necesitan MariaDB, ver abajo) |
| `npm run test:watch` | Tests en modo watch |
| `npm run lint` | ESLint |

## Endpoints

Todas las rutas cuelgan de `/api`. Salvo las marcadas como públicas exigen `Authorization: Bearer <accessToken>`. La columna *Suscr.* indica si además exigen suscripción activa o prueba vigente (si no, responden `403` con `tipo: "SUSCRIPCION_REQUERIDA"`). Todos los datos se filtran por la empresa del token; un recurso de otra empresa responde `404` (o `403` si la empresa va en la URL). El `superadmin` se salta ese filtro.

| Recurso | Endpoints | Acceso | Suscr. |
|---------|-----------|--------|:------:|
| **Autenticación** | `POST /usuarios/login`, `POST /auth/google`, `POST /auth/refresh` | público | |
| **Contraseña** | `POST /usuarios/recuperar-password`, `POST /usuarios/restablecer-password` | público | |
| **Registro** | `POST /empresas/registro`, `POST /empresas`, `POST /usuarios/registro-inicial`, `GET /empresas/verificar/:token`, `POST /empresas/reenviar-verificacion`, `GET /empresas/nif/:nif` | público | |
| **Empresas** | `GET /empresas/:id` | cualquier rol (solo la propia) | |
| | `PUT /empresas/:id` | admin (la propia) | |
| | `GET /empresas`, `DELETE /empresas/:id`, `DELETE /empresas/correo/:correo` | superadmin | |
| **Usuarios** | `GET /usuarios`, `GET /usuarios/:id`, `GET /usuarios/empresa/:empresa_id`, `POST /usuarios`, `PUT /usuarios/:id`, `DELETE /usuarios/:id` | admin | |
| | `DELETE /usuarios/correo/:correo` | superadmin | |
| **Clientes** | `GET /clientes/:empresa_id`, `GET /clientes/id/:id` | cualquier rol | sí |
| | `POST /clientes`, `PUT /clientes/:id`, `DELETE /clientes/:id` | admin | sí |
| **Presupuestos** | `GET /empresas/:id/presupuestos`, `POST /presupuestos`, `PUT /presupuestos/:id`, `PATCH /presupuestos/:id/estado` | admin | sí |
| | `GET /presupuestos/:id` | admin; operario solo si está vinculado a un pedido suyo | sí |
| **Pedidos** | `GET /pedidos/empresa/:id`, `GET /pedidos/finanzas/empresa/:id`, `GET /pedidos/cliente/:id`, `GET /pedidos/presupuesto/:id`, `POST /pedidos`, `PUT /pedidos/:id`, `DELETE /pedidos/:id` | admin | sí |
| | `GET /pedidos/:id`, `GET /pedidos/operario/:id`, `GET /pedidos/historial/operario/:id`, `PUT /pedidos/marcar-fabricado/:id` | admin; operario solo sus pedidos asignados | sí |
| | `GET /pedidos` | superadmin | sí |
| **Materiales** | `GET /materiales/empresa/:empresa_id`, `.../lista`, `.../:id` | cualquier rol | sí |
| | `POST`, `PUT`, `DELETE` y `PATCH .../:id/activo` sobre `/materiales/empresa/:empresa_id` | admin | sí |
| **Precios** | `GET /precios/:id` | cualquier rol | sí |
| | `PUT /precios/actualizar` | admin | sí |
| **Plantillas** | `GET /plantillas-producto`, `GET /plantillas-producto/empresa/:id`, `GET /plantillas-materiales/:plantilla_id` | cualquier rol | sí |
| **Historial de precios** | `GET /historialPreciosBase` | cualquier rol | |
| | `GET /historialPreciosEmpresa` | cualquier rol | sí |
| **Categorías** | `GET /categorias`, `GET /categorias/:id` | cualquier rol | |
| **Suscripción** | `GET /suscripcion/check/:empresa_id` | cualquier rol (solo la propia empresa) | |
| **Stripe** | `POST /stripe/crear-sesion`, `POST /stripe/verificar-sesion` | cualquier rol | |
| | `POST /stripe/webhook` | público, exige cabecera `stripe-signature` válida | |

## Tests

Tests de integración con Vitest + Supertest contra una **MariaDB real** (el esquema se recrea en cada fichero con `sync({ force: true })`, por eso exigen una base de datos cuyo nombre contenga `test`). No usan red: Stripe y el mailer van con claves falsas / mocks.

```bash
docker run -d --name castilfac-test-db -e MARIADB_ROOT_PASSWORD=test -e MARIADB_DATABASE=castilfac_test \
  -e MARIADB_USER=castilfac -e MARIADB_PASSWORD=test -p 3307:3306 mariadb:10.11
cd backend && npm ci && npm test
docker rm -f castilfac-test-db
```

Cubren login y tokens, aislamiento entre empresas, escalada de privilegios, permisos por rol, cuentas demo, firma del webhook de Stripe, el flujo cliente → presupuesto → pedido → fabricado y el seed. Detalle y variables de entorno en [`tests/README.md`](tests/README.md). El CI ([`../.github/workflows/ci.yml`](../.github/workflows/ci.yml)) ejecuta lint y tests con un servicio MariaDB en cada push y pull request.
