//se ejecuta antes de cada fichero de test
import { vi } from "vitest";

//seguro anti-desastre: los tests hacen sequelize.sync({ force: true }), que BORRA todas las tablas.
//solo se permite contra una base de datos cuyo nombre contenga "test"
if (!/test/i.test(process.env.DB_DATABASE ?? "")) {
  throw new Error(
    `Los tests recrean el esquema y borran datos: DB_DATABASE ("${process.env.DB_DATABASE}") debe contener "test" (p. ej. castilfac_test).`,
  );
}

//el mailer nunca debe enviar correos reales; los tests comprueban si se ha llamado
vi.mock("../src/mailer.js", () => ({
  enviarEmailVerificacion: vi.fn(),
  enviarEmailRecuperacion: vi.fn(),
  enviarEmailActivacion: vi.fn(),
}));

//los rate-limit cuentan por IP y todas las peticiones de supertest vienen de la misma:
//con ellos activos los tests de login/registro se bloquearian entre si
vi.mock("../src/middlewares/rateLimit.middleware.js", () => {
  const pasar = (req, res, next) => next();
  return { loginRateLimit: pasar, passwordResetRateLimit: pasar, registroRateLimit: pasar };
});
