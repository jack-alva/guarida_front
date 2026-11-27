import { ApplicationConfig, LOCALE_ID, inject, provideAppInitializer, provideZoneChangeDetection } from '@angular/core';
import { ViewportScroller, registerLocaleData } from '@angular/common';
import localeEsPe from '@angular/common/locales/es-PE';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';
import { definePreset } from '@primeuix/themes';
import { MessageService } from 'primeng/api';

import { routes } from './app.routes';
import { authInterceptor } from './core/security/auth.interceptor';

// Fechas y números en español de Perú (punto decimal, meses en español).
registerLocaleData(localeEsPe);

const DarkOrangePreset = definePreset(Aura, {
  semantic: { 
    primary: { 
      50: '{orange.50}',
      100: '{orange.100}',
      200: '{orange.200}',
      300: '{orange.300}',
      400: '{orange.400}',
      500: '{orange.500}',
      600: '{orange.600}',
      700: '{orange.700}',
      800: '{orange.800}',
      900: '{orange.900}',
      950: '{orange.950}'
    } 
  }
});

export const appConfig: ApplicationConfig = {
  providers: [
    // Angular 21 es "zoneless" por defecto; las páginas asignan datos dentro de subscribe() y
    // necesitan zone.js para refrescar la vista (sin esto el catálogo aparecía vacío hasta un clic).
    provideZoneChangeDetection({ eventCoalescing: true }),
    { provide: LOCALE_ID, useValue: 'es-PE' },
    // Cada página nueva empieza arriba y /home#contacto baja a su sección (72px de barra fija + aire).
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'top', anchorScrolling: 'enabled' })),
    provideAppInitializer(() => inject(ViewportScroller).setOffset([0, 84])),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideAnimationsAsync(),
    providePrimeNG({ theme: { preset: DarkOrangePreset, options: { darkModeSelector: false } }, ripple: true, overlayAppendTo: 'body' }),
    MessageService
  ]
};
