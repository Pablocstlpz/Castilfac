import {Sequelize} from 'sequelize'

import { logger } from "../utils/logger.js";
import { DB_DATABASE, DB_HOST, DB_PASSWORD, DB_USER } from "../config.js";

export const sequelize = new Sequelize(DB_DATABASE, DB_USER, DB_PASSWORD, {
  host: DB_HOST,
  dialect: "mysql",
  //opciones que se pasan directamente al driver mysql2.
  //keep-alive a nivel TCP evita que routers/NAT/firewalls cierren el socket en silencio
  //y que mariadb registre "Got timeout reading communication packets" al reutilizar
  //una conexión muerta del pool.
  dialectOptions: {
    connectTimeout: 10000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
  },
  //pool de Sequelize (envuelve a mysql2). Si todas las conexiones están ocupadas,
  //espera hasta "acquire" antes de fallar.
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000,
    evict: 10000,
  },
  logging: false, //no muestra en consola las consultas SQL
});

//verifico la conexión al arrancar
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    logger.info("db", "Conexión con la base de datos establecida correctamente");
  } catch (error) {
    logger.error("db", `Error al conectar con la base de datos: ${error.message}`);
  }
};

testConnection();

//devuelve la instancia de Sequelize (se mantiene por compatibilidad con código que la pide de forma asíncrona)
export const conexionBD = async () => sequelize;
