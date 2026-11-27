import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth/auth.service';

export const authGuard: CanActivateFn = (_route, state) => {

  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.estaAutenticado()) {
    return true;
  }

  // Se recuerda a dónde iba el cliente (catálogo, carrito...) para volver tras iniciar sesión.
  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

/** Solo acepta rutas internas de la app como destino tras el login. */
export function destinoSeguro(url: string | null): string | null {
  return url && url.startsWith('/') && !url.startsWith('//') ? url : null;
}