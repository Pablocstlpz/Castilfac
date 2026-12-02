//npm run db:reset
//devuelve la demo a su estado inicial: BORRA todas las tablas, las crea de nuevo y siembra el dataset demo.
//pensado para la demo publica (por ejemplo, una tarea programada cada noche).
//por seguridad solo se ejecuta con CONFIRMAR_RESET=si: nunca lo lances contra una base con datos reales.
import { sequelize } from "../src/data/db.js";
import { sincronizarEsquema } from "../src/data/schema.js";
import { logger } from "../src/utils/logger.js";
import { sembrarDemo, PASSWORD_DEMO_POR_DEFECTO } from "./seed-demo.js";

const main = async () => {
  if (process.env.CONFIRMAR_RESET !== "si") {
    logger.error("db:reset", "Borra TODOS los datos. Para ejecutarlo: CONFIRMAR_RESET=si npm run db:reset");
    process.exitCode = 1;
    return;
  }

  try {
    await sequelize.authenticate();
    await sequelize.getQueryInterface().dropAllTables();
    await sincronizarEsquema();
    const resumen = await sembrarDemo({ password: process.env.SEED_DEMO_PASSWORD || PASSWORD_DEMO_POR_DEFECTO });
    logger.info("db:reset", `Demo restaurada: ${JSON.stringify(resumen)}`);
  } catch (error) {
    logger.error("db:reset", error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
};

main();
