import { HttpInterceptorFn } from '@angular/common/http';

/** Adjunta el JWT guardado a las peticiones protegidas de la API. */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const token = typeof localStorage === 'undefined' ? null : localStorage.getItem('repuestos_token');
  if (!token || request.url.includes('/api/auth/')) return next(request);
  return next(request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
