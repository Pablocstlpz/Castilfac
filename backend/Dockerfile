FROM node:22-alpine

WORKDIR /app
ENV NODE_ENV=production

# Primero solo los manifiestos de dependencias para aprovechar la cache de capas
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY src ./src
COPY scripts ./scripts

# No ejecutar como root dentro del contenedor
USER node

EXPOSE 3000
CMD ["node", "src/server.js"]
