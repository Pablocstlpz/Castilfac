# Backend Castilfac

API REST (Express + Sequelize + MariaDB).

## Variables de entorno

La plantilla unica del proyecto esta en [`.env.example`](../.env.example) (raiz del repositorio).

### Docker Compose

Desde la raiz del repo:

```bash
cp .env.example .env
# Edita .env (dominios, claves, etc.)
docker compose up -d
```

Compose lee el `.env` de la raiz y inyecta las variables en el contenedor del backend. No hace falta un `backend/.env` en este modo (`PORT` y `DB_HOST` los fija `docker-compose.yml`).

### Desarrollo local (sin Docker)

Necesitas MariaDB accesible en tu maquina (o un contenedor solo de BD).

```bash
cp ../.env.example .env
# Ajusta al menos: DB_HOST, DB_PORT, DB_PASSWORD, URLs si usas otros puertos
cd backend
npm install
npm run dev
```

Valores habituales en `backend/.env`:

| Variable | Valor local tipico |
|----------|-------------------|
| `PORT` | `3000` |
| `DB_HOST` | `localhost` |
| `DB_PORT` | `3306` |
| `URL` | `http://localhost:3000` |
| `FRONTEND_URL` | `http://localhost:4200` (Angular `ng serve`) |

El arranque valida que existan `SECRET_KEY`, `GOOGLE_CLIENT_ID`, `FRONTEND_URL`, `DB_HOST`, `DB_USER`, `DB_PASSWORD` y `DB_DATABASE`.

## Scripts

| Comando | Descripcion |
|---------|-------------|
| `npm run dev` | Servidor con recarga (nodemon) |
| `npm start` | Servidor en produccion |
