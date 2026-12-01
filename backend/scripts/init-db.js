//npm run db:init
//1) crea las tablas que falten (sync plano: nunca altera ni borra nada existente)
//2) siembra el dataset de demostracion (idempotente: se puede ejecutar varias veces)
//
//variables: las de BD de siempre (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_DATABASE)
//y opcionalmente SEED_DEMO_PASSWORD (contraseña de las cuentas demo; por defecto "Demo1234!")
import { sequelize } from "../src/data/db.js";
import { sincronizarEsquema } from "../src/data/schema.js";
import { logger } from "../src/utils/logger.js";
import { sembrarDemo, PASSWORD_DEMO_POR_DEFECTO } from "./seed-demo.js";

const VARIABLES_BD = ["DB_HOST", "DB_USER", "DB_PASSWORD", "DB_DATABASE"];

const main = async () => {
  const faltan = VARIABLES_BD.filter((k) => !process.env[k]);
  if (faltan.length) {
    logger.error("db:init", `Faltan variables de entorno: ${faltan.join(", ")}. Copia .env.example a backend/.env.`);
    process.exitCode = 1;
    return;
  }

  try {
    await sequelize.authenticate();
    await sincronizarEsquema();
    logger.info("db:init", "Esquema listo (tablas creadas si faltaban)");

    const password = process.env.SEED_DEMO_PASSWORD || PASSWORD_DEMO_POR_DEFECTO;
    const resumen = await sembrarDemo({ password });
    logger.info("db:init", `Datos demo listos: ${JSON.stringify(resumen)}`);
    logger.info("db:init", `Accede con admin@demo.com u operario@demo.com (contraseña de SEED_DEMO_PASSWORD o la de por defecto)`);
  } catch (error) {
    logger.error("db:init", error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
};

main();
