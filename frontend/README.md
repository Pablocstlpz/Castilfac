# CastilFac · Frontend

Cliente web de CastilFac, una aplicación de presupuestos, pedidos y facturación para talleres de carpintería metálica, aluminio y cristal. Es un proyecto de demostración (TFG de Grado Superior DAW, 2026). Para la descripción completa del proyecto, la arquitectura y el backend, consulta el [README principal](../README.md).

## Stack

- Angular 21, componentes standalone, rutas con carga perezosa (`loadComponent`) y signals en los componentes.
- Angular Material (componentes y tema en `src/material-theme.scss`) y Tailwind CSS 4 (`src/styles.css`).
- Internacionalización con `@ngx-translate` (español e inglés): `public/i18n/es.json` y `public/i18n/en.json`.
- Autenticación con interceptor JWT (access y refresh token) y guards por rol y suscripción.
- Informes PDF con jsPDF, avisos con SweetAlert2 e iconos con Font Awesome.
- Build de navegador (SPA) servida con nginx (`Dockerfile`, `nginx.conf`).

## Ejecutar en local

Requisitos: Node.js 22 o superior (el `Dockerfile` usa Node 24) y la API del backend en marcha.

```bash
npm ci
npm start        # http://localhost:4200
```

La URL de la API se define en `src/environments/`:

- `environment.development.ts`: lo usa `npm start` (`apiUrl: http://localhost:3000/api`).
- `environment.ts`: lo usa el build de producción (`fileReplacements` en `angular.json`).

Ambos incluyen `demoEmails`, las cuentas de demostración que no se pueden editar ni borrar desde la gestión de personal.

## Build y pruebas

```bash
npm run build -- --configuration production   # salida en dist/ngproyecto/browser
npm test
```

## Estructura

```
src/
├── app/
│   ├── components/
│   │   ├── enlaces-generales/   # páginas públicas: welcome, features, planes, contacto, legales...
│   │   ├── partes-html/         # cabecera, footer y spinner compartidos
│   │   ├── login-iniciarsesion/ registro-creacion/ restablecer-password/ registro-verificacion/
│   │   ├── inicioadmin/         # panel admin: clientes, presupuestos, pedidos, catálogo, finanzas, personal
│   │   ├── iniciooperario/      # panel del operario
│   │   ├── iniciosuperadmin/    # panel de superadmin
│   │   ├── stripe-pagos/ nopermitir/ sesioncerrada/ verificacion-perfil/
│   ├── services/                # acceso a la API (HTTP), autenticación, PDF, idioma
│   ├── interfaces/              # modelos TypeScript
│   ├── guards/                  # auth, rol y suscripción
│   ├── interceptors/            # JWT y refresco de token
│   ├── shared/                  # utilidades (regex de validación)
│   ├── app.routes.ts            # rutas
│   └── app.config.ts
├── environments/                # configuración por entorno
└── main.ts, styles.css, material-theme.scss
public/
├── i18n/                        # traducciones es.json / en.json
└── img/                         # logo
```
