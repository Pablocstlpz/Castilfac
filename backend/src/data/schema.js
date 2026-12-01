//esquema de la base de datos: unico punto que sabe como crear las tablas
//lo comparten el arranque del servidor (DB_SYNC=true) y el script scripts/init-db.js
import { sequelize } from "./db.js";
//las asociaciones importan TODOS los modelos, asi que con este import quedan registrados
//(y con sus claves foraneas) antes de llamar a sync()
import "../models/associations.js";

//crea las tablas que falten. Es un sync() "plano": nunca usa alter ni force,
//por lo que no modifica ni borra tablas o datos existentes
export const sincronizarEsquema = async () => {
  await sequelize.sync();
};
