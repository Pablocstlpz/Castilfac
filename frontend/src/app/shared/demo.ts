import { environment } from '../../environments/environment';

// Demo publica (environment.modoDemo): el registro y la recuperacion de contraseña estan
// cerrados tambien en la API (MODO_DEMO=true), asi que la interfaz no los ofrece.
export const MODO_DEMO = environment.modoDemo;

// A donde llevan los botones de "empezar": al registro o, en la demo, al login
export const RUTA_ALTA = MODO_DEMO ? '/login' : '/registro';

// Cuentas que se muestran en el login de la demo (las crea backend/scripts/seed-demo.js)
export const CUENTAS_DEMO = [
  { rol: 'admin', email: 'admin@demo.com' },
  { rol: 'operario', email: 'operario@demo.com' },
] as const;
export const PASSWORD_DEMO = 'Demo1234!';
