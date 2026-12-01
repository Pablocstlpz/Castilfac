import {config} from 'dotenv'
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
//la secret del refresh es obligatoria y distinta de SECRET_KEY (se comprueba en validarConfig)
//ya no caigo a SECRET_KEY: si se filtrara una, caerian las dos
export const REFRESH_SECRET_KEY=process.env.REFRESH_SECRET_KEY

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

//variables que SIEMPRE deben estar definidas para que la app arranque
const VARIABLES_REQUERIDAS = [
  "SECRET_KEY",
  "REFRESH_SECRET_KEY",
  "GOOGLE_CLIENT_ID",
  "FRONTEND_URL",
  "DB_HOST",
  "DB_USER",
  "DB_PASSWORD",
  "DB_DATABASE",
  "STRIPE_SECRET_KEY", //la libreria de Stripe lanza una excepcion al cargarse si falta
];

//funcion para validar que el .env tiene todo lo necesario antes de arrancar
//si falta algo me sale por consola y mato el proceso para no levantar a medias
export const validarConfig = () => {
  const faltan = VARIABLES_REQUERIDAS.filter((k) => !process.env[k]);
  if (faltan.length) {
    logger.error(
      "config",
      `Faltan variables de entorno: ${faltan.join(", ")}. Copia .env.example a .env (raíz para docker compose, o backend/.env para desarrollo local). Ver backend/README.md.`,
    );
    process.exit(1);
  }

  //las dos secrets deben ser distintas para que un refresh token no valga como access token (ni al reves)
  if (process.env.REFRESH_SECRET_KEY === process.env.SECRET_KEY) {
    logger.error(
      "config",
      "REFRESH_SECRET_KEY no puede ser igual que SECRET_KEY. Define una cadena aleatoria distinta para cada una.",
    );
    process.exit(1);
  }
};
