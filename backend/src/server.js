//punto de entrada del servidor: valida la configuracion, conecta con la BD y empieza a escuchar
//app.js solo construye la aplicacion Express; todo lo que tiene efectos secundarios vive aqui
import { PORT, validarConfig } from "./config.js";
import { sequelize } from "./data/db.js";
import { sincronizarEsquema } from "./data/schema.js";
import { logger } from "./utils/logger.js";

const arrancar = async () => {
  //si falta alguna variable critica el proceso muere antes de levantar nada a medias
  validarConfig();

  //import dinamico: app.js carga Stripe y demas dependencias que fallan con un error poco claro
  //si falta alguna variable; asi primero se valida la configuracion y luego se carga la aplicacion
  const { default: app } = await import("./app.js");

  try {
    await sequelize.authenticate();
    logger.info("db", "Conexión con la base de datos establecida correctamente");

    //DB_SYNC=true crea las tablas que falten (primer arranque o entorno local).
    //Es sync() plano: nunca altera ni borra tablas existentes. En produccion se deja a false
    if (process.env.DB_SYNC === "true") {
      await sincronizarEsquema();
      logger.info("db", "Esquema sincronizado (DB_SYNC=true)");
    }
  } catch (error) {
    logger.error("db", `Error al preparar la base de datos: ${error.message}`);
    process.exit(1);
  }

  const puerto = PORT || 3000;
  app.listen(puerto, () => {
    logger.info("app", `Servidor corriendo en http://localhost:${puerto}`);
  });
};

arrancar();
