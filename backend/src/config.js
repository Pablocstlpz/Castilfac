import {config} from 'dotenv'
import { createHmac } from 'node:crypto'
import { logger } from './utils/logger.js'

config(); //leo las variables de entorno del .env

export const PORT=process.env.PORT
export const DB_PORT=process.env.DB_PORT
export const DB_HOST=process.env.DB_HOST
export const DB_USER=process.env.DB_USER
export const DB_PASSWORD=process.env.DB_PASSWORD
export const DB_DATABASE=process.env.DB_DATABASE
export const EMAIL_USER=process.env.EMAIL_USER
export const EMAIL_PASS=process.env.EMAIL_PASS
export const URL=process.env.URL
export const FRONTEND_URL=process.env.FRONTEND_URL
export const GOOGLE_CLIENT_ID=process.env.GOOGLE_CLIENT_ID
export const SECRET_KEY=process.env.SECRET_KEY
//el refresh token se firma con una clave distinta a la del access token, para que
//uno no pueda usarse en lugar del otro. Si REFRESH_SECRET_KEY falta o coincide con
//SECRET_KEY, derivo una clave distinta con HMAC en vez de tumbar el servidor
//(validarConfig lo avisa en el log para que se configure bien)
const refreshSecretValida =
  process.env.REFRESH_SECRET_KEY && process.env.REFRESH_SECRET_KEY !== SECRET_KEY
export const REFRESH_SECRET_KEY = refreshSecretValida
  ? process.env.REFRESH_SECRET_KEY
  : SECRET_KEY && createHmac('sha256', SECRET_KEY).update('castilfac:refresh-token').digest('hex')

//cuentas demo compartidas, protegidas contra modificación/borrado/recuperación de contraseña
//lista separada por comas en DEMO_EMAILS; si no se define uso las cuentas demo por defecto
//para que la protección no desaparezca en entornos que no tengan la variable
export const DEMO_EMAILS = (process.env.DEMO_EMAILS || "admin@demo.com,operario@demo.com")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean)

//devuelve true si el email corresponde a una cuenta demo (sin distinguir mayúsculas)
export const esEmailDemo = (email) =>
  typeof email === "string" && DEMO_EMAILS.includes(email.trim().toLowerCase())

//modo demo publica: con MODO_DEMO=true se cierran el registro, la recuperacion de contraseña
//y el reenvio de verificacion, que son las unicas rutas publicas que envian correo.
//Se lee en cada peticion (no al importar) para poder activarlo y desactivarlo en las pruebas
export const modoDemoActivo = () => process.env.MODO_DEMO === "true"

//variables que SIEMPRE deben estar definidas para que la app arranque
const VARIABLES_REQUERIDAS = [
  "SECRET_KEY",
  "GOOGLE_CLIENT_ID",
  "FRONTEND_URL",
  "DB_HOST",
  "DB_USER",
  "DB_PASSWORD",
  "DB_DATABASE",
  "STRIPE_SECRET_KEY", //la libreria de Stripe lanza una excepcion al cargarse si falta
];

//funcion para validar que el .env tiene todo lo necesario antes de arrancar
//si falta algo lo indico en el log y termino el proceso para no arrancar a medias
export const validarConfig = () => {
  const faltan = VARIABLES_REQUERIDAS.filter((k) => !process.env[k]);
  if (faltan.length) {
    logger.error(
      "config",
      `Faltan variables de entorno: ${faltan.join(", ")}. Copia .env.example a .env (raíz para docker compose, o backend/.env para desarrollo local). Ver backend/README.md.`,
    );
    process.exit(1);
  }

  if (!refreshSecretValida) {
    logger.warn(
      "config",
      "REFRESH_SECRET_KEY no esta definida o coincide con SECRET_KEY: se usa una clave derivada. Define una cadena aleatoria distinta para cada una.",
    );
  }
};
