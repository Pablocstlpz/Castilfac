// Entorno para el stack local de docker compose: el navegador llama a la API
// publicada en el puerto 3000 del host.

export const environment = {
  production: true,
  apiUrl: 'http://localhost:3000/api',
  modoDemo: false,
  demoEmails: ['admin@demo.com', 'operario@demo.com'],
  googleClientId:
    '795752472198-tk2903qvde156d5d8njdevnc3s3q434p.apps.googleusercontent.com',
};
