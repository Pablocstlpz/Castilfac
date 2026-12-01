import {Sequelize} from 'sequelize'

import { DB_DATABASE, DB_HOST, DB_PASSWORD, DB_PORT, DB_USER } from "../config.js";

export const sequelize = new Sequelize(DB_DATABASE, DB_USER, DB_PASSWORD, {
  host: DB_HOST,
  //sin esto DB_PORT se ignoraba y siempre se conectaba al 3306
  port: DB_PORT ? Number(DB_PORT) : 3306,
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

//devuelve la instancia de Sequelize (se mantiene por compatibilidad con código que la pide de forma asíncrona)
export const conexionBD = async () => sequelize;
