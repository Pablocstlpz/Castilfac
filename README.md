<div align="center">

<img src="frontend/public/img/Logo-castilfac.png" alt="Castilfac" width="120">

# Castilfac

**SaaS multi-empresa de presupuestos, pedidos y fabricación para talleres de carpintería metálica, aluminio y cristal.**

[![CI](https://github.com/Pablocstlpz/Castilfac/actions/workflows/ci.yml/badge.svg)](https://github.com/Pablocstlpz/Castilfac/actions/workflows/ci.yml)
![Angular](https://img.shields.io/badge/Angular_21-DD0031?logo=angular&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js_22-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?logo=express&logoColor=white)
![MariaDB](https://img.shields.io/badge/MariaDB-003545?logo=mariadb&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-635BFF?logo=stripe&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

[**Demo en vivo**](https://castilfac.pablosrv.com) · [Arquitectura](#arquitectura) · [Arrancar en local](#arrancar-en-local) · [Autor](#autor)

</div>

---

> Proyecto Final del Grado Superior en Desarrollo de Aplicaciones Web (DAW, 2026). Es una aplicación de demostración: no hay actividad comercial real detrás.

## El problema

En un taller familiar de carpintería metálica, un presupuesto pasaba de la oficina al taller en papel y por teléfono: precios de material desactualizados, cálculos de merma a mano y operarios cortando sin saber qué pedido era prioritario.

Castilfac digitaliza ese flujo de punta a punta:

1. **La oficina** da de alta clientes, mantiene el catálogo de materiales con su precio y su porcentaje de merma, y monta presupuestos por elementos (ventanas, puertas, mamparas…). El coste se calcula solo a partir de las medidas.
2. **El presupuesto aceptado** se convierte en pedido y se asigna a un operario.
3. **El operario**, desde su panel (pensado para móvil), ve sus pedidos pendientes y descarga la **hoja de fabricación en PDF** con el despiece y las cantidades de material, y marca el pedido como fabricado.
4. **El administrador** sigue cobros y márgenes en el panel de finanzas.

Cada empresa paga su suscripción con **Stripe** (con 14 días de prueba) y sus datos están aislados del resto de empresas de la plataforma.

## Demo

| Rol | Email | Contraseña |
|---|---|---|
| Administrador | `admin@demo.com` | `Demo1234!` |
| Operario | `operario@demo.com` | `Demo1234!` |

Entra en [castilfac.pablosrv.com](https://castilfac.pablosrv.com) con cualquiera de estas cuentas. Están protegidas: no se pueden editar, borrar ni recuperar su contraseña. La demo trae 10 clientes, 17 materiales, presupuestos en todos los estados y pedidos en distintas fases de fabricación y cobro, y se restaura cada noche.

En la demo pública están desactivados el registro de empresas y la recuperación de contraseña (`MODO_DEMO=true`), así que no envía ningún correo. En local vienen activados.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/admin-inicio.webp" alt="Panel de control del administrador"></td>
    <td width="50%"><img src="docs/screenshots/presupuesto-editar.webp" alt="Editor de presupuestos con cálculo de mermas"></td>
  </tr>
  <tr>
    <td align="center"><sub>Panel de control del administrador</sub></td>
    <td align="center"><sub>Presupuesto: el coste se calcula a partir de medidas, unidad y merma de cada material</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/finanzas.webp" alt="Resumen financiero"></td>
    <td width="50%"><img src="docs/screenshots/catalogo.webp" alt="Catálogo de materiales y precios"></td>
  </tr>
  <tr>
    <td align="center"><sub>Finanzas: cobrado y pendiente por pedido</sub></td>
    <td align="center"><sub>Catálogo de materiales con precio base, PVP y merma</sub></td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/operario-movil.webp" alt="Panel del operario en móvil" width="280">
  <br><sub>Panel del operario en el móvil: hoja de fabricación en PDF y cierre del pedido</sub>
</p>

## Funcionalidades

- **Multi-tenant**: una sola base de datos da servicio a varias empresas, aisladas por `empresa_id` en cada consulta.
- **Tres roles**: `superadmin` (plataforma), `admin` (empresa) y `operario` (taller), con autorización en el backend y *guards* en el frontend.
- **Presupuestos** con elementos y materiales, cálculo automático por metro lineal, metro cuadrado o unidad, mermas, márgenes, descuentos, y precios congelados en el momento de presupuestar.
- **Catálogo y precios** por empresa con **historial de cambios** de precio base y PVP.
- **Pedidos** con asignación a operario, estado de fabricación, pagos e historial.
- **Hoja de fabricación en PDF** generada en el navegador (jsPDF).
- **Suscripciones con Stripe Checkout** y webhook firmado, más un periodo de prueba.
- **Autenticación** con email y contraseña o con **Google**, verificación de email y recuperación de contraseña por correo.
- **Internacionalización** español/inglés (ngx-translate) y diseño *responsive* con modo oscuro.

## Arquitectura

```mermaid
flowchart LR
    subgraph Cliente
        SPA["Angular 21 SPA<br/>Material + Tailwind<br/>ngx-translate"]
    end
    subgraph API["API REST · Express 5"]
        MW["helmet · CORS · rate limit<br/>JWT · rol · suscripción"]
        CTRL["Controladores<br/>+ checks multi-tenant"]
        ORM["Sequelize 6"]
        MW --> CTRL --> ORM
    end
    DB[("MariaDB")]
    STRIPE["Stripe"]
    GOOGLE["Google OAuth"]
    SMTP["SMTP"]

    SPA -- "HTTPS + Bearer JWT" --> MW
    ORM --> DB
    CTRL -- "Checkout" --> STRIPE
    STRIPE -- "Webhook firmado" --> MW
    CTRL -- "verifica idToken" --> GOOGLE
    CTRL -- "verificación / reset" --> SMTP
```

| Capa | Tecnología |
|---|---|
| Frontend | Angular 21 (standalone components, signals, lazy routes), Angular Material, Tailwind CSS 4, ngx-translate, jsPDF, SweetAlert2 |
| Backend | Node.js 22, Express 5, Sequelize 6, express-validator, helmet, express-rate-limit, bcrypt, jsonwebtoken |
| Datos | MariaDB 10.11 |
| Integraciones | Stripe (Checkout + webhooks), Google Identity, Nodemailer |
| Infraestructura | Docker y docker compose, nginx (SPA), servidor propio (Linux ARM) con despliegue automático desde GitHub |

### Decisiones técnicas

- **Aislamiento multi-tenant en el backend, nunca en el cliente.** El `empresa_id` sale siempre del JWT, nunca del cuerpo de la petición. Los helpers de [`utils/tenant.js`](backend/src/utils/tenant.js) comprueban la pertenencia de cada recurso. Si el recurso es de otra empresa se responde **404** y no 403, para no revelar que el id existe.
- **JWT de vida corta + refresh token.** El access token dura 15 minutos y el refresh token 7 días, firmados con secretos distintos. El interceptor de Angular renueva la sesión de forma transparente.
- **Ningún secreto en claro en la base de datos.** Las contraseñas se guardan con bcrypt (coste 12). Los tokens de verificación y de recuperación se guardan como hash SHA-256: el valor en claro solo viaja por email, caduca y es de un solo uso.
- **El estado de la suscripción solo lo cambia Stripe.** El cliente no puede enviar `suscripcion_activa`. Solo el webhook, con la firma verificada sobre el *raw body*, activa una suscripción.
- **Logger con redacción.** [`utils/logger.js`](backend/src/utils/logger.js) elimina contraseñas, hashes y tokens antes de escribir en consola.
- **Precios congelados.** Un presupuesto guarda el precio de cada material en el momento de crearlo, así que un cambio posterior del catálogo no altera presupuestos ya enviados.

## Estructura del repositorio

```
.
├── backend/                 API REST (Express + Sequelize)
│   ├── src/
│   │   ├── routes/          definición de endpoints y middlewares por ruta
│   │   ├── controllers/     lógica de negocio
│   │   ├── models/          modelos Sequelize y asociaciones
│   │   ├── middlewares/     auth (JWT/rol), suscripción, rate limit
│   │   ├── validators/      express-validator
│   │   └── utils/           multi-tenant, seguridad, logger, regex
│   ├── scripts/             inicialización de la base de datos y datos demo
│   └── tests/               tests de integración (Vitest + Supertest)
├── frontend/                SPA Angular (ver frontend/README.md)
├── docker-compose.yml       MariaDB + API + frontend
└── .env.example             plantilla de configuración
```

## Arrancar en local

### Con Docker (recomendado)

Requisitos: Docker con docker compose.

```bash
git clone https://github.com/Pablocstlpz/Castilfac.git
cd Castilfac
cp .env.example .env
docker compose up -d --build
```

- Frontend: http://localhost:8080
- API: http://localhost:3000/api

Con `DB_SYNC=true` (valor de `.env.example`) la API crea las tablas al arrancar. Para cargar los datos demo (empresa, catálogo, clientes, presupuestos y pedidos):

```bash
docker compose exec backend npm run db:init
```

Para devolver la demo a su estado inicial (borra **todos** los datos): `docker compose exec -e CONFIRMAR_RESET=si backend npm run db:reset`.

Después entra con `admin@demo.com` u `operario@demo.com`. La contraseña es la de `SEED_DEMO_PASSWORD` o, si no la defines, la de por defecto de [`seed-demo.js`](backend/scripts/seed-demo.js).

Stripe, Google y el envío de correos necesitan credenciales propias en `.env` (las claves de modo test de Stripe son gratuitas). Sin ellas, el resto de la aplicación funciona.

### Sin Docker

Requisitos: Node.js 22 y una instancia de MariaDB.

```bash
cp .env.example backend/.env      # ajusta DB_HOST, DB_USER, DB_PASSWORD...
cd backend && npm ci && npm run db:init && npm run dev
cd ../frontend && npm ci && npm start   # http://localhost:4200
```

## Tests

**95 tests de integración** (Vitest + Supertest) contra un **MariaDB real**, no contra mocks de la base de datos. Cada fichero recrea el esquema y monta dos empresas con su admin y su operario para comprobar el aislamiento entre ellas:

| Área | Qué se comprueba |
|---|---|
| Autenticación | login, tokens caducados o firmados con otra clave, `alg: none`, refresh token usado como access token |
| Multi-tenant | un admin no puede leer, editar ni borrar clientes, presupuestos, pedidos, usuarios ni la ficha de otra empresa |
| Escalada de privilegios | un admin no puede crear ni promocionar superadmins, ni mover usuarios a otra empresa |
| Roles | el operario solo ve y cierra los pedidos que tiene asignados |
| Stripe | webhook con firma ausente, falsa o válida; una empresa con la prueba caducada puede pagar |
| Flujo completo | cliente → presupuesto → pedido → fabricado |

```bash
docker run -d --name castilfac-test-db -p 3307:3306 \
  -e MARIADB_ROOT_PASSWORD=test -e MARIADB_DATABASE=castilfac_test \
  -e MARIADB_USER=castilfac -e MARIADB_PASSWORD=test mariadb:10.11
cd backend && npm ci && npm test && npm run lint
```

El CI de GitHub Actions ejecuta lint y tests del backend, la build del frontend y la de las imágenes Docker en cada push.

## Limitaciones conocidas y siguientes pasos

Lo que haría a continuación, por orden de prioridad:

- **Ciclo de vida completo de la suscripción.** Ahora solo se procesa `checkout.session.completed`. Faltan `customer.subscription.deleted` e `invoice.payment_failed` para desactivar una suscripción cancelada o impagada.
- **Revocación de sesiones.** El refresh token es *stateless*. Un `token_version` por usuario permitiría invalidar sesiones al cambiar la contraseña.
- **Migraciones versionadas** (Umzug o sequelize-cli) en lugar de `sequelize.sync()` para evolucionar el esquema en producción.
- Ampliar los tests al frontend (componentes y guards) y añadir tests end-to-end con Playwright.

## Autor

**Pablo M. Del Castillo López**, Full Stack Developer (Automatización e IA) en Indra Group.

[Portfolio](https://portfolio.pablosrv.com) · [LinkedIn](https://www.linkedin.com/in/pablo-m-del-castillo-l%C3%B3pez-5145aa3b8) · [GitHub](https://github.com/Pablocstlpz)

## Licencia

[MIT](LICENSE)
