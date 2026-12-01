# Etapa 1: construccion (build) del Angular
FROM node:24-alpine AS build
WORKDIR /app

# Copiamos archivos de dependencias y los instalamos primero (cache de Docker)
COPY package*.json ./
RUN npm ci

# Configuracion de Angular a compilar: "production" (por defecto) o "docker"
# (stack local de docker compose, API en http://localhost:3000)
ARG BUILD_CONFIGURATION=production
COPY . .
RUN npm run build -- --configuration ${BUILD_CONFIGURATION}

# Etapa 2: servidor de archivos (runtime) con nginx
FROM nginx:alpine

# Copiamos nuestra configuracion de nginx (fallback de SPA, cache de assets, etc.)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copiamos los archivos del build de Angular al document root de nginx
# El proyecto se llama "ngproyecto" en angular.json, de ahi la ruta del dist
COPY --from=build /app/dist/ngproyecto/browser /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
