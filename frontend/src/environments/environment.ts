// Entorno de produccion (build por defecto).
// `npm start` usa environment.development.ts y el build `docker` usa
// environment.docker.ts (ver fileReplacements en angular.json).
// El Client ID de Google OAuth es publico por diseno: no es un secreto.

export const environment = {
  production: true,
  apiUrl: 'https://apicastilfac.pablosrv.com/api',
  // Cuentas de demostracion: no se pueden editar ni borrar desde la gestion de personal
  // Demo publica: sin registro, recuperacion de contraseña ni login con Google
  // (la API lo cierra con MODO_DEMO=true). Muestra las cuentas demo en el login.
  modoDemo: true,
  demoEmails: ['admin@demo.com', 'operario@demo.com'],
  googleClientId:
    '795752472198-tk2903qvde156d5d8njdevnc3s3q434p.apps.googleusercontent.com',
};
