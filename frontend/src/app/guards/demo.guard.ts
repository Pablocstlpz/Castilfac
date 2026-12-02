import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { MODO_DEMO } from '../shared/demo';

// Cierra las pantallas de registro y recuperacion de contraseña en la demo publica
export const fueraDeDemoGuard: CanActivateFn = () =>
  MODO_DEMO ? inject(Router).createUrlTree(['/login']) : true;
