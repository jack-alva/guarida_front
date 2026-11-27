import { Routes } from '@angular/router';

import { HomeComponent } from './pages/home/home.component';

import { CatalogoComponent } from './pages/catalogo/catalogo.component';
import { CarritoComponent } from './pages/carrito/carrito.component';

import { GenerarProformaComponent }
  from './pages/proformas/generar-proforma/generar-proforma.component';

import { MisProformasComponent }
  from './pages/proformas/mis-proformas/mis-proformas.component';

// El panel del trabajador se carga aparte (lazy) para no engordar la carga inicial del cliente.
import { DashboardUsuarioComponent } from './pages/usuario/dashboard/dashboard-usuario.component';
import { DetalleProformaComponent } from './pages/proformas/detalle-proforma/detalle-proforma.component';

import { authGuard } from './core/security/auth.guard';
import { rolGuard } from './core/security/rol.guard';

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },

  {
    path: 'home',
    component: HomeComponent
  },

  {
    path: 'login',
    loadComponent: () => import('./pages/auth/login/login.component').then(page => page.LoginComponent)
  },

  {
    path: 'register',
    loadComponent: () => import('./pages/auth/register/register.component').then(page => page.RegisterComponent)
  },

  // Ruta temporal; eliminarla junto con la pantalla de prueba al terminar la integración.
  { path: 'test-conexion', loadComponent: () => import('./pages/test-conexion/test-conexion.component').then(page => page.TestConexionComponent) },

  // Público: cualquiera puede buscar y armar su pedido; la sesión se pide al reservar (carrito).
  {
    path: 'catalogo',
    component: CatalogoComponent
  },

  // Público: el pedido se revisa sin cuenta; la sesión se pide al confirmar la reserva (/proformas/generar).
  {
    path: 'carrito',
    component: CarritoComponent
  },

  {
    path: 'proformas/generar',
    component: GenerarProformaComponent,
    canActivate: [
      authGuard,
      rolGuard(['CLIENTE'])
    ]
  },

  {
    path: 'proformas',
    component: MisProformasComponent,
    canActivate: [
      authGuard,
      rolGuard(['CLIENTE'])
    ]
  },
  { path: 'proformas/:codigo', component: DetalleProformaComponent, canActivate: [authGuard, rolGuard(['CLIENTE'])] },
  {
    path: 'mi-cuenta',
    component: DashboardUsuarioComponent,
    canActivate: [authGuard, rolGuard(['CLIENTE'])]
  },

  {
    path: 'trabajador/dashboard',
    loadComponent: () => import('./pages/trabajador/dashboard/dashboard.component').then(pagina => pagina.DashboardComponent),
    canActivate: [
      authGuard,
      rolGuard(['TRABAJADOR', 'ADMINISTRADOR'])
    ]
  },

  {
    path: 'trabajador/proformas',
    loadComponent: () => import('./pages/trabajador/proformas/proformas.component').then(pagina => pagina.ProformasComponent),
    canActivate: [
      authGuard,
      rolGuard(['TRABAJADOR', 'ADMINISTRADOR'])
    ]
  },

  {
    path: 'trabajador/productos',
    loadComponent: () => import('./pages/trabajador/productos/productos.component').then(pagina => pagina.ProductosComponent),
    canActivate: [
      authGuard,
      rolGuard(['TRABAJADOR', 'ADMINISTRADOR'])
    ]
  },

  {
    path: '**',
    redirectTo: 'home'
  }

];
