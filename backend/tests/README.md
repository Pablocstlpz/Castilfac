# Tests del backend

Tests de integración con **Vitest + Supertest** contra una **MariaDB real** (nada de mocks de base de datos):
la app Express se importa en memoria (`src/app.js`, sin `listen`) y cada petición pasa por los middlewares,
validadores, controladores y Sequelize reales.

## Cómo ejecutarlos

```bash
# 1) una MariaDB de usar y tirar (puerto 3307 para no chocar con la tuya)
docker run -d --name castilfac-test-db \
  -e MARIADB_ROOT_PASSWORD=test -e MARIADB_DATABASE=castilfac_test \
  -e MARIADB_USER=castilfac -e MARIADB_PASSWORD=test \
  -p 3307:3306 mariadb:10.11

# 2) dependencias y tests (desde backend/)
npm ci
npm test

# 3) limpieza
docker rm -f castilfac-test-db
```

## Variables de entorno

`vitest.config.js` define valores por defecto que coinciden con el contenedor de arriba; se pueden
sobreescribir desde el shell o el CI (así lo hace `.github/workflows/ci.yml`).

| Variable | Por defecto | Notas |
|----------|-------------|-------|
| `DB_HOST` | `127.0.0.1` | |
| `DB_PORT` | `3307` | |
| `DB_USER` | `castilfac` | |
| `DB_PASSWORD` | `test` | |
| `DB_DATABASE` | `castilfac_test` | **Debe contener "test"**: los tests hacen `sync({ force: true })` y borran todas las tablas. `tests/setup.js` aborta si el nombre no lo contiene. |

El resto (`SECRET_KEY`, `STRIPE_*`, `GOOGLE_CLIENT_ID`...) son claves falsas fijadas en `vitest.config.js`.
Ningún test usa red: Stripe solo se emplea para firmar/verificar el webhook en local, el mailer está mockeado
(`vi.mock` en `tests/setup.js`) y el login con Google no se ejercita.

## Cómo está montado

- **Serie, no paralelo**: todos los ficheros comparten una base de datos, así que `fileParallelism: false`.
  Cada fichero recrea el esquema en su `beforeAll` (`crearEntorno()` en `helpers/entorno.js`), por lo que son independientes entre sí.
- **Fixtures** (`helpers/entorno.js`): dos empresas (A y B) con un admin y un operario cada una, más un segundo operario en A,
  y un cliente, presupuesto y pedido por empresa. Los JWT se firman con los helpers de la propia app.
- **Rate limit desactivado** en los tests (se mockea): todas las peticiones de supertest comparten IP y se bloquearían entre sí.

## Qué cubren

| Fichero | Qué protege |
|---------|-------------|
| `auth.test.js` | Login, 401 sin token, refresh token ≠ access token, tokens falsificados/caducados, `/auth/refresh` |
| `tenant.test.js` | Un admin de la empresa A no puede leer ni modificar clientes, presupuestos, pedidos, usuarios ni la empresa B |
| `escalada.test.js` | No se crean superadmins, el `empresa_id` del body se ignora, el registro público no regala suscripción |
| `roles.test.js` | Rutas solo-admin, el operario solo ve/cierra sus pedidos, suscripción vencida |
| `demo.test.js` | Las cuentas demo no se editan, borran ni recuperan |
| `stripe.test.js` | El webhook exige firma válida |
| `flujo.test.js` | Camino feliz: cliente → presupuesto → pedido → operario lo marca fabricado |
| `seed.test.js` | `npm run db:init` es idempotente y deja una empresa demo utilizable |
| `app.test.js` | Importar la app no abre puertos ni conecta; 404 en JSON |
