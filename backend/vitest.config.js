import { defineConfig } from "vitest/config";

//entorno de test: se aplica ANTES de que cargue src/config.js, asi que dotenv no pisa nada.
//Los valores de BD se pueden sobreescribir desde el shell o el CI (ver tests/README.md);
//los demas son claves falsas: ningun test toca Stripe, Google ni SMTP de verdad.
const e = process.env;

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.js"],
    setupFiles: ["tests/setup.js"],
    //todos los ficheros comparten UNA base de datos (se recrea en cada fichero): nada de paralelismo
    fileParallelism: false,
    testTimeout: 20000,
    hookTimeout: 60000,
    env: {
      NODE_ENV: "test",
      DB_HOST: e.DB_HOST || "127.0.0.1",
      DB_PORT: e.DB_PORT || "3307",
      DB_USER: e.DB_USER || "castilfac",
      DB_PASSWORD: e.DB_PASSWORD || "test",
      DB_DATABASE: e.DB_DATABASE || "castilfac_test",
      SECRET_KEY: "test-secret-access-no-usar-en-produccion",
      REFRESH_SECRET_KEY: "test-secret-refresh-distinta-de-la-anterior",
      GOOGLE_CLIENT_ID: "test-client-id.apps.googleusercontent.com",
      FRONTEND_URL: "http://localhost:4200",
      URL: "http://localhost:3000",
      STRIPE_SECRET_KEY: "sk_test_dummy_sin_red",
      STRIPE_WEBHOOK_SECRET: "whsec_test_dummy",
      DEMO_EMAILS: "admin@demo.com,operario@demo.com",
    },
  },
});
