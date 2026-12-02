import { modoDemoActivo } from "../config.js";

//corta las rutas publicas que crean cuentas o envian correo cuando la API corre como demo publica
//va antes del rate-limit y del validador: en la demo la ruta no existe a efectos practicos,
//asi que no tiene sentido validar el cuerpo ni gastar intentos
export const bloquearEnDemo = (req, res, next) => {
  if (!modoDemoActivo()) return next();
  return res.status(403).json({
    message:
      "Esta función está desactivada en la demo pública. Entra con las cuentas de demostración.",
    tipo: "DEMO_DESACTIVADO",
  });
};
